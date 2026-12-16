# 模拟卷 B　综合训练卷

[返回目录](../README.md)　·　[进入在线考试](https://guolai806.github.io/database-final/#exam)

自编模拟题。建议用时 90 分钟，满分 100 分。建议独立手写，答案另放。各题相互独立。

**默认关系模式**

```text
Student(Sno, Sname, Ssex, Sbirthdate, Smajor)
Course(Cno, Cname, Ccredit, Cpno)
SC(Sno, Cno, Grade, Semester, Teachingclass)
```

SC 一人一课一条记录，允许 Grade 为空。默认主码为 Student 的 Sno、Course 的 Cno、SC 的 (Sno,Cno)。涉及建表时按题干视目标表尚未建立。

## 第 1 题 · 选择（4 分）

给基本表增加属性，通过调整已有视图保持老程序可用，主要依靠哪一层映像？

- A. 外模式与模式
- B. 模式与内模式
- C. 操作系统与硬盘
- D. 日志与备份

## 第 2 题 · 选择（4 分）

成绩为 80、NULL、100，COUNT(*)、COUNT(Grade)、AVG(Grade) 依次是多少？

- A. 3、3、60
- B. 3、2、90
- C. 2、2、90
- D. 3、2、60

## 第 3 题 · 选择（4 分）

让被授权人可以把同一对象权限转授出去，应加什么？

- A. WITH GRANT OPTION
- B. WITH CHECK OPTION
- C. CASCADE
- D. PRIMARY KEY

## 第 4 题 · 选择（4 分）

以下哪个推论总是成立？

- A. 3NF 推出 BCNF
- B. BCNF 推出 3NF
- C. 2NF 推出 3NF
- D. 1NF 推出 2NF

## 第 5 题 · 选择（4 分）

T1 持有 A 的共享锁，T2 此时对 A 可以申请并获得哪种锁？假定无其他等待者。

- A. 排他锁
- B. 共享锁
- C. 两类都能获得
- D. 两类都拿不到

## 第 6 题 · 填空（5 分）

给学生表增加邮箱。ALTER TABLE Student ____ Semail VARCHAR(30);

## 第 7 题 · 填空（5 分）

创建视图。CREATE VIEW GoodScore ____ SELECT * FROM SC WHERE Grade >= 90;

## 第 8 题 · 改错（6 分）

查高于本人平均分的学号与课号。找出两个错误。

```sql
SELECT x.Sno,x.Cno FROM SC x WHERE x.Grade >= (SELECT AVG(y.Grade) FROM SC y);
```

## 第 9 题 · 建表（10 分）

建立 Course。Cno 定长 5 为主码，Cname 变长 40 必填，Ccredit 为短整数，Cpno 定长 5 可空，引用本表课程号。

## 第 10 题 · 语法手写（10 分）

按课件写法，把 Student 的查询权授予用户 U1，允许转授，再写出从 U1 收回该查询权并级联处理的语句。

## 第 11 题 · 查询（10 分）

列出每位学生的学号和选课数，包括没有选课的学生，显示 0。

## 第 12 题 · 查询（10 分）

列出既选了 81001 又选了 81002 的学生学号，不重复。

## 第 13 题 · 理论与计算（12 分）

R(S,C,N,G)，F={S→N, SC→G}，属性值原子。求候选码、最高范式并消除部分依赖。

## 第 14 题 · 理论与计算（12 分）

即时更新，日志含旧值新值。依次为 T1 开始、A 从 10 到 20、T1 提交、T2 开始、B 从 5 到 8、故障。给出恢复集合与最终值。

---

[写完再核对答案](B-key.md)
