# 模拟卷 A 参考答案

[返回题面](A.md)　·　[返回目录](../README.md)

客观题按参考项核对，主观题可按所列要点酌情给分，符合题意的等价答案也可以得分。

## 第 1 题 · 选择（4 分）

B．8 和 5

基数数元组，也就是数据行数。度数属性，也就是列数，表头不算记录。

## 第 2 题 · 选择（4 分）

C．AB

A 已能确定全部属性，多带一个 B 会破坏最小性。

## 第 3 题 · 选择（4 分）

C．除

用选课关系的学号、课程号投影除以 S，留下覆盖全部要求的学号。

## 第 4 题 · 选择（4 分）

A．Grade IS NULL

NULL 代表未知。普通比较遇到 NULL 通常得到未知，WHERE 只保留真。

## 第 5 题 · 选择（4 分）

D．ABC

从 A 补出 B，再用 B 补出 C，一直算到没有变化。

## 第 6 题 · 填空（5 分）

INTO

括号中列名和值按顺序对应。

## 第 7 题 · 填空（5 分）

GROUP

题目说每个学生，一组对应一个学号。

## 第 8 题 · 改错（6 分）

```sql
CREATE TABLE Student (
    Sno CHAR(8) PRIMARY KEY,
    Sname VARCHAR(20) NOT NULL
);
```

字段中间少逗号，最末一列后多逗号。

核对要点　补列间逗号 · 去掉末尾逗号 · 主码与非空仍保留

## 第 9 题 · 建表（10 分）

```sql
CREATE TABLE Student (
    Sno CHAR(8) PRIMARY KEY,
    Sname VARCHAR(20) UNIQUE,
    Ssex CHAR(6),
    Sbirthdate DATE,
    Smajor VARCHAR(40)
);
```

这是课件给定的姓名唯一假设。普通姓名在现实中可以重名，答题按题干要求。

核对要点　表名和括号 · 各列名及长度 · 出生日期类型 · 学号主码 · 姓名唯一

## 第 10 题 · 增删改（10 分）

```sql
UPDATE Student
SET Smajor='统计学'
WHERE Sno='20180003';
```

SET 负责改什么，WHERE 限定改谁。

核对要点　表名 · SET 赋值 · 按学号定位 · 原行其他列不动

## 第 11 题 · 查询（10 分）

```sql
SELECT Sno, AVG(Grade)
FROM SC
GROUP BY Sno
HAVING AVG(Grade) >= 90;
```

按学生分组，再按组内平均值筛选。

核对要点　投影两列 · 按学号分组 · HAVING · 含等号

## 第 12 题 · 查询（10 分）

```sql
SELECT s.Sname, c.Cname, x.Grade
FROM Student s
JOIN SC x ON s.Sno=x.Sno
JOIN Course c ON c.Cno=x.Cno;
```

通过 SC 找到学生和课程之间的联系。不要把两张主表直接相乘。

核对要点　三列 · 三表 · 学生连接条件 · 课程连接条件 · 保留空成绩

## 第 13 题 · 理论与计算（12 分）

A 未出现在任何右部，所有候选码都要含 A。A⁺ 从 A 得 ABE，再由 E 得 ABEGC，再由 CB 得 D，覆盖全集。因此 A 是唯一候选码。

先定位必含属性，再验证闭包和最小性。

核对要点　必含属性 · 写出闭包增量 · 覆盖全集 · 最小性与唯一性

## 第 14 题 · 理论与计算（12 分）

学生(Sno,Sname) — m — 选课〔Grade〕 — n — 课程(Cno,Cname)。学生主码 Sno，课程主码 Cno。新增 SC(Sno,Cno,Grade)，主码 (Sno,Cno)，二者分别是到学生、课程的外码。

成绩随学生和课程组合变化，应挂在联系上。

核对要点　两个实体及主码 · 多对多 · 成绩在联系 · 关系模式 · 联合主码与外码
