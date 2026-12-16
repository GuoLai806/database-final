/* 本站使用的教学数据均为自编样例。每次运行新建内存数据库。 */
(function(g){
'use strict';
const defs={
Student:`CREATE TABLE Student (
    Sno        CHAR(8) NOT NULL PRIMARY KEY,
    Sname      VARCHAR(20) UNIQUE,
    Ssex       CHAR(6),
    Sbirthdate DATE,
    Smajor     VARCHAR(40)
);`,
Course:`CREATE TABLE Course (
    Cno     CHAR(5) NOT NULL PRIMARY KEY,
    Cname   VARCHAR(40) NOT NULL,
    Ccredit SMALLINT,
    Cpno    CHAR(5),
    FOREIGN KEY (Cpno) REFERENCES Course(Cno)
);`,
SC:`CREATE TABLE SC (
    Sno           CHAR(8) NOT NULL,
    Cno           CHAR(5) NOT NULL,
    Grade         SMALLINT CHECK (Grade BETWEEN 0 AND 100),
    Semester      CHAR(5),
    Teachingclass CHAR(8),
    PRIMARY KEY (Sno, Cno),
    FOREIGN KEY (Sno) REFERENCES Student(Sno),
    FOREIGN KEY (Cno) REFERENCES Course(Cno)
);`};
const meta={
 Student:['学生',['Sno','Sname','Ssex','Sbirthdate','Smajor'],['学号 · 主码','姓名 · 唯一','性别','出生日期','主修专业']],
 Course:['课程',['Cno','Cname','Ccredit','Cpno'],['课程号 · 主码','课名 · 非空','学分','先修课号 · 外码']],
 SC:['选课',['Sno','Cno','Grade','Semester','Teachingclass'],['学号 · 外码','课程号 · 外码','成绩 · 可空','学期','教学班']]
};
const cs='计算机科学与技术',sec='信息安全';
function dataset(version=0){
 let st=[
 ['林溪','女','2001-06-12',cs],['刘晨','男','2000-03-05',cs],['陈雨','女','2002-01-20',sec],['周宁','男','1999-11-02','数学'],
 ['李晴','女','2001-12-08',sec],['王宇','男','2000-10-22',null],['李舟','男','2003-03-17',cs],['赵可','女','2002-05-03','数学']];
 let co=[['81001','程序设计基础',4,null],['81002','数据结构',4,'81001'],['81003','数据库系统概论',4,'81002'],['81004','信息系统概论',3,'81003'],['81006','离散数学',2,null]];
 let rows=[[1,1,95],[1,2,85],[1,3,null],[2,1,80],[2,2,80],[2,3,80],[2,4,70],[2,6,90],[3,1,95],[3,3,99],[4,2,56],[4,3,60],[5,3,55],[5,4,null],[7,2,90],[7,3,90],[8,1,100]];
 if(version===1){
  st[1][3]=sec;st[7][3]=cs;
  co.push(['81009','DB_Design',1,'81001']);
  rows=[[1,3,60],[2,2,50],[3,1,70],[3,2,91],[3,3,100],[3,4,null],[3,6,99],[3,9,91],[4,1,null],[5,2,50],[5,3,40],[6,3,59],[7,1,80],[7,3,80],[7,4,80]];
 }else if(version===2){
  co.push(['81008','DBXDesign',3,'81002']);st[2][3]=null;
  rows=[[1,2,null],[1,3,null],[3,3,92],[3,4,89],[4,2,60],[5,3,88],[6,3,92],[7,1,79],[7,2,58],[7,4,90],[8,3,0]];
 }else if(version===3){co=[];rows=[]}
 return {Student:st.map((r,i)=>[String(20180001+i),...r]),Course:co,SC:rows.map(([a,b,c])=>[String(20180000+a),String(81000+b),c,b===1?'20192':b===2?'20201':'20202','J'+String(b).padStart(7,'0')])};
}
const lit=v=>v==null?'NULL':typeof v==='number'?String(v):"'"+v.replaceAll("'","''")+"'";
function seed(mode='full',ver=0){
 const data=dataset(ver);let sql='PRAGMA foreign_keys = ON;\n';
 if(mode==='empty')return sql;
 for(const name of Object.keys(defs)){
   if(mode==='parents'&&name==='SC')continue;
   sql+=defs[name]+'\n';
   if(mode!=='schema'&&data[name].length)sql+='INSERT INTO '+name+' VALUES\n'+data[name].map(r=>'('+r.map(lit).join(', ')+')').join(',\n')+';\n';
 }
 return sql
}
g.Campus={defs,meta,dataset,seed};
})(globalThis);
