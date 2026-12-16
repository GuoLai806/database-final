# 第 3 章 SQL 例号索引

[回总目录](../README.md)　·　[网页版关键词检索](https://guolai806.github.io/database-final/#examples)

课件第 3 章按三份文件内的页序编号。下列主题为索引，练习为同类自编题。

| 例号 | 课件与页 | 主题 | 复习提醒 | 同类练习 |
| --- | --- | --- | --- | --- |
| 3.1 | SQL（1）第 22 页 | [定义命名空间](https://guolai806.github.io/database-final/#learn/types) | 识别模式名与用户 | [D01](https://guolai806.github.io/database-final/#practice/D01) |
| 3.2 | SQL（1）第 22 页 | [默认模式名](https://guolai806.github.io/database-final/#learn/types) | AUTHORIZATION 后接用户 | [D01](https://guolai806.github.io/database-final/#practice/D01) |
| 3.3 | SQL（1）第 24 页 | [模式内建表](https://guolai806.github.io/database-final/#learn/types) | 区分模式与表 | [D01](https://guolai806.github.io/database-final/#practice/D01) |
| 3.4 | SQL（1）第 26 页 | [删除模式](https://guolai806.github.io/database-final/#learn/types) | 看清 CASCADE | [M12](https://guolai806.github.io/database-final/#practice/M12) |
| 3.5 | SQL（1）第 31 页 | [学生表](https://guolai806.github.io/database-final/#learn/build) | 列级主码和唯一 | [D01](https://guolai806.github.io/database-final/#practice/D01) |
| 3.6 | SQL（1）第 32 页 | [课程表](https://guolai806.github.io/database-final/#learn/build) | 先修号自参照 | [D02](https://guolai806.github.io/database-final/#practice/D02) |
| 3.7 | SQL（1）第 33 页 | [选课表](https://guolai806.github.io/database-final/#learn/build) | 联合主码和外码 | [D03](https://guolai806.github.io/database-final/#practice/D03) |
| 3.8 | SQL（1）第 42 页 | [新增字段](https://guolai806.github.io/database-final/#learn/ddl) | ADD 后补类型 | [P01](https://guolai806.github.io/database-final/#practice/P01) |
| 3.9 | SQL（1）第 43 页 | [列类型变更](https://guolai806.github.io/database-final/#learn/ddl) | 核对数据库方言 | [P01](https://guolai806.github.io/database-final/#practice/P01) |
| 3.10 | SQL（1）第 43 页 | [添加唯一性](https://guolai806.github.io/database-final/#learn/ddl) | 表级 UNIQUE | [P01](https://guolai806.github.io/database-final/#practice/P01) |
| 3.11 | SQL（1）第 45 页 | [级联删表](https://guolai806.github.io/database-final/#learn/ddl) | 先检查依赖 | [M12](https://guolai806.github.io/database-final/#practice/M12) |
| 3.12 | SQL（1）第 46 页 | [限制删表](https://guolai806.github.io/database-final/#learn/ddl) | 认识 RESTRICT | [M12](https://guolai806.github.io/database-final/#practice/M12) |
| 3.13 | SQL（1）第 53 页 | [创建索引](https://guolai806.github.io/database-final/#learn/ddl) | 复合键的方向 | [P02](https://guolai806.github.io/database-final/#practice/P02) |
| 3.14 | SQL（1）第 54 页 | [索引改名](https://guolai806.github.io/database-final/#learn/ddl) | RENAME TO | [P02](https://guolai806.github.io/database-final/#practice/P02) |
| 3.15 | SQL（1）第 55 页 | [删除索引](https://guolai806.github.io/database-final/#learn/ddl) | 留意是否需表名 | [P02](https://guolai806.github.io/database-final/#practice/P02) |
| 3.16 | SQL（2）第 7 页 | [选择部分列](https://guolai806.github.io/database-final/#learn/where) | 保持指定顺序 | [Q01](https://guolai806.github.io/database-final/#practice/Q01) |
| 3.17 | SQL（2）第 7 页 | [变换列序](https://guolai806.github.io/database-final/#learn/where) | 列表控制输出 | [Q01](https://guolai806.github.io/database-final/#practice/Q01) |
| 3.18 | SQL（2）第 8 页 | [全部属性](https://guolai806.github.io/database-final/#learn/where) | 星号指全部列 | [Q01](https://guolai806.github.io/database-final/#practice/Q01) |
| 3.19 | SQL（2）第 9 页 | [年差运算](https://guolai806.github.io/database-final/#learn/where) | 生日与周岁 | [Q04](https://guolai806.github.io/database-final/#practice/Q04) |
| 3.20 | SQL（2）第 10 页 | [表达式别名](https://guolai806.github.io/database-final/#learn/where) | 在结果中命名 | [Q04](https://guolai806.github.io/database-final/#practice/Q04) |
| 3.21 | SQL（2）第 12 页 | [学号去重](https://guolai806.github.io/database-final/#learn/where) | DISTINCT | [Q07](https://guolai806.github.io/database-final/#practice/Q07) |
| 3.22 | SQL（2）第 15 页 | [专业等值](https://guolai806.github.io/database-final/#learn/where) | 字符串加引号 | [Q02](https://guolai806.github.io/database-final/#practice/Q02) |
| 3.23 | SQL（2）第 15 页 | [出生年边界](https://guolai806.github.io/database-final/#learn/where) | 包括等号 | [Q04](https://guolai806.github.io/database-final/#practice/Q04) |
| 3.24 | SQL（2）第 15 页 | [不及格](https://guolai806.github.io/database-final/#learn/where) | 空分不参与比较 | [Q06](https://guolai806.github.io/database-final/#practice/Q06) |
| 3.25 | SQL（2）第 16 页 | [年龄区间](https://guolai806.github.io/database-final/#learn/where) | BETWEEN 包括端点 | [Q04](https://guolai806.github.io/database-final/#practice/Q04) |
| 3.26 | SQL（2）第 16 页 | [区间外](https://guolai806.github.io/database-final/#learn/where) | NOT BETWEEN | [Q04](https://guolai806.github.io/database-final/#practice/Q04) |
| 3.27 | SQL（2）第 17 页 | [多个专业](https://guolai806.github.io/database-final/#learn/where) | IN | [Q29](https://guolai806.github.io/database-final/#practice/Q29) |
| 3.28 | SQL（2）第 17 页 | [排除多个值](https://guolai806.github.io/database-final/#learn/where) | NOT IN 与空值 | [Q29](https://guolai806.github.io/database-final/#practice/Q29) |
| 3.29 | SQL（2）第 19 页 | [精确学号](https://guolai806.github.io/database-final/#learn/where) | 用等号 | [Q01](https://guolai806.github.io/database-final/#practice/Q01) |
| 3.30 | SQL（2）第 20 页 | [姓氏前缀](https://guolai806.github.io/database-final/#learn/where) | 李% | [Q03](https://guolai806.github.io/database-final/#practice/Q03) |
| 3.31 | SQL（2）第 20 页 | [年级前缀](https://guolai806.github.io/database-final/#learn/where) | 2018% | [Q03](https://guolai806.github.io/database-final/#practice/Q03) |
| 3.32 | SQL（2）第 21 页 | [固定长度](https://guolai806.github.io/database-final/#learn/where) | 两个下划线 | [Q05](https://guolai806.github.io/database-final/#practice/Q05) |
| 3.33 | SQL（2）第 21 页 | [排除前缀](https://guolai806.github.io/database-final/#learn/where) | NOT LIKE | [Q03](https://guolai806.github.io/database-final/#practice/Q03) |
| 3.34 | SQL（2）第 22 页 | [转义下划线](https://guolai806.github.io/database-final/#learn/where) | ESCAPE | [Q05](https://guolai806.github.io/database-final/#practice/Q05) |
| 3.35 | SQL（2）第 22 页 | [组合匹配](https://guolai806.github.io/database-final/#learn/where) | 转义和占位 | [Q05](https://guolai806.github.io/database-final/#practice/Q05) |
| 3.36 | SQL（2）第 23 页 | [缺考记录](https://guolai806.github.io/database-final/#learn/nulls) | IS NULL | [F12](https://guolai806.github.io/database-final/#practice/F12) |
| 3.37 | SQL（2）第 23 页 | [排除空分](https://guolai806.github.io/database-final/#learn/nulls) | IS NOT NULL | [X02](https://guolai806.github.io/database-final/#practice/X02) |
| 3.38 | SQL（2）第 24 页 | [多个条件](https://guolai806.github.io/database-final/#learn/where) | 先标明逻辑分组 | [Q29](https://guolai806.github.io/database-final/#practice/Q29) |
| 3.39 | SQL（2）第 27 页 | [按成绩排序](https://guolai806.github.io/database-final/#learn/agg) | DESC | [Q13](https://guolai806.github.io/database-final/#practice/Q13) |
| 3.40 | SQL（2）第 27 页 | [多列排序](https://guolai806.github.io/database-final/#learn/agg) | 每列写明方向 | [Q13](https://guolai806.github.io/database-final/#practice/Q13) |
| 3.41 | SQL（2）第 30 页 | [总记录数](https://guolai806.github.io/database-final/#learn/agg) | COUNT(*) | [M15](https://guolai806.github.io/database-final/#practice/M15) |
| 3.42 | SQL（2）第 30 页 | [不同学生数](https://guolai806.github.io/database-final/#learn/agg) | COUNT DISTINCT | [Q07](https://guolai806.github.io/database-final/#practice/Q07) |
| 3.43 | SQL（2）第 30 页 | [课程均分](https://guolai806.github.io/database-final/#learn/agg) | AVG 忽略空值 | [Q08](https://guolai806.github.io/database-final/#practice/Q08) |
| 3.44 | SQL（2）第 31 页 | [最高成绩](https://guolai806.github.io/database-final/#learn/agg) | MAX | [Q28](https://guolai806.github.io/database-final/#practice/Q28) |
| 3.45 | SQL（2）第 31 页 | [学分求和](https://guolai806.github.io/database-final/#learn/agg) | 先连接课程 | [Q30](https://guolai806.github.io/database-final/#practice/Q30) |
| 3.46 | SQL（2）第 34 页 | [按课统计](https://guolai806.github.io/database-final/#learn/group) | 按 Cno 分组 | [Q09](https://guolai806.github.io/database-final/#practice/Q09) |
| 3.47 | SQL（2）第 35 页 | [指定学期的门数](https://guolai806.github.io/database-final/#learn/group) | 先筛学期后分组 | [Q11](https://guolai806.github.io/database-final/#practice/Q11) |
| 3.48 | SQL（2）第 36 页 | [按均分筛组](https://guolai806.github.io/database-final/#learn/group) | HAVING | [Q10](https://guolai806.github.io/database-final/#practice/Q10) |
| 3.49 | SQL（2）第 39 页 | [取前几行](https://guolai806.github.io/database-final/#learn/agg) | 排序后 LIMIT | [Q13](https://guolai806.github.io/database-final/#practice/Q13) |
| 3.50 | SQL（2）第 40 页 | [取第](https://guolai806.github.io/database-final/#learn/agg) | 3～5 行 跳两行取三行 | [Q14](https://guolai806.github.io/database-final/#practice/Q14) |
| 3.51 | SQL（2）第 44 页 | [等值连接](https://guolai806.github.io/database-final/#learn/join) | 学号相等 | [Q16](https://guolai806.github.io/database-final/#practice/Q16) |
| 3.52 | SQL（2）第 49 页 | [连接投影](https://guolai806.github.io/database-final/#learn/join) | 避免重复学号列 | [Q16](https://guolai806.github.io/database-final/#practice/Q16) |
| 3.53 | SQL（2）第 51 页 | [连接加筛选](https://guolai806.github.io/database-final/#learn/join) | 课号与成绩 | [Q15](https://guolai806.github.io/database-final/#practice/Q15) |
| 3.54 | SQL（2）第 53 页 | [自身连接](https://guolai806.github.io/database-final/#learn/join) | 两份表别名 | [Q18](https://guolai806.github.io/database-final/#practice/Q18) |
| 3.55 | SQL（2）第 59 页 | [左外连接](https://guolai806.github.io/database-final/#learn/join) | 保留未选课者 | [Q17](https://guolai806.github.io/database-final/#practice/Q17) |
| 3.56 | SQL（2）第 62 页 | [三表连接](https://guolai806.github.io/database-final/#learn/join) | 补齐两条线 | [Q16](https://guolai806.github.io/database-final/#practice/Q16) |
| 3.57 | SQL（2）第 69 页 | [同专业学生](https://guolai806.github.io/database-final/#learn/sub) | 先查专业 | [Q19](https://guolai806.github.io/database-final/#practice/Q19) |
| 3.58 | SQL（2）第 73 页 | [课程名找人](https://guolai806.github.io/database-final/#learn/sub) | 两层 IN | [Q20](https://guolai806.github.io/database-final/#practice/Q20) |
| 3.59 | SQL（2）第 77 页 | [本人均分](https://guolai806.github.io/database-final/#learn/sub) | 按学号关联 | [Q21](https://guolai806.github.io/database-final/#practice/Q21) |
| 3.60 | SQL（2）第 84 页 | [至少胜过一个](https://guolai806.github.io/database-final/#learn/sub) | ANY | [P10](https://guolai806.github.io/database-final/#practice/P10) |
| 3.61 | SQL（2）第 87 页 | [超过所有](https://guolai806.github.io/database-final/#learn/sub) | ALL | [P10](https://guolai806.github.io/database-final/#practice/P10) |
| 3.62 | SQL（2）第 94 页 | [存在匹配](https://guolai806.github.io/database-final/#learn/exists) | EXISTS | [Q22](https://guolai806.github.io/database-final/#practice/Q22) |
| 3.63 | SQL（2）第 95 页 | [没选某课](https://guolai806.github.io/database-final/#learn/exists) | 条件放进子查询 | [Q22](https://guolai806.github.io/database-final/#practice/Q22) |
| 3.64 | SQL（2）第 98 页 | [全部课程](https://guolai806.github.io/database-final/#learn/exists) | 找不到缺课 | [Q23](https://guolai806.github.io/database-final/#practice/Q23) |
| 3.65 | SQL（2）第 100 页 | [覆盖指定选课](https://guolai806.github.io/database-final/#learn/exists) | 参照集换人 | [Q24](https://guolai806.github.io/database-final/#practice/Q24) |
| 3.66 | SQL（2）第 105 页 | [多条件求并](https://guolai806.github.io/database-final/#learn/set) | UNION | [F16](https://guolai806.github.io/database-final/#practice/F16) |
| 3.67 | SQL（2）第 106 页 | [两门课取并集](https://guolai806.github.io/database-final/#learn/set) | 两边都限定学期 | [F16](https://guolai806.github.io/database-final/#practice/F16) |
| 3.68 | SQL（2）第 107 页 | [两集合求交](https://guolai806.github.io/database-final/#learn/set) | INTERSECT | [Q25](https://guolai806.github.io/database-final/#practice/Q25) |
| 3.69 | SQL（2）第 109 页 | [同时选两门](https://guolai806.github.io/database-final/#learn/set) | 按人求交 | [Q25](https://guolai806.github.io/database-final/#practice/Q25) |
| 3.70 | SQL（2）第 111 页 | [两集合求差](https://guolai806.github.io/database-final/#learn/set) | EXCEPT 有方向 | [Q26](https://guolai806.github.io/database-final/#practice/Q26) |
| 3.71 | SQL（3）第 8 页 | [指定列插入](https://guolai806.github.io/database-final/#learn/dml) | 列值对应 | [U01](https://guolai806.github.io/database-final/#practice/U01) |
| 3.72 | SQL（3）第 9 页 | [按表定义插入](https://guolai806.github.io/database-final/#learn/dml) | 保持字段顺序 | [U01](https://guolai806.github.io/database-final/#practice/U01) |
| 3.73 | SQL（3）第 10 页 | [选课记录插入](https://guolai806.github.io/database-final/#learn/dml) | 先查引用是否存在 | [U01](https://guolai806.github.io/database-final/#practice/U01) |
| 3.74 | SQL（3）第 13 页 | [批量插入](https://guolai806.github.io/database-final/#learn/dml) | INSERT 后接查询 | [P08](https://guolai806.github.io/database-final/#practice/P08) |
| 3.75 | SQL（3）第 18 页 | [定位单行更新](https://guolai806.github.io/database-final/#learn/dml) | WHERE 学号 | [U02](https://guolai806.github.io/database-final/#practice/U02) |
| 3.76 | SQL（3）第 20 页 | [数值增减](https://guolai806.github.io/database-final/#learn/dml) | 用原字段运算 | [U03](https://guolai806.github.io/database-final/#practice/U03) |
| 3.77 | SQL（3）第 22 页 | [按其他表更新](https://guolai806.github.io/database-final/#learn/dml) | 子查询筛学号 | [U02](https://guolai806.github.io/database-final/#practice/U02) |
| 3.78 | SQL（3）第 27 页 | [删除单行](https://guolai806.github.io/database-final/#learn/dml) | 检查外码引用 | [U04](https://guolai806.github.io/database-final/#practice/U04) |
| 3.79 | SQL（3）第 29 页 | [清空数据](https://guolai806.github.io/database-final/#learn/dml) | DELETE 不删表 | [M12](https://guolai806.github.io/database-final/#practice/M12) |
| 3.80 | SQL（3）第 31 页 | [跨表筛选删除](https://guolai806.github.io/database-final/#learn/dml) | IN 子查询 | [U05](https://guolai806.github.io/database-final/#practice/U05) |
| 3.81 | SQL（3）第 35 页 | [插入空值](https://guolai806.github.io/database-final/#learn/nulls) | 不加引号 | [F12](https://guolai806.github.io/database-final/#practice/F12) |
| 3.82 | SQL（3）第 36 页 | [更新为空](https://guolai806.github.io/database-final/#learn/nulls) | SET 列=NULL | [U02](https://guolai806.github.io/database-final/#practice/U02) |
| 3.83 | SQL（3）第 38 页 | [多个缺失字段](https://guolai806.github.io/database-final/#learn/nulls) | 多个 IS NULL | [F12](https://guolai806.github.io/database-final/#practice/F12) |
| 3.84 | SQL（3）第 44 页 | [不及格与空分](https://guolai806.github.io/database-final/#learn/nulls) | 普通比较不含 NULL | [Q06](https://guolai806.github.io/database-final/#practice/Q06) |
| 3.85 | SQL（3）第 45 页 | [不及格或缺考](https://guolai806.github.io/database-final/#learn/nulls) | OR 加括号 | [Q06](https://guolai806.github.io/database-final/#practice/Q06) |
| 3.86 | SQL（3）第 53 页 | [创建选择视图](https://guolai806.github.io/database-final/#learn/view) | 指定专业 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.87 | SQL（3）第 54 页 | [更新检查](https://guolai806.github.io/database-final/#learn/view) | WITH CHECK OPTION | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.88 | SQL（3）第 56 页 | [多表视图](https://guolai806.github.io/database-final/#learn/view) | 连接后再投影 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.89 | SQL（3）第 57 页 | [视图上再建视图](https://guolai806.github.io/database-final/#learn/view) | 先确认可见列 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.90 | SQL（3）第 58 页 | [计算列的视图](https://guolai806.github.io/database-final/#learn/view) | 给表达式起名 | [P05](https://guolai806.github.io/database-final/#practice/P05) |
| 3.91 | SQL（3）第 59 页 | [聚合视图](https://guolai806.github.io/database-final/#learn/view) | 明确输出列名 | [P05](https://guolai806.github.io/database-final/#practice/P05) |
| 3.92 | SQL（3）第 60 页 | [子集视图](https://guolai806.github.io/database-final/#learn/view) | 按性别筛选 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.93 | SQL（3）第 63 页 | [删除视图](https://guolai806.github.io/database-final/#learn/view) | DROP VIEW | [P05](https://guolai806.github.io/database-final/#practice/P05) |
| 3.94 | SQL（3）第 66 页 | [查询已有视图](https://guolai806.github.io/database-final/#learn/view) | 底表变化也会反映 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.95 | SQL（3）第 69 页 | [视图与表关联](https://guolai806.github.io/database-final/#learn/view) | 找共同字段 | [Q15](https://guolai806.github.io/database-final/#practice/Q15) |
| 3.96 | SQL（3）第 70 页 | [查询平均值视图](https://guolai806.github.io/database-final/#learn/view) | 按计算列筛选 | [P05](https://guolai806.github.io/database-final/#practice/P05) |
| 3.97 | SQL（3）第 76 页 | [通过视图修改](https://guolai806.github.io/database-final/#learn/view) | 注意可更新条件 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.98 | SQL（3）第 77 页 | [通过视图新增](https://guolai806.github.io/database-final/#learn/view) | 检查视图条件 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
| 3.99 | SQL（3）第 78 页 | [通过视图删除](https://guolai806.github.io/database-final/#learn/view) | 区分删行与删视图 | [P04](https://guolai806.github.io/database-final/#practice/P04) |
