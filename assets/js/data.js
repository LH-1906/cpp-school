/* 课程数据：12 节教程 + 18 道自测题 */

window.LESSONS = [
  {
    id: 'env',
    stage: '入门',
    title: '环境搭建与第一个程序',
    minutes: 12,
    summary: '装好编译器、跑通 Hello World，并看清源码到可执行文件的每一步。',
    sections: [
      {
        h: '这一节你会得到什么',
        blocks: [
          { t: 'p', text: '学 C++ 最容易被劝退的一步不是语法，而是「代码写完跑不起来」。这一节先把工具链打通，后面每一节你都能自己动手验证。' },
          {
            t: 'ul',
            items: [
              '安装一套可用的编译器：`g++`、`clang++` 或 MSVC 的 `cl`',
              '写出、编译并运行第一个程序',
              '理解预处理、编译、汇编、链接四个阶段各自做了什么',
              '记住三个应该长期开启的编译选项'
            ]
          }
        ]
      },
      {
        h: '安装并验证编译器',
        blocks: [
          { t: 'p', text: 'Windows 推荐安装 MSYS2 后使用 `g++`，或安装 Visual Studio 的「使用 C++ 的桌面开发」工作负载获得 `cl`。macOS 装好 Xcode Command Line Tools 后自带 `clang++`，Linux 一般安装 `build-essential` 即可。' },
          { t: 'pre', lang: 'bash', text: String.raw`g++ --version
clang++ --version     # macOS / Linux
cl                           # Windows，需在 Developer Command Prompt 中` },
          { t: 'note', text: '本站在示例中统一使用 C++17，个别章节会标注 C++20 特性。请始终显式指定标准，不要依赖编译器的默认值。' }
        ]
      },
      {
        h: '第一个程序',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`// hello.cpp
#include <iostream>

int main() {
    std::cout << "Hello, C++17" << '\n';
    return 0;
}` },
          { t: 'pre', lang: 'bash', text: String.raw`g++ -std=c++17 -Wall -Wextra -O2 hello.cpp -o hello
./hello            # Windows: hello.exe` },
          { t: 'p', text: 'MSVC 对应命令是 `cl /std:c++17 /EHsc hello.cpp`。注意 `\\n` 与 `std::endl` 的区别：`endl` 会强制刷新缓冲区，循环里大量输出时明显更慢。' }
        ]
      },
      {
        h: '从源码到可执行文件',
        blocks: [
          {
            t: 'ul',
            items: [
              '预处理：展开 `#include`、替换宏与条件编译，得到一个「翻译单元」',
              '编译：做语法与语义检查，生成汇编代码',
              '汇编：汇编器把汇编转成目标文件（`.o` / `.obj`）',
              '链接：把多个目标文件与库合并，解析外部符号，产出可执行文件'
            ]
          },
          { t: 'p', text: '想亲眼看中间产物，可以用 `g++ -E`（预处理结果）、`-S`（汇编）、`-c`（只编译不链接）。' },
          { t: 'note', text: '编译错误来自语法和类型，链接错误通常是「只有声明没有定义」或「少链接了库」。两者报错长得很不一样，别混为一谈。' }
        ]
      },
      {
        h: '值得长期开启的选项',
        blocks: [
          {
            t: 'ul',
            items: [
              '`-Wall -Wextra`：打开常用警告，零成本发现真问题',
              '`-Werror`：把警告升级成错误，逼自己修干净',
              '`-O2`：发布构建；调试时换回 `-O0 -g`',
              '`-fsanitize=address,undefined`：调试期捕获越界、悬垂指针与未定义行为'
            ]
          },
          { t: 'p', text: '警告不是噪音。像「有符号与无符号比较」「返回了局部变量的引用」这类问题，编译器往往已经替你指出来了。' }
        ]
      }
    ],
    key: [
      '编译时显式写 `-std=c++17`，不要依赖默认标准',
      '头文件和源文件分开，先让 `-Wall -Wextra` 不出警告',
      '调试期加 `-g` 与 sanitizer，发布期加 `-O2`'
    ],
    exercises: [
      '编译本节示例，改掉输出内容并重新运行',
      '故意删掉一个分号、再故意调用一个未定义的函数，对比「编译错误」与「链接错误」',
      '用 `g++ -E hello.cpp | wc -l` 看看一行 `#include <iostream>` 展开了多少行'
    ]
  },

  {
    id: 'basics',
    stage: '入门',
    title: '变量、类型与表达式',
    minutes: 14,
    summary: '类型大小、花括号初始化、auto 与 const、std::string 的正确用法。',
    sections: [
      {
        h: '类型与大小不是想当然的',
        blocks: [
          { t: 'p', text: 'C++ 只规定了类型之间的相对大小，没有规定 `int` 一定是 4 字节。需要确定宽度时，用 `<cstdint>` 里的 `int32_t`、`uint64_t`。' },
          { t: 'pre', lang: 'cpp', text: String.raw`#include <iostream>
#include <cstdint>

int main() {
    std::cout << sizeof(int) << ' ' << sizeof(long) << '\n';
    std::int32_t a = 42;
    std::uint64_t big = 1ULL << 40;
    std::cout << a << ' ' << big << '\n';
}` },
          { t: 'p', text: '有符号整型溢出是未定义行为，不是「变成负数」。编译器可以假设它不发生，从而产生完全不可预测的结果：' },
          { t: 'pre', lang: 'cpp', text: String.raw`int x = 2147483647;
x = x + 1;          // 未定义行为：别指望它回绕成负数` },
          { t: 'note', text: '需要回绕语义时使用无符号类型；需要更大范围时用 `long long`，或引入高精度库。' }
        ]
      },
      {
        h: '初始化：优先花括号',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`int a = 0;        // 拷贝初始化
int b(0);         // 直接初始化
int c{0};         // 花括号初始化（推荐）
double d{1};      // 1 精确转换为 1.0
// int e{1.5};     // 编译错误：窄化转换被阻止` },
          { t: 'p', text: '花括号能挡住浮点转整型、大类型转小类型这类静默错误，这是它最大的价值。' }
        ]
      },
      {
        h: 'auto 会丢掉引用和 const',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`const std::string name = "modern";

auto  a = name;          // std::string，发生拷贝，const 丢失
auto& b = name;          // const std::string&，保留 const
const auto& c = name;    // const std::string&，明确只读` },
          { t: 'p', text: '`auto` 的推导规则与模板参数推导一致。凡是「不想拷贝、不想改」的场合，写 `const auto&` 最稳。' }
        ]
      },
      {
        h: 'const 与 constexpr',
        blocks: [
          { t: 'p', text: '`const` 表示运行期不可修改；`constexpr` 表示编译期就能求值，因此可以出现在需要常量表达式的场合。' },
          { t: 'pre', lang: 'cpp', text: String.raw`constexpr int square(int x) { return x * x; }
static_assert(square(5) == 25);      // 编译期就检查

constexpr int kMaxUsers = 128;
int buffer[kMaxUsers];               // 合法：编译期常量` }
        ]
      },
      {
        h: '字符串用 std::string',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`#include <string>
#include <iostream>

int main() {
    std::string name = "C++";
    name += "17";
    name.append(" 学堂");
    std::cout << name.size() << ' ' << name.substr(0, 3) << '\n';
}` },
          { t: 'p', text: '`std::string` 自己管理内存，能拼接、查找、切片、比较。只有和 C 接口交互时才用 `.c_str()`，并且注意指针只在字符串存活期间有效。' }
        ]
      }
    ],
    key: [
      '优先 `{}` 初始化，能阻止窄化转换',
      '`auto` 会丢掉引用与顶层 `const`，需要时显式写 `const auto&`',
      '有符号溢出是未定义行为，别依赖回绕',
      '字符串一律用 `std::string`，不要手写 `char[]`'
    ],
    exercises: [
      '用 `sizeof` 打印所有内置类型在本机的大小',
      '写一段触发整型溢出的代码，用 `-fsanitize=undefined` 观察报告',
      '写一个 `constexpr` 阶乘函数，并用 `static_assert` 验证结果'
    ]
  },

  {
    id: 'control',
    stage: '入门',
    title: '控制流与作用域',
    minutes: 11,
    summary: 'if / switch、三种循环、range-for，以及最容易踩的生命周期坑。',
    sections: [
      {
        h: '条件分支',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`int score = 87;

if (score >= 90) {
    std::cout << "A\n";
} else if (score >= 80) {
    std::cout << "B\n";
} else {
    std::cout << "C\n";
}` },
          { t: 'p', text: '`switch` 适合离散取值，记住每个分支要么 `break` 要么显式 `[[fallthrough]]`，否则会贯穿到下一个分支。' },
          { t: 'pre', lang: 'cpp', text: String.raw`switch (level) {
case 0: std::cout << "low";  break;
case 1: std::cout << "mid";  break;
default: std::cout << "high"; break;
}` }
        ]
      },
      {
        h: '循环：优先 range-for',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`std::vector<int> v{1, 2, 3, 4};

for (int x : v)            std::cout << x;      // 只读拷贝
for (int& x : v)           x *= 2;               // 可修改
for (const auto& x : v)    std::cout << x;       // 大对象推荐

for (std::size_t i = 0; i < v.size(); ++i) { /* 需要下标时 */ }` },
          { t: 'p', text: '遍历容器时不要增删元素：`vector` 扩容会让迭代器、指针、引用全部失效。需要筛选时先收集结果，再统一修改。' }
        ]
      },
      {
        h: '作用域与生命周期',
        blocks: [
          { t: 'p', text: '变量在离开作用域时销毁。`{}` 可以主动缩小作用域，减少变量存活时间，也让代码更易读。' },
          { t: 'pre', lang: 'cpp', text: String.raw`int& bad() {
    int x = 1;
    return x;        // 悬垂引用：x 在函数返回时已销毁
}

// 正确做法：按值返回，或返回 static / 外部存储的对象
int good() { return 1; }` },
          { t: 'note', text: '「返回局部变量的引用」是新手最常见的未定义行为之一，开启 `-Wall` 时编译器会给警告，务必重视。' }
        ]
      },
      {
        h: '用输入本身做循环条件',
        blocks: [
          { t: 'p', text: '读文件或标准输入时，`while (std::cin >> x)` 这种写法比 `while (true)` + `break` 更简洁，也天然处理了 EOF。' },
          { t: 'pre', lang: 'cpp', text: String.raw`int x = 0, sum = 0;
while (std::cin >> x) {
    sum += x;
}
std::cout << sum << '\n';` }
        ]
      }
    ],
    key: [
      '遍历容器用 range-for，需要下标或删除元素时才用传统 for',
      '循环体内不要改变容器大小',
      '不要返回局部变量的引用或指针'
    ],
    exercises: [
      '写 1 到 100 的 FizzBuzz',
      '用 range-for 求一个 vector 的平均值',
      '故意写一个返回局部引用的函数，观察编译警告与 ASan 报告'
    ]
  },

  {
    id: 'functions',
    stage: '基础',
    title: '函数、重载与默认参数',
    minutes: 13,
    summary: '参数该怎么传、重载怎么选、声明与定义如何拆分。',
    sections: [
      {
        h: '三种传参方式',
        blocks: [
          { t: 'p', text: '值传递会拷贝；引用传递不拷贝且可修改；`const&` 不拷贝且只读。选择原则很简单：小内置类型按值传，大对象用 `const&`，需要修改时用 `T&`。' },
          { t: 'pre', lang: 'cpp', text: String.raw`void byValue(std::string s);             // 拷贝一份
void byRef(std::string& s);              // 可修改调用方对象
void byConstRef(const std::string& s);   // 只读、零拷贝

int  addInt(int a, int b);               // 8 字节，直接按值` }
        ]
      },
      {
        h: '重载与默认参数',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`int    add(int a, int b)        { return a + b; }
double add(double a, double b)  { return a + b; }

void log(const std::string& msg, bool newline = true);
log("start");            // newline = true
log("mid", false);` },
          { t: 'p', text: '重载只看参数列表，返回值类型不参与区分。默认参数只能写一次（通常在声明处），且必须从右往左连续给出。' },
          { t: 'note', text: '重载 + 隐式转换可能产生歧义，例如 `add(1, 2.0)`。编译器会尝试所有可行候选，必要时明确写出类型。' }
        ]
      },
      {
        h: '返回值与内联',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`std::vector<int> make() { return {1, 2, 3}; }   // RVO/NRVO，不会多拷贝

inline int twice(int x) { return x * 2; }

constexpr int cube(int x) { return x * x * x; }   // 编译期可算` },
          { t: 'p', text: '返回大对象不必担心性能，现代编译器会做返回值优化。`inline` 的主要作用其实是让头文件里的函数定义不违反单一定义规则（ODR）。' }
        ]
      },
      {
        h: '声明与定义分离',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`// math.hpp
#pragma once
int add(int a, int b);

// math.cpp
#include "math.hpp"
int add(int a, int b) { return a + b; }` },
          { t: 'pre', lang: 'bash', text: String.raw`g++ -std=c++17 -Wall -Wextra main.cpp math.cpp -o app` },
          { t: 'p', text: '头文件只放声明与模板，实现放 `.cpp`。头文件里定义普通函数必须加 `inline`，否则多个翻译单元包含它就会重复定义。' }
        ]
      }
    ],
    key: [
      '大对象用 `const T&` 传参，需要修改用 `T&`',
      '重载不能只改返回类型',
      '头文件里的函数定义要 `inline`，并加 `#pragma once`'
    ],
    exercises: [
      '给 `add` 增加一个三参数重载，观察调用的是哪个版本',
      '写一个 `constexpr` 斐波那契函数并用 `static_assert` 验证',
      '把函数拆到 `.hpp` / `.cpp` 两个文件中编译一遍'
    ]
  },

  {
    id: 'pointers',
    stage: '基础',
    title: '引用、指针与内存模型',
    minutes: 16,
    summary: '栈与堆、nullptr、悬垂指针、数组退化，以及现代替代方案。',
    sections: [
      {
        h: '栈与堆',
        blocks: [
          { t: 'p', text: '栈上对象的生命期由作用域决定，离开作用域自动销毁。堆上对象由你手动管理（现代 C++ 用智能指针接管）。' },
          { t: 'pre', lang: 'cpp', text: String.raw`int x = 10;
int* p = &x;      // 指向栈上对象
*p = 20;

int* arr = new int[3]{1, 2, 3};
delete[] arr;     // new[] 必须配 delete[]` },
          { t: 'note', text: '`new` 与 `delete` 不配对、`new[]` 用 `delete` 释放，都是未定义行为。现代 C++ 中应该几乎看不到裸 `new`。' }
        ]
      },
      {
        h: '空指针与悬垂指针',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`int* p = nullptr;
if (p != nullptr) { /* 安全解引用 */ }

delete p;         // 对 nullptr 执行 delete 是安全的
p = nullptr;      // 养成置空习惯

// 危险：delete 之后指针本身不会变成 nullptr
int* q = new int(1);
delete q;
// *q = 2;        // 悬垂指针，未定义行为` }
        ]
      },
      {
        h: '引用 vs 指针',
        blocks: [
          {
            t: 'ul',
            items: [
              '引用必须初始化，且不能改绑到别的对象；指针可以为空、可以重指向',
              '引用没有「空引用」这种合法状态，接口里更适合表达「一定存在」',
              '需要表达「可能没有」时用 `std::optional<T>` 或指针',
              '引用底层通常就是指针，运行时开销一样，区别在语义与安全检查'
            ]
          },
          { t: 'pre', lang: 'cpp', text: String.raw`void swapRef(int& a, int& b) { int t = a; a = b; b = t; }
void swapPtr(int* a, int* b) {
    if (!a || !b) return;       // 指针版本必须自己判空
    int t = *a; *a = *b; *b = t;
}` }
        ]
      },
      {
        h: '数组会退化成指针',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`void f(int a[10]) {
    sizeof(a);        // 实际是指针大小，不是 40
}

template <std::size_t N>
void g(int (&a)[N]);  // 传引用才能保留大小` },
          { t: 'p', text: '现代写法直接用 `std::array`；需要传「一段连续内存」时用 `std::span`（C++20），既保留大小又不拷贝。' }
        ]
      }
    ],
    key: [
      '指针判空，`delete` 后置空',
      '`new[]` 配 `delete[]`，其余情况交给智能指针',
      '能用引用就别用指针',
      '数组作参数会退化，优先 `std::array` / `std::span`'
    ],
    exercises: [
      '分别用指针和引用实现交换两个 int 的函数',
      '制造一次 use-after-free，用 ASan 观察报错位置',
      '用 `std::array` 重写数组示例并打印 `size()`'
    ]
  },

  {
    id: 'classes',
    stage: '面向对象',
    title: '类、对象与封装',
    minutes: 15,
    summary: 'class 与 struct 的区别、构造初始化列表、const 成员函数。',
    sections: [
      {
        h: 'class 与 struct 的唯一区别',
        blocks: [
          { t: 'p', text: '默认访问权限不同：`class` 默认 `private`，`struct` 默认 `public`。把数据设为私有、只暴露必要接口，就是封装——好处是以后改内部实现，调用方不用动。' },
          { t: 'pre', lang: 'cpp', text: String.raw`class Counter {
public:
    void inc() { ++value_; }
    int  value() const { return value_; }   // const 成员函数

private:
    int value_ = 0;                          // 类内初始化
};` }
        ]
      },
      {
        h: '构造函数与初始化列表',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    int x() const { return x_; }
    int y() const { return y_; }
private:
    int x_;
    int y_;
};` },
          { t: 'p', text: '成员按「声明顺序」初始化，与初始化列表的书写顺序无关。引用成员、`const` 成员、没有默认构造的成员，必须在初始化列表中初始化。' },
          { t: 'note', text: '在构造函数体内赋值叫「先默认构造再赋值」，对类类型成员会多一次构造 + 赋值；初始化列表则是直接构造，更高效。' }
        ]
      },
      {
        h: 'const 成员函数',
        blocks: [
          { t: 'p', text: '在函数后面加 `const`，表示这个函数不修改对象状态，因此可以被 `const` 对象调用。只读方法都该加。' },
          { t: 'pre', lang: 'cpp', text: String.raw`class Buffer {
public:
    std::size_t size() const { return data_.size(); }   // 可被 const 对象调用
    void push(int v) { data_.push_back(v); }            // 非 const
private:
    std::vector<int> data_;
};

const Buffer cb;
cb.size();    // 正确
// cb.push(1);  // 编译错误` }
        ]
      },
      {
        h: '聚合体：简单数据就用 struct',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`struct Config {
    int  threads = 4;
    bool verbose = false;
    std::string name;
};

Config c{.threads = 8, .name = "server"};   // C++20 指定初始化` },
          { t: 'p', text: '只是打包几个字段、没有不变式要维护时，`struct` 加默认值最省事，不必为了「面向对象」硬写一堆 getter/setter。' }
        ]
      }
    ],
    key: [
      '数据私有、接口公开',
      '成员初始化用初始化列表',
      '不修改成员的方法都加 `const`',
      '简单数据聚合体用 `struct`'
    ],
    exercises: [
      '写一个 `Rectangle` 类，提供面积与周长方法',
      '给某个方法加上 `const`，再尝试在 `const` 对象上调用',
      '给 `Point` 增加 `shift(int dx, int dy)` 并返回 `Point&` 实现链式调用'
    ]
  },

  {
    id: 'raii',
    stage: '面向对象',
    title: '构造、析构与 RAII',
    minutes: 18,
    summary: '把资源生命期绑定到对象生命期：C++ 最重要的资源管理思想。',
    sections: [
      {
        h: '对象的一生',
        blocks: [
          { t: 'p', text: '构造 → 使用 → 析构。析构函数在离开作用域时自动调用，包括异常导致的栈展开。这就是 RAII：用一个对象的生命期管理一份资源。' },
          { t: 'pre', lang: 'cpp', text: String.raw`#include <cstdio>
#include <stdexcept>
#include <string>

class File {
public:
    explicit File(const std::string& path)
        : f_(std::fopen(path.c_str(), "r")) {
        if (!f_) throw std::runtime_error("open failed: " + path);
    }
    ~File() { if (f_) std::fclose(f_); }

    File(const File&) = delete;             // 禁止拷贝
    File& operator=(const File&) = delete;

    std::FILE* get() const { return f_; }

private:
    std::FILE* f_ = nullptr;
};` },
          { t: 'p', text: '构造函数里抛异常，保证「要么完全构造成功，要么对象根本不存在」，不会留下半初始化的对象。' }
        ]
      },
      {
        h: '三法则：拷贝语义',
        blocks: [
          {
            t: 'ul',
            items: [
              '管理了资源（裸指针、句柄）：需要自定义析构，通常还需要拷贝构造与拷贝赋值',
              '不想支持拷贝：用 `= delete` 明确禁止',
              '现代做法：用 `std::vector`、`std::string`、智能指针，这三个函数一个都不用写'
            ]
          },
          { t: 'pre', lang: 'cpp', text: String.raw`Widget w1;
Widget w2 = w1;    // 拷贝构造
w2 = w1;           // 拷贝赋值` },
          { t: 'p', text: '编译器生成的拷贝是逐成员拷贝。对裸指针就是「浅拷贝」——两个对象析构时释放同一块内存，程序崩溃。这是 C++ 最经典的内存 bug。' }
        ]
      },
      {
        h: '构造与析构顺序',
        blocks: [
          {
            t: 'ul',
            items: [
              '成员按声明顺序构造，按相反顺序析构',
              '基类先构造、派生类后构造；析构顺序相反',
              '不要依赖另一个翻译单元里全局对象的构造顺序（静态初始化顺序问题）'
            ]
          },
          { t: 'pre', lang: 'cpp', text: String.raw`struct A { A() { std::cout << "A\n"; } ~A() { std::cout << "~A\n"; } };
struct B {
    A a1;
    A a2;
    B() { std::cout << "B\n"; }   // 输出：A A B
    ~B() { std::cout << "~B\n"; } // 之后是 ~A ~A
};` }
        ]
      },
      {
        h: '把 RAII 用起来',
        blocks: [
          { t: 'p', text: '锁、文件、socket、数据库事务，都应该包装成对象。标准库已经提供了 `std::lock_guard`、`std::unique_ptr`、`std::fstream` 等现成 RAII 类型。' },
          { t: 'pre', lang: 'cpp', text: String.raw`#include <fstream>

void writeLog(const std::string& msg) {
    std::ofstream out("app.log", std::ios::app);
    out << msg << '\n';
}   // 离开作用域自动关闭并 flush，无需手动 close` }
        ]
      }
    ],
    key: [
      '资源用对象管理（RAII），不要手写成对的 open/close',
      '管理裸资源的类要遵守三法则，或直接禁用拷贝',
      '析构函数默认不抛异常'
    ],
    exercises: [
      '用 `new[]` 实现一个 `Vec` 类，正确写出析构、拷贝构造、拷贝赋值',
      '故意不写拷贝构造，让两个对象析构同一块内存，用 ASan 观察',
      '把示例 `File` 改成 `std::unique_ptr<std::FILE, decltype(&std::fclose)>`'
    ]
  },

  {
    id: 'inherit',
    stage: '面向对象',
    title: '继承、多态与虚函数',
    minutes: 17,
    summary: 'is-a 关系、虚函数表、虚析构，以及对象切片这个坑。',
    sections: [
      {
        h: '用继承表达 is-a',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;                 // 纯虚：抽象类
    virtual std::string name() const { return "shape"; }
};

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.1415926 * r_ * r_; }
    std::string name() const override { return "circle"; }
private:
    double r_;
};` },
          { t: 'p', text: '`override` 让编译器检查你确实覆盖了基类虚函数，写错签名会直接报错，务必养成习惯。' }
        ]
      },
      {
        h: '多态如何发生',
        blocks: [
          { t: 'p', text: '通过基类的引用或指针调用虚函数时，运行期按对象的真实类型分派（动态绑定）。如果按值传递基类对象，则按静态类型分派，并且派生部分会被切掉。' },
          { t: 'pre', lang: 'cpp', text: String.raw`std::vector<std::unique_ptr<Shape>> shapes;
shapes.push_back(std::make_unique<Circle>(1.0));

for (const auto& s : shapes)
    std::cout << s->name() << ' ' << s->area() << '\n';` },
          { t: 'note', text: '多态对象要放在容器里，用 `unique_ptr<Base>` 或 `shared_ptr<Base>`，不要存值。' }
        ]
      },
      {
        h: '虚析构为什么必须有',
        blocks: [
          { t: 'p', text: '用基类指针 `delete` 派生对象时，如果基类析构函数不是虚的，只会执行基类析构，派生类的成员不会被释放——典型泄漏。' },
          { t: 'pre', lang: 'cpp', text: String.raw`Shape* p = new Circle(1.0);
delete p;        // 基类析构非虚时：Circle 的资源泄漏，未定义行为` }
        ]
      },
      {
        h: '切片：值语义下的多态陷阱',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`void draw(Shape s);        // 按值传参：基类部分被拷贝，派生部分丢失
void draw(const Shape& s); // 正确：引用保持多态` },
          { t: 'p', text: '同理，`std::vector<Shape>` 存不了派生对象。要么存指针/智能指针，要么用 `std::variant`。' }
        ]
      },
      {
        h: '优先组合而非继承',
        blocks: [
          { t: 'p', text: '继承是 C++ 里耦合最强的复用方式。只有当派生类型确实能在任何地方替换基类型（里氏替换）时才用公有继承；只是「复用代码」时用成员对象组合。' }
        ]
      }
    ],
    key: [
      '公有继承 + 虚析构 + `override`',
      '有一个虚函数，析构函数就该是虚的',
      '容器存多态对象用 `unique_ptr<Base>`',
      '按值传递基类会发生对象切片'
    ],
    exercises: [
      '增加一个 `Triangle` 类并在同一容器里遍历',
      '去掉虚析构，观察 ASan 或 valgrind 的泄漏报告',
      '用组合 + `std::variant` 实现同样功能，比较代码可读性'
    ]
  },

  {
    id: 'templates',
    stage: '泛型',
    title: '模板与泛型编程',
    minutes: 16,
    summary: '函数模板、类模板、约束，以及什么时候不该用模板。',
    sections: [
      {
        h: '函数模板',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`template <typename T>
T maxOf(const T& a, const T& b) { return a < b ? b : a; }

maxOf(1, 2);                     // T = int
maxOf(std::string("a"), std::string("b"));   // 推导不出时显式指定` },
          { t: 'p', text: '模板在编译期实例化：每套实际类型组合都会生成一份代码。因此模板定义要放在头文件里，否则别的翻译单元看不到实现。' },
          { t: 'note', text: '`maxOf(1, 2.0)` 会推导失败（`T` 同时是 int 和 double）。显式写 `maxOf<double>(1, 2.0)` 即可。' }
        ]
      },
      {
        h: '类模板',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`template <typename T>
class Stack {
public:
    void push(const T& v) { data_.push_back(v); }

    T pop() {
        T v = data_.back();
        data_.pop_back();
        return v;
    }

    bool empty() const { return data_.empty(); }
    std::size_t size() const { return data_.size(); }

private:
    std::vector<T> data_;
};` },
          { t: 'p', text: '标准库的绝大多数容器就是类模板。理解了这个模式，`std::vector<std::string>` 的写法就不再神秘。' }
        ]
      },
      {
        h: '从 SFINAE 到 concepts',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`template <typename T>
concept Addable = requires(T a, T b) { a + b; };

template <Addable T>
T sum(const T& a, const T& b) { return a + b; }` },
          { t: 'p', text: 'C++20 的 `concept` 把「类型必须满足什么」写成可读的约束。报错从几十行实例化栈，变成一句「T 不满足 Addable」。' }
        ]
      },
      {
        h: '什么时候不该用模板',
        blocks: [
          { t: 'p', text: '只有一两种具体类型时，先写普通函数或重载；等重复模式真的出现，再抽象成模板。模板的收益是性能与类型安全，成本是编译时间和错误可读性。' }
        ]
      }
    ],
    key: [
      '模板定义放头文件',
      '用 `concept` 表达约束，让报错可读',
      '不要为了「通用」提前抽象'
    ],
    exercises: [
      '写一个 `Pair<T, U>` 类模板，提供 `first()` / `second()`',
      '给 `maxOf` 加 concept，限定为可比较类型',
      '用模板写一个编译期快速幂'
    ]
  },

  {
    id: 'stl',
    stage: '进阶',
    title: 'STL 容器、迭代器与算法',
    minutes: 20,
    summary: '如何选容器、迭代器为什么会失效、算法 + lambda 的现代写法。',
    sections: [
      {
        h: '三件套：容器、迭代器、算法',
        blocks: [
          { t: 'p', text: '标准算法只认识迭代器区间 `[first, last)`。任何提供迭代器的容器，都能复用同一套算法——这就是 STL 的设计核心。' },
          { t: 'pre', lang: 'cpp', text: String.raw`#include <algorithm>
#include <iostream>
#include <vector>

std::vector<int> v{3, 1, 4, 1, 5};
std::sort(v.begin(), v.end());

auto it = std::find(v.begin(), v.end(), 4);
if (it != v.end())
    std::cout << *it << '\n';` }
        ]
      },
      {
        h: '容器怎么选',
        blocks: [
          {
            t: 'ul',
            items: [
              '`std::vector`：默认选择，连续内存、随机访问、遍历最快',
              '`std::array`：编译期固定大小，不分配堆内存',
              '`std::map` / `std::set`：有序、查找 O(log n)',
              '`std::unordered_map` / `unordered_set`：只查键，平均 O(1)',
              '`std::deque`：两端增删频繁；`std::list`：中间增删，但极少是最优解'
            ]
          },
          { t: 'pre', lang: 'cpp', text: String.raw`std::map<std::string, int> count;
for (const auto& w : words)
    ++count[w];                      // 不存在则默认 0

for (const auto& [word, n] : count)  // 结构化绑定
    std::cout << word << ' ' << n << '\n';` },
          { t: 'note', text: '先用 `vector`，遇到性能瓶颈再换容器。绝大多数「需要 list」的场景，实际上是 `vector` 或 `deque` 更快（缓存友好）。' }
        ]
      },
      {
        h: '迭代器失效',
        blocks: [
          { t: 'p', text: '`vector` 扩容后所有迭代器、指针、引用失效；`map` / `unordered_map` 的插入不影响其他元素；删除元素时 `erase` 返回下一个有效迭代器。' },
          { t: 'pre', lang: 'cpp', text: String.raw`for (auto it = v.begin(); it != v.end(); ) {
    if (*it < 0) it = v.erase(it);   // 不要写成 ++it
    else         ++it;
}

// C++20 更简洁：
std::erase_if(v, [](int x) { return x < 0; });` }
        ]
      },
      {
        h: '算法 + lambda',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`std::vector<int> v{1, 2, 3, 4, 5};

std::transform(v.begin(), v.end(), v.begin(),
               [](int x) { return x * x; });

auto n = std::count_if(v.begin(), v.end(),
                       [](int x) { return x > 5; });

std::sort(v.begin(), v.end(),
          [](int a, int b) { return a > b; });   // 降序` },
          { t: 'p', text: 'lambda 的捕获列表要明确：`[&]` 引用捕获、`[=]` 值捕获、`[x, &y]` 混合。生命周期长的 lambda（存进容器、跨线程）不要用引用捕获。' },
          { t: 'pre', lang: 'cpp', text: String.raw`#include <ranges>

auto squares = v | std::views::filter([](int x) { return x % 2 == 0; })
                 | std::views::transform([](int x) { return x * x; });

std::ranges::sort(v);   // C++20 直接传容器` }
        ]
      }
    ],
    key: [
      '默认用 `vector`，键值查找再用 `map` / `unordered_map`',
      '记住哪些操作会让迭代器失效，`erase` 要接返回值',
      '算法优先于手写循环，lambda 让算法更灵活'
    ],
    exercises: [
      '统计一段文本中每个单词出现次数，并按次数排序输出',
      '用 `std::erase_if` 删除 vector 中所有偶数',
      '用 ranges 实现 filter + transform，并与迭代器写法对比可读性'
    ]
  },

  {
    id: 'modern',
    stage: '现代 C++',
    title: '移动语义与智能指针',
    minutes: 18,
    summary: '右值引用、std::move、unique_ptr / shared_ptr，以及 optional 等表达意图的类型。',
    sections: [
      {
        h: '移动：把资源偷过来',
        blocks: [
          { t: 'p', text: '拷贝要复制整块数据；移动只转移内部指针，代价几乎为零。移动构造函数接收右值引用 `T&&`，常见于返回临时对象、容器扩容、`push_back`。' },
          { t: 'pre', lang: 'cpp', text: String.raw`std::vector<int> a(1000000, 1);
std::vector<int> b = std::move(a);   // 只转移指针，O(1)

// a 现在处于「有效但未指定」状态，不要假设里面还有什么` },
          { t: 'note', text: '`std::move` 本身不移动任何东西，它只是一个 `static_cast<T&&>`，告诉编译器「这个对象可以被掏空」。' }
        ]
      },
      {
        h: '智能指针',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`auto p = std::make_unique<int>(42);          // 独占所有权，零额外开销
auto q = std::make_shared<std::string>("hi"); // 共享所有权，引用计数

std::cout << *p << ' ' << q->size() << '\n';

auto r = std::move(p);      // 转移所有权；p 变为 nullptr

std::unique_ptr<Shape> s = std::make_unique<Circle>(1.0);
std::cout << s->area();` },
          {
            t: 'ul',
            items: [
              '`unique_ptr`：默认选择，不可拷贝、可移动',
              '`shared_ptr`：确实需要共享所有权时用，引用计数有原子操作开销',
              '`weak_ptr`：观察 `shared_ptr` 但不延长生命期，用来打破循环引用',
              '不要用 `new` / `delete` 直接管理对象，`make_unique` / `make_shared` 更安全'
            ]
          }
        ]
      },
      {
        h: '让类型表达意图',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`std::optional<int> parseInt(const std::string& s);   // 可能没有值

if (auto v = parseInt("42")) std::cout << *v;

std::variant<int, std::string> value = 42;           // 几种之一
std::string_view sv = "read-only view";              // 不拥有、不拷贝` },
          { t: 'p', text: '用 `-1` 表示「失败」、用空字符串表示「没有」，都是把信息藏在值里。`optional`、`variant`、`string_view` 把这些语义写进类型，编译器和读代码的人都能看懂。' }
        ]
      },
      {
        h: '值得掌握的 C++17 / 20 特性',
        blocks: [
          {
            t: 'ul',
            items: [
              '结构化绑定：`auto [k, v] = *it;`',
              '`if` 初始化语句：`if (auto it = m.find(k); it != m.end())`',
              '`std::optional` / `std::variant` / `std::any`',
              '`concept` 与 `requires`（C++20）',
              '`std::format`（C++20）：比 iostream 更好用的格式化'
            ]
          },
          { t: 'pre', lang: 'cpp', text: String.raw`if (auto it = scores.find("tom"); it != scores.end())
    std::cout << it->second << '\n';` }
        ]
      }
    ],
    key: [
      '大对象用移动语义，避免深拷贝',
      '智能指针替代裸 `new` / `delete`',
      '`optional` 表达「可能没有」，`variant` 表达「几种之一」'
    ],
    exercises: [
      '写一个返回大 vector 的函数，对比返回局部变量与 `std::move` 的写法',
      '用 `unique_ptr<Shape>` 管理一个多态对象并调用虚函数',
      '把「返回 -1 表示失败」的函数改写为返回 `std::optional<int>`'
    ]
  },

  {
    id: 'project',
    stage: '工程',
    title: '实战：命令行待办工具',
    minutes: 30,
    summary: '把语法、容器、文件 IO、CMake 串起来，写一个真正能用的程序。',
    sections: [
      {
        h: '目标与功能',
        blocks: [
          { t: 'p', text: '写一个命令行待办工具，支持添加、列出、完成、删除任务，数据保存到本地文件。功能不大，但覆盖了前面所有核心知识。' },
          { t: 'pre', lang: 'bash', text: String.raw`todo add "复习模板"
todo list
todo done 1
todo remove 2` }
        ]
      },
      {
        h: '数据模型与存储',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`struct Task {
    int         id    = 0;
    bool        done  = false;
    std::string title;
};

std::vector<Task> load(const std::string& path) {
    std::vector<Task> tasks;
    std::ifstream in(path);
    std::string line;
    while (std::getline(in, line)) {
        if (line.empty()) continue;
        std::istringstream ss(line);
        Task t;
        std::string doneStr;
        std::getline(ss, doneStr, '|');
        std::string idStr;
        std::getline(ss, idStr, '|');
        std::getline(ss, t.title);
        t.id   = std::stoi(idStr);
        t.done = (doneStr == "1");
        tasks.push_back(std::move(t));
    }
    return tasks;
}

void save(const std::string& path, const std::vector<Task>& tasks) {
    std::ofstream out(path);                    // 构造即打开，析构即关闭
    for (const auto& t : tasks)
        out << (t.done ? "1" : "0") << '|' << t.id << '|' << t.title << '\n';
}` },
          { t: 'p', text: '用 `|` 作为分隔符，一行一条记录。真实项目里应换成 JSON；先用最简单的格式把逻辑跑通。' }
        ]
      },
      {
        h: '命令分发',
        blocks: [
          { t: 'pre', lang: 'cpp', text: String.raw`int main(int argc, char** argv) {
    const std::string path = "todo.db";
    auto tasks = load(path);

    if (argc < 2) { usage(); return 1; }

    std::string cmd = argv[1];

    if (cmd == "add" && argc >= 3) {
        int nextId = tasks.empty() ? 1 : tasks.back().id + 1;
        tasks.push_back({nextId, false, argv[2]});
    } else if (cmd == "list") {
        for (const auto& t : tasks)
            std::cout << (t.done ? "[x] " : "[ ] ")
                      << t.id << ' ' << t.title << '\n';
    } else if (cmd == "done" && argc >= 3) {
        int id = std::stoi(argv[2]);
        for (auto& t : tasks) if (t.id == id) t.done = true;
    } else if (cmd == "remove" && argc >= 3) {
        int id = std::stoi(argv[2]);
        std::erase_if(tasks, [id](const Task& t) { return t.id == id; });
    } else {
        usage();
        return 1;
    }

    save(path, tasks);
}` },
          { t: 'note', text: '`std::stoi` 遇到非法输入会抛 `std::invalid_argument`。真实程序要捕获它并给出友好提示，而不是直接崩溃。' }
        ]
      },
      {
        h: '用 CMake 构建',
        blocks: [
          { t: 'pre', lang: 'cmake', text: String.raw`cmake_minimum_required(VERSION 3.16)
project(todo CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(todo src/main.cpp src/store.cpp)
target_compile_options(todo PRIVATE -Wall -Wextra -Wpedantic)` },
          { t: 'pre', lang: 'bash', text: String.raw`cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
cmake --build build
./build/todo add "学习 C++"
./build/todo list` }
        ]
      },
      {
        h: '调试与下一步',
        blocks: [
          { t: 'p', text: '用 `-g` 编译后配合 gdb / lldb 打断点，用 AddressSanitizer 跑一遍检查内存问题，用 clang-format 统一风格，用 clang-tidy 做静态检查。' },
          {
            t: 'ul',
            items: [
              '把存储格式换成 JSON（可引入 nlohmann/json）',
              '增加单元测试：先用 `assert`，之后换 doctest / Catch2',
              '增加 `todo clear`，并思考：删除和清空是否需要二次确认',
              '读代码时留意：哪些地方可能抛异常？文件不存在时行为如何？'
            ]
          }
        ]
      }
    ],
    key: [
      '先跑通最小可用版本，再逐步加功能',
      '文件读写要处理失败路径',
      '用 CMake 固定编译标准与警告选项'
    ],
    exercises: [
      '实现 `todo remove <id>` 并验证文件内容同步更新',
      '增加按状态过滤：`todo list --done` / `--undone`',
      '写 5 个 assert 测试覆盖添加、完成、删除与持久化'
    ]
  }
];

window.QUIZ = [
  {
    q: '下列哪种初始化方式能阻止窄化转换？',
    opts: ['`int a{1.5};`', '`int a = 1.5;`', '`int a(1.5);`', '`int a = int(1.5);`'],
    answer: 0,
    exp: '花括号初始化会把「浮点转整型」这类窄化转换视为错误，而 `=` 和 `()` 允许静默截断。'
  },
  {
    q: '有符号整型溢出在 C++ 标准中的行为是？',
    opts: ['定义为回绕到最小值', '未定义行为', '抛出 `std::overflow_error`', '结果变为 0'],
    answer: 1,
    exp: '有符号溢出是未定义行为，编译器可以假设它永不发生。需要回绕语义请使用无符号类型并接受其模运算规则。'
  },
  {
    q: '若 `name` 是 `const std::string&`，`auto x = name;` 中 `x` 的类型是？',
    opts: ['`const std::string&`', '`std::string`', '`std::string&`', '`const std::string`'],
    answer: 1,
    exp: '`auto` 推导会丢掉引用和顶层 `const`，因此 `x` 是拷贝出来的 `std::string`。想保留引用要写 `auto&`。'
  },
  {
    q: '关于引用，下列说法正确的是？',
    opts: ['引用可以为空', '引用可以重新绑定到其他对象', '引用必须初始化且不能改绑', '引用与指针完全等价'],
    answer: 2,
    exp: '引用是别名，必须初始化且之后不能改绑；它没有「空引用」这种合法状态，这是它与指针最大的区别。'
  },
  {
    q: '传递较大的只读对象时，最推荐的参数形式是？',
    opts: ['按值传递 `T`', '`const T&`', '`T*`', '全局变量'],
    answer: 1,
    exp: '`const T&` 既避免拷贝，又表达只读语义，还不需要判空。按值传递会产生一次完整拷贝。'
  },
  {
    q: '函数重载不能仅依据哪一项来区分？',
    opts: ['参数个数', '参数类型', '返回类型', '参数顺序'],
    answer: 2,
    exp: '返回类型不参与重载决议，因为调用点可能根本不使用返回值，编译器无法据此选择。'
  },
  {
    q: '不修改成员状态的成员函数应该加什么限定？',
    opts: ['`static`', '`const`', '`virtual`', '`inline`'],
    answer: 1,
    exp: '`const` 成员函数承诺不修改对象状态，因此可以被 `const` 对象调用，也让接口语义更清晰。'
  },
  {
    q: '类成员的初始化顺序取决于？',
    opts: ['初始化列表中的书写顺序', '成员在类中的声明顺序', '构造函数参数的顺序', '由编译器随机决定'],
    answer: 1,
    exp: '成员严格按声明顺序初始化。初始化列表顺序与声明顺序不一致时，编译器通常会给出 `-Wreorder` 警告。'
  },
  {
    q: 'RAII 的核心思想是？',
    opts: ['手动配对调用 open/close', '用对象生命期管理资源', '用 try/catch 兜底释放', '只在 main 结束时统一释放'],
    answer: 1,
    exp: '把资源的获取放在构造函数、释放放在析构函数，对象离开作用域（包括异常）时自动释放，避免泄漏。'
  },
  {
    q: '通过基类指针 `delete` 派生类对象时，基类析构函数必须是？',
    opts: ['私有函数', '虚函数', '静态函数', '友元函数'],
    answer: 1,
    exp: '否则只会执行基类析构，派生类成员不会被析构。只要类里有一个虚函数，析构函数就应该是虚的。'
  },
  {
    q: '下列哪种写法会发生对象切片？',
    opts: ['`const Shape& s = circle;`', '`Shape s = circle;`', '`std::unique_ptr<Shape> p = std::make_unique<Circle>(1);`', '`s->area()`'],
    answer: 1,
    exp: '按值把派生对象赋给基类对象时，只拷贝基类部分，派生成员被「切掉」，多态也随之失效。'
  },
  {
    q: '模板的定义一般应该放在？',
    opts: ['`.cpp` 文件中', '头文件中', '单独的 `.def` 文件', '`main` 函数之前且不能放头文件'],
    answer: 1,
    exp: '模板需要在实例化时看到完整定义，因此通常写在头文件里；否则别的翻译单元只能看到声明，链接期会报未定义符号。'
  },
  {
    q: '只做「按键查询」，下列容器最不适合的是？',
    opts: ['`std::unordered_map`', '`std::map`', '`std::vector`', '`std::set`'],
    answer: 2,
    exp: '`vector` 按键查找是线性扫描 O(n)；哈希表平均 O(1)，有序容器 O(log n)。'
  },
  {
    q: '`std::vector` 扩容（重新分配）之后，下列哪项会失效？',
    opts: ['容器中所有元素被清空', '所有指向元素的迭代器、指针和引用', '元素的 `size()` 返回值', '元素的类型'],
    answer: 1,
    exp: '扩容会把元素搬到新内存，原有迭代器、指针、引用全部失效。删除元素时 `erase` 返回下一个有效迭代器。'
  },
  {
    q: '`std::move(x)` 实际做的事情是？',
    opts: ['立即释放 `x` 的内存', '把 `x` 转换为右值引用', '对 `x` 做深拷贝', '调用 `x` 的析构函数'],
    answer: 1,
    exp: '`std::move` 只是一个类型转换（`static_cast<T&&>`），真正的资源转移发生在随后调用的移动构造 / 移动赋值中。'
  },
  {
    q: '需要独占所有权、且不希望有引用计数开销时，应使用？',
    opts: ['`std::shared_ptr`', '`std::unique_ptr`', '`std::weak_ptr`', '裸指针 + 手动 delete'],
    answer: 1,
    exp: '`unique_ptr` 不可拷贝、可移动，大小与裸指针相同，没有引用计数开销，是默认选择。'
  },
  {
    q: '表示「函数可能没有返回值」最合适的类型是？',
    opts: ['返回 `int`，用 `-1` 表示失败', '`std::optional<T>`', '返回空字符串', '用 `assert(false)`'],
    answer: 1,
    exp: '`std::optional<T>` 把「可能没有值」写进类型系统，调用方必须显式检查，避免用魔法值表示失败。'
  },
  {
    q: '从源码到可执行文件的正确顺序是？',
    opts: ['编译 → 预处理 → 链接 → 汇编', '预处理 → 编译 → 汇编 → 链接', '链接 → 编译 → 汇编 → 预处理', '预处理 → 汇编 → 编译 → 链接'],
    answer: 1,
    exp: '预处理器展开头文件与宏，编译器生成汇编，汇编器生成目标文件，链接器合并目标文件与库，最终产出可执行文件。'
  }
];
