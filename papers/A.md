# 模拟卷 A　基础通关卷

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

一张学生表有 8 行记录和 5 列属性，它的基数和度分别是？

- A. 5 和 8
- B. 8 和 5
- C. 8 和 8
- D. 5 和 5

## 第 2 题 · 选择（4 分）

已有候选码 A 和 BC，下列哪个属性集一定是超码，但不是候选码？

- A. B
- B. C
- C. AB
- D. 空集

## 第 3 题 · 选择（4 分）

已知 S(课程号) 非空，找选齐 S 中所有课的学生，最直接的代数运算是？

- A. 并
- B. 交
- C. 除
- D. 差

## 第 4 题 · 选择（4 分）

判断成绩尚未登记的正确条件是？

- A. Grade IS NULL
- B. Grade = NULL
- C. Grade = 0
- D. Grade <> NULL

## 第 5 题 · 选择（4 分）

R(A,B,C)，F={A→B, B→C}。A⁺ 等于？

- A. A
- B. AB
- C. BC
- D. ABC

## 第 6 题 · 填空（5 分）

插入选课记录。INSERT ____ SC(Sno,Cno) VALUES('20180001','81004');

## 第 7 题 · 填空（5 分）

按学号计算平均分。SELECT Sno, AVG(Grade) FROM SC ____ BY Sno;

## 第 8 题 · 改错（6 分）

改正建表语法。要求学号为主码，姓名必填。

```sql
CREATE TABLE Student (Sno CHAR(8) PRIMARY KEY Sname VARCHAR(20) NOT NULL,);
```

## 第 9 题 · 建表（10 分）

按例 3.5 的字段建 Student。Sno 定长 8 为主码，Sname 变长 20 唯一，Ssex 定长 6，Sbirthdate 为日期型，Smajor 变长 40。

## 第 10 题 · 增删改（10 分）

把 20180003 的主修专业改为“统计学”，其他学生不受影响。

## 第 11 题 · 查询（10 分）

查询平均成绩至少 90 分的学生学号和平均成绩，忽略缺考。

## 第 12 题 · 查询（10 分）

逐条列出已有选课记录的学生姓名、课程名和成绩，保留缺考记录。

## 第 13 题 · 理论与计算（12 分）

R(A,B,C,D,E,G)，F={AC→B, CB→D, A→BE, E→GC}。求全部候选码。

## 第 14 题 · 理论与计算（12 分）

学生可选多门课，课程可被多人选，每对只有一条记录，记录有成绩。画 E-R 图并转成关系模式，标明主外码。

---

[写完再核对答案](A-key.md)
