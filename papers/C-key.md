# 模拟卷 C 参考答案

[返回题面](C.md)　·　[返回目录](../README.md)

客观题按参考项核对，主观题可按所列要点酌情给分，符合题意的等价答案也可以得分。

## 第 1 题 · 选择（4 分）

C．数据库管理系统 DBMS

DB 指数据集合，DBA 是管理人员，DBMS 是执行这些工作的软件。

## 第 2 题 · 选择（4 分）

C．1 和 0

补出来的一行仍是一行，但右表的课程号为空。

## 第 3 题 · 选择（4 分）

C．可通过该检查

CHECK 排斥假，未知可以通过。若必须填写，另外声明 NOT NULL。

## 第 4 题 · 选择（4 分）

A．按日期的 B+ 树索引

B+ 树叶层按键有序，适合定位起点后连续扫描。优化器仍会考虑选择率。

## 第 5 题 · 选择（4 分）

C．不是冲突可串行化调度

优先图判定冲突可串行性。死锁要看等待关系。

## 第 6 题 · 填空（5 分）

IS

用 IS NULL，不用等号比较。

## 第 7 题 · 填空（5 分）

两段锁协议

分为先获取、后释放两阶段，不承诺无死锁。

## 第 8 题 · 改错（6 分）

```sql
ORDER BY AVG(Grade) DESC, Sno ASC
LIMIT 3 OFFSET 2;
```

跳 2 行后取 3 行，另补并列时的第二排序键。

核对要点　排序方向 · 补第二排序键 · 取 3 行且跳 2 行

## 第 9 题 · 建表（10 分）

```sql
CREATE TABLE SC (
    Sno CHAR(8),
    Cno CHAR(5),
    Grade SMALLINT CHECK (Grade BETWEEN 0 AND 100),
    Semester CHAR(5),
    Teachingclass CHAR(8),
    PRIMARY KEY (Sno, Cno),
    FOREIGN KEY (Sno) REFERENCES Student(Sno),
    FOREIGN KEY (Cno) REFERENCES Course(Cno)
);
```

两个外码分别写，联合主码整体只写一次。成绩空值允许通过 CHECK。

核对要点　字段和类型 · 成绩范围且允许空值 · 联合主码 · 学生外码 · 课程外码

## 第 10 题 · 语法手写（10 分）

```sql
CREATE VIEW V_CS AS
SELECT Sno, Sname, Smajor FROM Student
WHERE Smajor='计算机科学与技术'
WITH CHECK OPTION;
```

题干最后一句指向视图更新检查。

核对要点　CREATE VIEW AS · 投影三列 · 专业条件 · WITH CHECK OPTION

## 第 11 题 · 查询（10 分）

```sql
SELECT x.Sno, x.Cno, x.Grade
FROM SC x
WHERE x.Grade > (
    SELECT AVG(y.Grade)
    FROM SC y
    WHERE y.Sno=x.Sno
);
```

内外层按学号关联。严格高于用 >，不能包括刚好相等。

核对要点　输出三列 · 按本人相关 · AVG 忽略缺考 · 严格大于

## 第 12 题 · 查询（10 分）

```sql
SELECT s.Sno FROM Student s
WHERE NOT EXISTS (
    SELECT 1 FROM Course c
    WHERE NOT EXISTS (
        SELECT 1 FROM SC x
        WHERE x.Sno=s.Sno AND x.Cno=c.Cno
    )
);
```

找不到一门该生没选的课程。空集合下也没有反例。

核对要点　从全体学生出发 · 枚举课程 · 按学号与课号同时关联 · 内层找漏选 · 外层排除反例

## 第 13 题 · 理论与计算（12 分）

部门(Dno,Dname)，主码 Dno。员工(Eno,Ename,Dno)，主码 Eno，Dno 非空且引用部门。项目(Pno,Pname)，主码 Pno。参加(Eno,Pno,Hours)，主码 (Eno,Pno)，两个分量分别引用员工和项目。

部门和员工的联系并入多端，员工与项目的多对多联系独立成表。

核对要点　部门、员工表 · 部门外码位置 · 项目表 · 联系表和工时 · 联合主码与外码

## 第 14 题 · 理论与计算（12 分）

w1(A) 在 r2(A) 前，得 T1→T2。w2(B) 在 r1(B) 前，得 T2→T1。优先图存在环，调度不冲突可串行化。

不同事务、同一对象、至少一个写，三项同时满足才构成冲突。

核对要点　A 上冲突 · B 上冲突 · 画出有向环 · 结论
