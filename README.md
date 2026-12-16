# 图解数据库 · 期末手写指南

**[从第一张表开始](https://guolai806.github.io/database-final/)**　·　[专项刷题](https://guolai806.github.io/database-final/#practice)　·　[SQL 实验室](https://guolai806.github.io/database-final/#lab)　·　[模拟考试](https://guolai806.github.io/database-final/#exam)　·　[考前速记](https://guolai806.github.io/database-final/#cheat)

只知道数据库可以存东西，也能从[第一节](notes/00.md)读起。我们先在纸上画一张两列的学生表。能在网页执行的例子都附上运行结果。37 节各有一道纸笔小题，提示和答案分开。

按第 6 版课件组织的 37 节讲解、153 道自编题、3 套模拟卷和 99 个 SQL 例题位置索引，手机免登录阅读。

## 先练哪几题？

1. [默写学生、课程、选课三张表](https://guolai806.github.io/database-final/#learn/build)，合上示例后试做 [D03](https://guolai806.github.io/database-final/#practice/D03)。
2. [跟着 17 行记录推到 4 个学生](https://guolai806.github.io/database-final/#learn/group)，区分 WHERE 和 HAVING。
3. [为什么没选课的人被算成了 1 门](https://guolai806.github.io/database-final/#practice/Q17)，先写再看哪行对不上。
4. [闭包与候选码](https://guolai806.github.io/database-final/#learn/closure)，用自己的依赖集检查推导。
5. [按例 3.1～3.99 查找同类题](notes/examples.md)，每条标明课件分册及页序。

## 文字版

| 章节 | 直接在 GitHub 阅读 | 网页入口 |
| --- | --- | --- |
| 导读 | [手写第一课](notes/00.md) | [1 节 · 打开](https://guolai806.github.io/database-final/#learn/start) |
| 01 | [绪论](notes/01.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/terms) |
| 02 | [关系数据库](notes/02.md) | [3 节 · 打开](https://guolai806.github.io/database-final/#learn/keys) |
| 03 | [标准语言SQL](notes/03.md) | [13 节 · 打开](https://guolai806.github.io/database-final/#learn/types) |
| 04 | [数据库安全性](notes/04.md) | [1 节 · 打开](https://guolai806.github.io/database-final/#learn/grant) |
| 05 | [数据库完整性](notes/05.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/integrity) |
| 06 | [关系数据理论](notes/06.md) | [4 节 · 打开](https://guolai806.github.io/database-final/#learn/closure) |
| 07 | [数据库设计](notes/07.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/er) |
| 08 | [数据库编程](notes/08.md) | [1 节 · 打开](https://guolai806.github.io/database-final/#learn/program) |
| 09 | [存储管理](notes/09.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/storage) |
| 10 | [查询处理与优化](notes/10.md) | [1 节 · 打开](https://guolai806.github.io/database-final/#learn/opt) |
| 11 | [数据库恢复技术](notes/11.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/txn) |
| 12 | [并发控制](notes/12.md) | [2 节 · 打开](https://guolai806.github.io/database-final/#learn/locks) |
| 13 | [数据库管理系统](notes/13.md) | [1 节 · 打开](https://guolai806.github.io/database-final/#learn/dbms) |

## 模拟卷与答案

| 试卷 | 题面 | 核对 |
| --- | --- | --- |
| A · 基础通关 | [独立作答](papers/A.md) | [参考答案](papers/A-key.md) |
| B · 综合训练 | [独立作答](papers/B.md) | [参考答案](papers/B-key.md) |
| C · 冲刺提高 | [独立作答](papers/C.md) | [参考答案](papers/C-key.md) |

在线试卷可打印空白题面，选择、填空在交卷后自动计分，手写部分对照要点自评。题型、时长和分数均为练习设置。题目与专项训练共用题库，三套试卷之间没有重复题号。

## 实验室与资料

可以用 [练习库脚本](campus.sql) 在一份空 SQLite 数据库中复现表格。网页打包 [sql.js](https://sql.js.org/) 1.17.0 及其本地引擎，许可与作者信息见 [LICENSE](vendor/sql-js-LICENSE.txt) 和 [AUTHORS](vendor/sql-js-AUTHORS.txt)。运行时每次新建内存库，SQL 不会发给远端判题服务。四组样本只检验部分输入，不能证明任意 SQL 在所有数据上都正确。DDL 另检查声明和关键约束。

教材范围依照王珊、杜小勇、陈红《数据库系统概论》第 6 版（高等教育出版社，2023）及配套课件。本站为独立编写的非官方复习材料。保留通用 SQL 与课件写法，方言不兼容处单独标注。授权、存储过程等按纸笔语法复习。运行差异可对照 [SQLite 兼容说明](https://www.sqlite.org/quirks.html)、[聚集函数](https://www.sqlite.org/lang_aggfunc.html) 和 [外码文档](https://www.sqlite.org/foreignkeys.html)。

网页版参考[零到全栈的阅读页](https://xn--ygr25xpohxwz.com/zero-to-fullstack/lessons/module-6-4/)的浅色纸张与版心设置，使用[霞鹜文楷 v1.530](https://github.com/lxgw/LxgwWenKai/releases/tag/v1.530)的网页字体子集，附[字体许可](vendor/wenkai-OFL.txt)。正文、例题与图解独立编写。

学习记录只保存在当前浏览器，不自动同步到其他设备。无账号、无分析脚本。需要离线使用时可以下载仓库后在根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，然后访问 [本地阅读页](http://127.0.0.1:8000/)。
