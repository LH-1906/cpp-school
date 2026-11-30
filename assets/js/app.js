(function () {
  'use strict';

  var PROGRESS_KEY = 'cpp-learn-progress-v1';
  var LESSONS = window.LESSONS || [];
  var QUIZ = window.QUIZ || [];

  /* ---------------- 基础工具 ---------------- */

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function inline(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* ---------------- 语法高亮（轻量、无依赖） ---------------- */

  var KEYWORDS = new Set((
    'alignas alignof asm auto bool break case catch char class const consteval constexpr constinit ' +
    'const_cast continue co_await co_return co_yield decltype default delete do double dynamic_cast ' +
    'else enum explicit export extern false float for friend goto if inline int long mutable namespace ' +
    'new noexcept nullptr operator override private protected public register reinterpret_cast requires ' +
    'return short signed sizeof static static_assert static_cast struct switch template this throw true ' +
    'try typedef typeid typename union unsigned using virtual void volatile wchar_t while final concept'
  ).split(' '));

  var TYPES = new Set((
    'std string vector map unordered_map set unordered_set array deque list pair optional variant ' +
    'shared_ptr unique_ptr weak_ptr fstream ifstream ofstream istringstream ostream istream ' +
    'string_view size_t uint64_t int32_t uint32_t int64_t int8_t uint8_t spans'
  ).split(' '));

  function highlight(code) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(^[ \t]*#[^\n]*)|(\b\d+(?:\.\d+)?(?:[uUlLfF]{0,3})\b)|([A-Za-z_]\w*)|([\s\S])/gm;
    var out = '';
    var m;
    while ((m = re.exec(code)) !== null) {
      if (m[1]) {
        out += '<span class="t-com">' + esc(m[1]) + '</span>';
      } else if (m[2]) {
        out += '<span class="t-str">' + esc(m[2]) + '</span>';
      } else if (m[3]) {
        out += '<span class="t-pre">' + esc(m[3]) + '</span>';
      } else if (m[4]) {
        out += '<span class="t-num">' + esc(m[4]) + '</span>';
      } else if (m[5]) {
        if (KEYWORDS.has(m[5])) out += '<span class="t-kw">' + m[5] + '</span>';
        else if (TYPES.has(m[5])) out += '<span class="t-type">' + m[5] + '</span>';
        else out += m[5];
      } else {
        out += esc(m[6] || '');
      }
    }
    return out;
  }

  /* ---------------- 内容渲染 ---------------- */

  function renderBlocks(blocks) {
    return (blocks || []).map(function (b) {
      if (b.t === 'p') return '<p>' + inline(b.text) + '</p>';
      if (b.t === 'ul') {
        return '<ul>' + (b.items || []).map(function (i) {
          return '<li>' + inline(i) + '</li>';
        }).join('') + '</ul>';
      }
      if (b.t === 'note') return '<div class="note">' + inline(b.text) + '</div>';
      if (b.t === 'pre') {
        return '<div class="code-block">' +
          '<div class="code-bar"><span class="code-lang">' + esc(b.lang || 'cpp') + '</span>' +
          '<button class="code-copy" type="button">复制</button></div>' +
          '<pre><code>' + highlight(b.text) + '</code></pre>' +
          '</div>';
      }
      return '';
    }).join('');
  }

  /* ---------------- 进度 ---------------- */

  function getProgress() {
    try {
      var raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(p) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function isDone(id) {
    return !!getProgress()[id];
  }

  function toggleDone(id) {
    var p = getProgress();
    if (p[id]) delete p[id];
    else p[id] = Date.now();
    saveProgress(p);
    return !!p[id];
  }

  function doneCount() {
    var p = getProgress();
    return LESSONS.filter(function (l) { return p[l.id]; }).length;
  }

  function updateHeaderProgress() {
    var el = document.getElementById('headerProgress');
    if (!el) return;
    el.textContent = doneCount() + '/' + LESSONS.length;
  }

  /* ---------------- 首页 / 列表 ---------------- */

  function lessonCard(l, index) {
    var done = isDone(l.id);
    return '<a class="lesson-card" href="lesson.html?id=' + encodeURIComponent(l.id) + '">' +
      '<div class="row">' +
        '<span class="badge' + (done ? ' done' : '') + '">' + (done ? '已完成' : esc(l.stage)) + '</span>' +
        '<span class="num">' + pad(index + 1) + '</span>' +
      '</div>' +
      '<h3>' + esc(l.title) + '</h3>' +
      '<p>' + esc(l.summary) + '</p>' +
      '<div class="foot"><span>' + l.minutes + ' 分钟</span><span>' + l.sections.length + ' 个小节</span></div>' +
      '</a>';
  }

  function initHome() {
    var box = document.getElementById('featuredLessons');
    if (box) {
      var ids = ['env', 'pointers', 'classes', 'inherit', 'stl', 'modern'];
      box.innerHTML = ids.map(function (id) {
        var i = LESSONS.findIndex(function (l) { return l.id === id; });
        return i < 0 ? '' : lessonCard(LESSONS[i], i);
      }).join('');
    }
    updateHeaderProgress();
  }

  function initLessonList() {
    var grid = document.getElementById('lessonGrid');
    if (!grid) return;

    var stages = [];
    LESSONS.forEach(function (l) {
      if (stages.indexOf(l.stage) === -1) stages.push(l.stage);
    });

    var chips = document.getElementById('stageFilter');
    var current = '全部';

    function render() {
      grid.innerHTML = LESSONS.map(function (l, i) {
        return current === '全部' || l.stage === current ? lessonCard(l, i) : '';
      }).join('');
      if (chips) {
        chips.innerHTML = ['全部'].concat(stages).map(function (s) {
          return '<button class="chip" type="button" data-stage="' + esc(s) + '">' + esc(s) + '</button>';
        }).join('');
        Array.prototype.forEach.call(chips.querySelectorAll('.chip'), function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-stage') === current);
          btn.addEventListener('click', function () {
            current = btn.getAttribute('data-stage');
            render();
          });
        });
      }
    }

    render();

    var bar = document.getElementById('overallBar');
    var text = document.getElementById('overallText');
    var pct = Math.round(doneCount() / LESSONS.length * 100);
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = doneCount() + ' / ' + LESSONS.length + ' 节';
    updateHeaderProgress();
  }

  /* ---------------- 课程详情 ---------------- */

  function initLessonDetail() {
    var article = document.getElementById('lessonContent');
    if (!article) return;

    var id = new URLSearchParams(location.search).get('id');
    var idx = LESSONS.findIndex(function (l) { return l.id === id; });
    if (idx < 0) idx = 0;
    var lesson = LESSONS[idx];

    document.title = lesson.title + ' · Modern C++ 学堂';

    /* 侧边栏 */
    var side = document.getElementById('lessonSidebar');
    var grouped = '';
    var lastStage = null;
    var progressHtml =
      '<div class="side-title"><span>学习进度</span><b>' + doneCount() + '/' + LESSONS.length + '</b></div>' +
      '<div class="side-progress"><div class="progress"><i id="sideBar" style="width:' +
      Math.round(doneCount() / LESSONS.length * 100) + '%"></i></div></div>';

    LESSONS.forEach(function (l, i) {
      if (l.stage !== lastStage) {
        grouped += '<div class="side-group">' + esc(l.stage) + '</div>';
        lastStage = l.stage;
      }
      var cls = 'side-link' +
        (l.id === lesson.id ? ' is-current' : '') +
        (isDone(l.id) ? ' is-done' : '');
      grouped += '<a class="' + cls + '" href="lesson.html?id=' + encodeURIComponent(l.id) + '" data-id="' + l.id + '">' +
        '<span class="idx">' + (isDone(l.id) ? '✓' : pad(i + 1)) + '</span>' +
        '<span>' + esc(l.title) + '</span></a>';
    });
    if (side) side.innerHTML = progressHtml + grouped;

    /* 正文 */
    var body = lesson.sections.map(function (s, i) {
      return '<h2 id="sec-' + i + '">' + esc(s.h) + '</h2>' + renderBlocks(s.blocks);
    }).join('');

    var keyHtml = lesson.key && lesson.key.length
      ? '<div class="panel keypoints"><h3>本节要点</h3><ul>' +
        lesson.key.map(function (k) { return '<li>' + inline(k) + '</li>'; }).join('') +
        '</ul></div>'
      : '';

    var exHtml = lesson.exercises && lesson.exercises.length
      ? '<div class="panel exercises"><h3>动手练习</h3><ol>' +
        lesson.exercises.map(function (e) { return '<li>' + inline(e) + '</li>'; }).join('') +
        '</ol></div>'
      : '';

    var tocHtml = lesson.sections.map(function (s, i) {
      return '<a href="#sec-' + i + '">' + esc(s.h) + '</a>';
    }).join('');

    var done = isDone(lesson.id);
    var prev = LESSONS[idx - 1];
    var next = LESSONS[idx + 1];

    article.innerHTML =
      '<div class="lesson-head">' +
        '<div class="meta">' +
          '<span class="badge">' + esc(lesson.stage) + '</span>' +
          '<span>第 ' + (idx + 1) + ' / ' + LESSONS.length + ' 节</span>' +
          '<span>' + lesson.minutes + ' 分钟</span>' +
          '<span>' + lesson.sections.length + ' 个小节</span>' +
        '</div>' +
        '<h1>' + esc(lesson.title) + '</h1>' +
        '<p class="summary">' + esc(lesson.summary) + '</p>' +
      '</div>' +
      '<div class="toc-inline">' + tocHtml + '</div>' +
      '<div class="lesson-body">' + body + keyHtml + exHtml + '</div>' +
      '<div class="lesson-actions">' +
        '<button class="btn btn-primary done-btn' + (done ? ' is-done' : '') + '" id="doneBtn" type="button">' +
          (done ? '✓ 已学完本节' : '标记本节为已学完') + '</button>' +
        '<div class="pager">' +
          '<a class="' + (prev ? '' : 'disabled') + '" href="' + (prev ? 'lesson.html?id=' + prev.id : '#') + '">← 上一节</a>' +
          '<a class="' + (next ? '' : 'disabled') + '" href="' + (next ? 'lesson.html?id=' + next.id : '#') + '">下一节 →</a>' +
        '</div>' +
      '</div>';

    var btn = document.getElementById('doneBtn');
    btn.addEventListener('click', function () {
      var nowDone = toggleDone(lesson.id);
      btn.classList.toggle('is-done', nowDone);
      btn.textContent = nowDone ? '✓ 已学完本节' : '标记本节为已学完';

      var link = side && side.querySelector('[data-id="' + lesson.id + '"]');
      if (link) {
        link.classList.toggle('is-done', nowDone);
        var idxEl = link.querySelector('.idx');
        if (idxEl) idxEl.textContent = nowDone ? '✓' : pad(idx + 1);
      }
      var sideBar = document.getElementById('sideBar');
      if (sideBar) sideBar.style.width = Math.round(doneCount() / LESSONS.length * 100) + '%';
      var sideNum = side && side.querySelector('.side-title b');
      if (sideNum) sideNum.textContent = doneCount() + '/' + LESSONS.length;
      updateHeaderProgress();
    });

    updateHeaderProgress();
  }

  /* ---------------- 练习 ---------------- */

  var LETTERS = ['A', 'B', 'C', 'D'];

  function initQuiz() {
    var wrap = document.getElementById('quiz');
    if (!wrap) return;

    var answered = 0;
    var correct = 0;

    function updateBar() {
      var score = document.getElementById('quizScore');
      var bar = document.getElementById('quizBar');
      var done = document.getElementById('quizDone');
      if (score) score.innerHTML = '答对 <b>' + correct + '</b> / ' + QUIZ.length;
      if (done) done.textContent = '已作答 ' + answered + ' 题';
      if (bar) bar.style.width = (answered / QUIZ.length * 100) + '%';
    }

    function render() {
      answered = 0;
      correct = 0;
      updateBar();

      wrap.innerHTML = QUIZ.map(function (q, qi) {
        var opts = q.opts.map(function (o, oi) {
          return '<button class="opt" type="button" data-q="' + qi + '" data-o="' + oi + '">' +
            '<span class="k">' + LETTERS[oi] + '</span><span>' + inline(o) + '</span></button>';
        }).join('');

        return '<div class="quiz-item" data-item="' + qi + '">' +
          '<div class="q-head"><span class="q-no">' + (qi + 1) + '</span>' +
          '<span class="q-text">' + inline(q.q) + '</span></div>' +
          '<div class="opts">' + opts + '</div>' +
          '<div class="explain" hidden></div>' +
          '</div>';
      }).join('');
    }

    wrap.addEventListener('click', function (e) {
      var btn = e.target.closest('.opt');
      if (!btn || btn.disabled) return;

      var qi = Number(btn.getAttribute('data-q'));
      var oi = Number(btn.getAttribute('data-o'));
      var item = wrap.querySelector('[data-item="' + qi + '"]');
      var q = QUIZ[qi];
      if (!q || item.dataset.answered === '1') return;

      item.dataset.answered = '1';
      answered += 1;

      Array.prototype.forEach.call(item.querySelectorAll('.opt'), function (b) {
        b.disabled = true;
        if (Number(b.getAttribute('data-o')) === q.answer) b.classList.add('is-correct');
      });

      if (oi === q.answer) {
        correct += 1;
      } else {
        btn.classList.add('is-wrong');
      }

      var exp = item.querySelector('.explain');
      exp.hidden = false;
      exp.innerHTML = '<b>正确答案：' + LETTERS[q.answer] + '</b>　' + inline(q.exp);

      updateBar();
    });

    var reset = document.getElementById('quizReset');
    if (reset) reset.addEventListener('click', function () {
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    render();
  }

  /* ---------------- 代码复制 ---------------- */

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.code-copy');
    if (!btn) return;
    var block = btn.closest('.code-block');
    var code = block && block.querySelector('pre code');
    if (!code) return;

    var text = code.innerText;
    function ok() {
      btn.textContent = '已复制';
      btn.classList.add('ok');
      setTimeout(function () {
        btn.textContent = '复制';
        btn.classList.remove('ok');
      }, 1600);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(fallback);
    } else {
      fallback();
    }

    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); ok(); } catch (err) { /* 忽略 */ }
      document.body.removeChild(ta);
    }
  });

  /* ---------------- 启动 ---------------- */

  document.addEventListener('DOMContentLoaded', function () {
    initHome();
    initLessonList();
    initLessonDetail();
    initQuiz();
    updateHeaderProgress();
  });
})();
