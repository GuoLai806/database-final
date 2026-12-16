(function(g){
'use strict';
function evaluate(sqlite,request){
 const {sql,mode='full',test}=request;
 const run=(code,base='full',set=0,kind='lab')=>{
  const db=new sqlite.Database();let entries=[];
  try{
   db.run(Campus.seed(base,set));
   if(kind==='select')db.run('PRAGMA query_only=ON');
   const it=db.iterateStatements(code);
   let verb='';
   for(const s of it){
    const text=s.getSQL().replace(/^(?:\s+|;|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/,'').trim();
    verb=(text.match(/^[A-Za-z]+/)||[''])[0].toUpperCase();
    if(kind!=='lab'&&entries.length)throw Error('判题时每题只交一条完整语句。多步语句可以放到 SQL 实验室。');
    if(kind==='select'&&!['SELECT','WITH'].includes(verb))throw Error('这道题需要提交一条 SELECT 查询。');
    if(kind==='dml'&&!['UPDATE','DELETE','INSERT','WITH'].includes(verb))throw Error('请提交一条数据更新语句。');
    if(kind==='ddl'&&verb!=='CREATE')throw Error('这道建表题只需要写一条 CREATE TABLE。');
    if(entries.length>=40)throw Error('一次只演示前 40 条语句，请分段运行。');
    const cols=s.getColumnNames();
    if(cols.length>60)throw Error('结果列过多，请缩小选择范围。');
    let rows=[],more=false,size=0;
    while(s.step()){
      if(rows.length>=150){if(kind!=='lab')throw Error('结果超过 150 行，请检查连接条件或筛选条件。');more=true;break}
      const row=s.get().map(v=>v instanceof Uint8Array?'[二进制数据]':v);
      size+=JSON.stringify(row).length;
      if(size>160000)throw Error('结果太大，请限制要显示的行或列。');
      rows.push(row)
    }
    entries.push({cols,rows,more,verb,change:['UPDATE','DELETE','INSERT','REPLACE'].includes(verb)?db.getRowsModified():null});
   }
   if(!entries.length)throw Error('请先写一条 SQL 语句。');
   const tables=db.exec("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name")[0]?.values||[];
   const snap=kind==='dml'?['Student','Course','SC'].map(n=>db.exec('SELECT * FROM '+n+' ORDER BY 1,2')[0]?.values||[]):null;
   const cols=db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")[0]?.values.map(a=>a[0])||[];
   if(kind==='ddl')return ddlChecks(db,test.target,cols);
   return {entries,tables,snap};
  }finally{db.close()}
 };
 function ddlChecks(db,name,tables){
    let notes=[],pass=true;
    const check=(ok,t)=>{if(!ok)pass=false;notes.push([Boolean(ok),t])};
    if(!tables.some(x=>x.toLowerCase()===name.toLowerCase()))return {ok:false,notes:[[false,'表名应为 '+name]]};
    const meta=Campus.meta[name],lc=s=>String(s).toLowerCase();
    const cols=db.exec('PRAGMA table_info('+name+')')[0].values;
    const fields=cols.map(c=>lc(c[1])).sort();
    const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    check(eq(fields, meta[1].map(lc).sort()),'列名完整且没有多余列');
    const parts=cols.filter(c=>c[5]>0).map(c=>lc(c[1])).sort();
    check(eq(parts,name==='SC'?['cno','sno']:name==='Student'?['sno']:['cno']),'主码列组合正确');
    const fks=(db.exec('PRAGMA foreign_key_list('+name+')')[0]?.values||[]).map(c=>lc(c[3])+':'+lc(c[2])+'.'+(c[4]?lc(c[4]):lc(c[2])==='student'?'sno':'cno')).sort();
    const expect=name==='SC'?['cno:course.cno','sno:student.sno']:name==='Course'?['cpno:course.cno']:[];
    check(eq(fks,expect),'外码引用与题意一致');
    if(!notes[0][0])return {ok:false,notes};
    function attempt(s){let yes=true;db.run('SAVEPOINT sample');try{db.run(s)}catch{yes=false}finally{db.run('ROLLBACK TO sample; RELEASE sample;')}return yes}
    if(name==='SC'){
      const ins=v=>"INSERT INTO SC(Sno,Cno,Grade) VALUES('20180001','81003',"+v+");";
      check(attempt(ins(0))&&attempt(ins(100))&&attempt(ins('NULL')),'允许 0、100 和暂缺的成绩');
      check(!attempt(ins(-1))&&!attempt(ins(101)),'拒绝小于 0 或大于 100 的成绩');
      check(attempt(ins(82)+"INSERT INTO SC(Sno,Cno,Grade) VALUES('20180001','81002',82),('20180002','81003',72);")&&!attempt(ins(82)+ins(85)),'允许一人多课和一课多人，拒绝重复选课');
      check(!attempt("INSERT INTO SC(Sno,Cno,Grade) VALUES('99999999','81001',69);")&&!attempt("INSERT INTO SC(Sno,Cno,Grade) VALUES('20180001','55555',69);"),'拒绝没有对应学生或课程的记录');
    }else if(name==='Student'){
      const val=(n,s)=>"INSERT INTO Student(Sno,Sname) VALUES ('"+n+"','"+s+"');";
      check(attempt(val('20180011','示例甲')+val('20180012','示例乙')),'可以插入不同学号和姓名的两行');
      check(!attempt(val('20180011','示例甲')+val('20180012','示例甲')),'姓名满足题设的唯一约束');
    }else{
      check(attempt("INSERT INTO Course(Cno,Cname) VALUES('81001','基础');INSERT INTO Course(Cno,Cname,Cpno) VALUES('81002','进阶','81001');"),'能先建基础课，再引用已有先修课');
      check(!attempt("INSERT INTO Course(Cno,Cname) VALUES('81001',NULL);"),'课程名不能为空');
    }
    const spec={Student:['CHAR(8)','VARCHAR(20)','CHAR(6)','DATE','VARCHAR(40)'],Course:['CHAR(5)','VARCHAR(40)','SMALLINT','CHAR(5)'],SC:['CHAR(8)','CHAR(5)','SMALLINT','CHAR(5)','CHAR(8)']}[name];
    const types=meta[1].flatMap((col,i)=>{
      let declared=cols.find(c=>lc(c[1])===lc(col))[2].toUpperCase().replace(/\s+/g,'');
      if(declared.startsWith('CHARACTERVARYING'))declared=declared.replace(/^CHARACTERVARYING/,'VARCHAR');
      else declared=declared.replace(/^CHARACTER\(/,'CHAR(');
      return declared===spec[i]?[]:[col+' 要求 '+spec[i]+'，你写的是 '+(declared||'未声明类型')]
    });
    if(types.length)notes.push([false,'另查题干要求的声明类型。'+types.join('。')]);
    return {ok:pass&&!types.length,notes}
 }
 if(!test)return run(sql,mode);
 if(test.kind==='ddl')return run(sql,test.target==='SC'?'parents':'empty',0,'ddl');
 const norm=x=>JSON.stringify(x.map(t=>typeof t==='number'?Math.round(t*1e7)/1e7:t));
 let notes=[],ok=true,first,firstFail;
 const names=['课内样例','新增课程及重排成绩','空成绩和无人选的课程','课程表与选课表为空'];
 function compare(own,ref,ordered){
  if(ordered){
    const idx=Array.from({length:Math.max(own.length,ref.length)},(_,i)=>i).find(i=>norm(own[i]||[])!==norm(ref[i]||[]));
    return idx===undefined?null:{label:'排序后第 '+(idx+1)+' 行',own:own[idx],ref:ref[idx]};
  }
  function firstExtra(a,b){
    const freq=new Map();
    for(const r of b){const t=norm(r);freq.set(t,(freq.get(t)||0)+1)}
    for(const r of a){const t=norm(r);if(!freq.get(t))return r;freq.set(t,freq.get(t)-1)}
  }
  return {label:'按整行核对，保留重复次数',own:firstExtra(own,ref),ref:firstExtra(ref,own)}
 }
 for(let i=0;i<4;i++){
   const type=test.kind;
   const ref=run(test.solution,'full',i,type);
   let mine;
   try{mine=run(sql,'full',i,type)}catch(e){return {ok:false,entries:first?.entries,notes:notes.concat([[false,'样本 '+(i+1)+'　'+e.message]])}}
   if(!i)first=mine;
   let result=false,reason='';
   if(type==='dml'){
    result=JSON.stringify(mine.snap)===JSON.stringify(ref.snap);
    if(!result)reason='更新后的表与要求不同，检查目标范围、列和值';
   }else{
    const a=mine.entries[0],b=ref.entries[0];
    if(a.cols.length!==b.cols.length)reason='应输出 '+b.cols.length+' 列，实际 '+a.cols.length+' 列';
    else if(a.rows.length!==b.rows.length)reason='应输出 '+b.rows.length+' 行，实际 '+a.rows.length+' 行';
    else{
     let aa=a.rows.map(norm),bb=b.rows.map(norm);
     if(!test.ordered){aa.sort();bb.sort()}
     result=JSON.stringify(aa)===JSON.stringify(bb);
     if(!result)reason=test.ordered?'检查列的顺序、数值以及并列时的排序':'检查列的顺序、数值、重复项和 NULL';
    }
   }
   if(!result){
    ok=false;
    if(!firstFail){
      if(type==='select' && mine.entries[0].cols.length===ref.entries[0].cols.length){
        const diff=compare(mine.entries[0].rows,ref.entries[0].rows,test.ordered);
        if(diff)firstFail={...diff,name:names[i],cols:ref.entries[0].cols}
      }else if(type==='dml'){
        const j=mine.snap.findIndex((r,n)=>JSON.stringify(r)!==JSON.stringify(ref.snap[n]));
        const name=['Student','Course','SC'][j];
        firstFail={...compare(mine.snap[j],ref.snap[j],false),name:names[i]+' · '+name,cols:Campus.meta[name][1]}
      }
    }
   }
   notes.push([result,names[i]+'　'+(result?'通过':reason)]);
 }
 return {ok,notes,entries:first?.entries,firstFail}
}
g.runCampus=evaluate
})(globalThis);
