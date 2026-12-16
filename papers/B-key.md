# 模拟卷 B 参考答案

[返回题面](B.md)　·　[返回目录](../README.md)

客观题按参考项核对，主观题可按所列要点酌情给分，符合题意的等价答案也可以得分。

## 第 1 题 · 选择（4 分）

A．外模式与模式

模式发生变化，外模式仍然能给老程序提供原来的接口。

## 第 2 题 · 选择（4 分）

B．3、2、90

行计数保留缺考记录，列计数和均值跳过空成绩。

## 第 3 题 · 选择（4 分）

A．WITH GRANT OPTION

GRANT OPTION 允许转授权限，CHECK OPTION 是视图更新检查。

## 第 4 题 · 选择（4 分）

B．BCNF 推出 3NF

BCNF 对决定因素的要求比 3NF 更严格。

## 第 5 题 · 选择（4 分）

B．共享锁

S 和 S 可兼容，涉及 X 的另一事务请求会冲突。

## 第 6 题 · 填空（5 分）

ADD

ADD 新增列，是否写 COLUMN 取决于语法版本。

## 第 7 题 · 填空（5 分）

AS

视图名和查询用 AS 相连。

## 第 8 题 · 改错（6 分）

```sql
SELECT x.Sno,x.Cno FROM SC x
WHERE x.Grade > (SELECT AVG(y.Grade) FROM SC y
                 WHERE y.Sno=x.Sno);
```

一个错误是没有按本人关联，另一个错误是“高于”不包括相等。

核对要点　严格大于 · 识别全局平均错误 · 补内外学号关联

## 第 9 题 · 建表（10 分）

```sql
CREATE TABLE Course (
    Cno CHAR(5) PRIMARY KEY,
    Cname VARCHAR(40) NOT NULL,
    Ccredit SMALLINT,
    Cpno CHAR(5),
    FOREIGN KEY (Cpno) REFERENCES Course(Cno)
);
```

先修课也是一门课，所以目标仍写 Course，目标列为 Cno。

核对要点　表名 · 四列类型 · 主码正确 · 课程名非空 · 自引用外码

## 第 10 题 · 语法手写（10 分）

```sql
GRANT SELECT ON TABLE Student TO U1 WITH GRANT OPTION;
REVOKE SELECT ON TABLE Student FROM U1 CASCADE;
```

授权方向 TO，回收方向 FROM。级联影响依赖本授权的后继授权，其他独立授权路径可能仍有效。

核对要点　授予 SELECT · 对象和用户 · 转授权 · 回收与级联

## 第 11 题 · 查询（10 分）

```sql
SELECT s.Sno, COUNT(x.Cno)
FROM Student s
LEFT JOIN SC x ON s.Sno=x.Sno
GROUP BY s.Sno;
```

左连接补的空行也会被 COUNT(*) 计入，应数右侧非空课号。

核对要点　Student 在左 · 学号匹配 · 按学生分组 · 计右侧课程号

## 第 12 题 · 查询（10 分）

```sql
SELECT Sno
FROM SC
WHERE Cno='81001'
INTERSECT
SELECT Sno
FROM SC
WHERE Cno='81002';
```

一条记录不可能同时有两个课程号，要对两个学生集合求交集。

核对要点　两门课程分别筛选 · 结果集合求交 · 学号不重复

## 第 13 题 · 理论与计算（12 分）

SC 是唯一候选码。S→N 表明非主属性 N 只依赖候选码的一部分，违反 2NF，最高是 1NF。分成 R1(S,N)、R2(S,C,G)。

先找完整候选码，再看它的真子集能决定什么。

核对要点　候选码 · 部分依赖 · 最高范式 · 分解正确

## 第 14 题 · 理论与计算（12 分）

REDO 集为 {T1}，UNDO 集为 {T2}。按日志恢复后 A=20、B=5。未提交写可能已经落盘，已提交写也可能尚未落盘。

按题设采用可撤销可重做模型，先写日志。

核对要点　按提交分类 · REDO · UNDO · 两个结果值
