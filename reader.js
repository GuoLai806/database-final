(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], byId=x=>document.getElementById(x);
const H=(s='')=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const rich=s=>H(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replaceAll('\n','<br>');
const {lessons:L,questions:Q,topics,examples:EX,papers,groups}=COURSE,ls=Object.fromEntries(L.map(x=>[x.id,x])),qs=Object.fromEntries(Q.map(x=>[x.id,x]));
const {demo,table,schemaView}=Diagrams;
const get=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('db6:'+k))??fallback}catch{return fallback}};
let mem=get('progress',{seen:{},records:{},star:{},notes:{}}),settings=get('theme',{dark:false,zoom:1}),exam=get('exams',{}),lab=get('sql',{text:'SELECT Sno, Sname, Smajor\nFROM Student\nORDER BY Sno;',mode:'full'}),keep=true;
function put(k,val){try{localStorage.setItem('db6:'+k,JSON.stringify(val))}catch{if(keep){keep=false;toast('浏览器限制了存储，本次记录暂留在当前页面。')}}}
const save=()=>put('progress',mem),saveExam=()=>put('exams',exam);
const mod=byId('modal'), mb=byId('modalBody'), root=byId('root');
let view='learn',slug='start',cur=L[0],activeId='',visibleQ=[],currentHash='',clock=null,cycle=0,toastid,jobid=0,engine,timerSql,running=false;
const listRead=()=>L.filter(a=>mem.seen[a.id]).length,solved=()=>Q.filter(x=>mem.records[x.id]?.correct).length,wrong=()=>Q.filter(x=>mem.records[x.id]?.correct===false);
const num=n=>String(n).padStart(2,'0');
const btn=(act,text,cl='outline',v='',extra='')=>'<button type="button" class="'+cl+'" data-act="'+act+'" data-v="'+H(v)+'" '+extra+'>'+text+'</button>';
const sign=(name,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75" fill="none">'+({
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',search:'<circle cx="10.2" cy="10.2" r="6.9"/><path d="m15.5 15.5 5.5 5.5"/>',moon:'<path d="M20.7 13A9 9 0 0 1 11 3.3 9 9 0 1 0 20.7 13Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 book:'<path d="M3 4q4-2 9 1 5-3 9-1v15q-4-2-9 1-5-3-9-1ZM12 5v15"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/>',play:'<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',check:'<path d="m4 12 5 5L20 6"/>',star:'<path d="m12 2 3 6.4 7 .9-5.2 5 1.3 7L12 18l-6.1 3.3 1.3-7-5.2-5 7-.9Z"/>',stack:'<ellipse cx="12" cy="5" rx="9" ry="3.5"/><path d="M3 5v14c0 4.5 18 4.5 18 0V5M3 12c0 5 18 5 18 0"/>',print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 13V9m0 4 3 2M9 2h6m-3 0v3"/>',edit:'<path d="M5 15 16 4l4 4L9 19l-5 1zM13 7l4 4"/>'
})[name]+'</svg>';
const route=(v,s='')=>'#'+v+(s?'/'+s:''),lessonLink=(k,label)=>'<a href="#learn/'+k+'">'+H(label||ls[k].title)+'</a>';
const sections=[['learn','读教材'],['practice','专项刷题'],['lab','SQL 实验室'],['exam','模拟考试'],['cheat','考前速记']];
function theme(){document.documentElement.dataset.mode=settings.dark?'dark':'light';document.documentElement.style.setProperty('--zoom',[.96,1,1.14][settings.zoom]);put('theme',settings)}
function nav(){
 const active=view==='wrong'?'practice':view==='examples'?'learn':view;
 const menu=btn('menu',sign('menu',18)+'<span>目录</span>','bookmenu','','aria-label="打开学习目录"');
 const links=sections.map(([a,b])=>'<a href="'+(a==='learn'?route(a,mem.last||'start'):route(a))+'" '+(active===a?'aria-current="page"':'')+'>'+b+'</a>').join('');
 const controls=btn('search',sign('search'),'tool','','aria-label="搜索教材、题目或例号" title="搜索"')+
    btn('tables',sign('stack'),'tool data','','aria-label="查看三张基准表" title="查阅三张表"')+
    btn('size','Aa','tool font','','aria-label="切换字号" title="切换字号"')+
    btn('night',sign(settings.dark?'sun':'moon'),'tool','','aria-label="切换夜间模式" title="日间与夜间" aria-pressed="'+settings.dark+'"');
 byId('bar').innerHTML='<div class="topline">'+menu+'<a class="booktitle" href="#learn/start">图解数据库</a><nav class="tabs" aria-label="学习模式">'+links+'</nav><div class="tools">'+controls+'</div></div><div class="readingbar"><i></i></div>'
}
function meter(n,total){return '<div class="gauge"><i style="width:'+n/total*100+'%"></i></div>'}
function directory(){
 return '<div class="tochead"><b>教材目录</b><span>第 6 版</span></div><div class="progresscopy"><span>已读 <b>'+listRead()+'</b> / '+L.length+' 节</span><a href="#examples">课件例号</a></div>'+meter(listRead(),L.length)+'<nav class="catalog"><a class="first '+(view==='learn'&&cur.id==='start'?'here':'')+'" href="#learn/start">'+sign('edit',17)+'手写第一张表</a>'+
 topics.slice(1).map((ch,j)=>{
   const i=j+1,items=L.filter(x=>x.chapter===i),open=view==='learn'&&(cur.chapter===i||cur.id==='start'&&i===3);
   return '<details '+(open?'open':'')+' data-group="'+i+'"><summary><i>'+num(i)+'</i><b>'+H(ch)+'</b><span class="fold">›</span></summary><div>'+items.map(l=>'<a href="#learn/'+l.id+'" class="'+(l===cur&&view==='learn'?'here':'')+'">'+(mem.seen[l.id]?sign('check',14):'<small>'+l.num+'</small>')+'<span>'+H(l.title)+'</span></a>').join('')+'</div></details>'
 }).join('')+'</nav><div class="tocbottom"><a href="#wrong">错题与收藏　'+wrong().length+'</a>'+btn('about','资料与方言说明','textbtn')+'</div>'
}
function showModal(title,html,type=''){
 mod.className=type;byId('modalTitle').textContent=title;mb.innerHTML=html;
 if(!mod.open)mod.showModal();document.body.classList.add('locked');mb.scrollTop=0
}
function toast(msg){let t=byId('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastid);toastid=setTimeout(()=>t.classList.remove('show'),2300)}
function codeFormat(sql){
 const rx=/(--[^\n]*|'(?:[^']|'')*'|\b(?:ADD|ALTER|AND|ANY|AS|ASC|ASSERTION|AUTHORIZATION|AVG|AFTER|ALL|BEGIN|BETWEEN|BY|CASCADE|CHAR|CHECK|CLOSE|COALESCE|COLUMN|COMMIT|CONSTRAINT|COUNT|CREATE|CURRENT_DATE|CURSOR|DATE|DECIMAL|DECLARE|DEFAULT|DELETE|DESC|DISTINCT|DROP|ELSE|END|ESCAPE|EXCEPT|EXISTS|EXTRACT|FALSE|FETCH|FOR|FOREIGN|FROM|GRANT|GROUP|HAVING|IN|INDEX|INNER|INSERT|INT|INTEGER|INTERSECT|INTO|IS|JOIN|KEY|LEFT|LIKE|LIMIT|MAX|MIN|NOT|NULL|OF|OFFSET|ON|OPEN|OPTION|OR|ORDER|OUTER|PRIMARY|REFERENCES|RESTRICT|REVOKE|ROLLBACK|SCHEMA|SELECT|SET|SMALLINT|SUM|TABLE|TEXT|THEN|TO|TRIGGER|TRUE|TYPE|UNION|UNIQUE|UPDATE|USER|VALUES|VARCHAR|VIEW|WHEN|WHERE|WITH|YEAR)\b|\b\d+\b)/gi;
 return sql.split(rx).map((t,i)=>i%2===0?H(t):'<span class="'+(t.startsWith("'")?'str':t.startsWith('--')?'comment':/^\d/.test(t)?'num':'kw')+'">'+H(t)+'</span>').join('')
}
function codeBox(s,opts={}){
 const {lang='sql',title='',action='',value=''}=opts;
 const typ={math:'推导',paper:'课件语法 · 纸笔练习',template:'记忆骨架'}[lang]||'SQL';
 return '<figure class="codecard"><div class="codetop"><b>'+typ+'</b>'+(action?btn(action,sign('play',15)+'带到实验室','codebutton',value):'')+btn('copy',sign('copy',15)+'复制','codebutton')+'</div>'+(title?'<div class="codelead">'+H(title)+'</div>':'')+'<pre tabindex="0"><code>'+(lang==='math'?H(s):codeFormat(s))+'</code></pre><div class="inline-output"></div></figure>'
}
function mathText(v){
 return H(v).replace(/([σπ])_\{([^{}]+)\}/g,'$1<sub>$2</sub>')
}
function sampleSQL(p){
 return p.setup?'-- 前面几步用过的表和数据\n'+p.setup+'\n\n-- 这一步，试着改下面的语句\n'+p.value:p.value
}
function printedResult(s,live=false){
 const cap='<span class="result-cap">'+(live?'刚刚运行 · ':'')+H(s.title)+'</span>';
 return s.cols.length?'<div class="outputTable">'+cap+table(s.cols,s.rows)+'</div>':'<p class="executed">'+cap+'</p>'
}
function bookCode(b,i){
 const {lang,label,value,snapshot}=b;
 const how=lang==='paper'?'按课件手写':lang==='template'?'片段':lang==='math'?'推导':'';
 const title='<figcaption>'+(how?'<span>'+how+'</span>':'')+H(label)+'</figcaption>';
 const tools=btn('copy','复制','codebutton',i)+(snapshot?btn('runSample','重新运行','codebutton',i)+btn('editSample','试一试 ↗','codebutton',i,'title="带上所需的表和数据，进入 SQL 实验室"'):'');
 const code='<pre tabindex="0"'+(lang==='math'?' class="mathline"':'')+'><code>'+(lang==='math'?mathText(value):codeFormat(value))+'</code></pre>';
 const out=snapshot?'<div class="inline-output" aria-live="polite">'+printedResult(snapshot)+'</div>':'';
 return '<figure class="codecard bookcode">'+title+'<div class="codepage">'+code+'<div class="bookactions">'+tools+'</div></div>'+out+'</figure>'
}
function bookDiagram(name){
 const figs={
   join:['按相同的学号匹配，不按位置匹配','<div class="join-pair"><div><b>学生名册</b>'+table(['学号','姓名'],Diagrams.joinSample.left)+'</div><div><b>选课单</b>'+table(['学号','课号'],Diagrams.joinSample.right)+'</div></div>'],
   levels:['三级模式与两级映像','<div class="levels-figure"><div><b>外模式</b><span>学生查自己的成绩，教师看全班</span></div><small>↕　外模式与模式的映像</small><div><b>模式</b><span>学生、课程、选课三张表的定义</span></div><small>↕　模式与内模式的映像</small><div><b>内模式</b><span>数据文件、页与索引的安排</span></div></div>'],
   er:['学生与课程的多对多联系，成绩属于选课',Diagrams.er(2)],
   school:['前两条一对多，最后一条多对多','<div class="relation-lines"><div>系</div><span>1 ── n</span><div>班级</div><div>班级</div><span>1 ── n</span><div>学生</div><div>学生</div><span>m ── n</span><div>课程</div></div>'],
   btree:['根节点指路，叶页从左往右串起来','<div class="treeRoot">20　│　50</div><svg class="branches" viewBox="0 0 330 32" preserveAspectRatio="none" aria-hidden="true"><path d="M165 0 L55 32 M165 0 V32 M165 0 L275 32" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div class="leaves"><div>5　10</div><span>→</span><div>20 30 40</div><span>→</span><div>50 52 60</div></div>'],
   serial:['A 上要求 T1 在前，B 上又要求 T2 在前','<svg viewBox="0 0 330 138" role="img" aria-label="T1 按 A 指向 T2，T2 按 B 指回 T1"><g stroke="currentColor" fill="none" stroke-width="1.4"><circle cx="56" cy="69" r="26"/><circle cx="274" cy="69" r="26"/><path d="M76 53 Q165 9 254 53 l-12 -14 M254 53 l-18 1 M254 85 Q165 129 76 85 l12 14 M76 85 l18 -1"/></g><g text-anchor="middle" fill="currentColor" font-size="18"><text x="56" y="75">T1</text><text x="274" y="75">T2</text><text x="165" y="21">A</text><text x="165" y="132">B</text></g></svg>']
 };
 const [caption,inner]=figs[name];
 return '<figure class="bookfig fig-'+name+'">'+inner+'<figcaption>'+H(caption)+'</figcaption></figure>'
}
function writing(b){
 const answer=b.sql?'<pre tabindex="0"><code>'+codeFormat(b.answer)+'</code></pre>':'<p>'+(b.answer.includes('_{')?mathText(b.answer):rich(b.answer))+'</p>';
 return '<section class="writing" id="quiz"><h2>在纸上写一遍</h2><p>'+rich(b.value)+'</p>'+
 '<details><summary>卡住了，看一点提示</summary><p>'+rich(b.hint)+'</p></details>'+
 '<details><summary>写好了，对照答案</summary>'+answer+'<p>'+rich(b.why)+'</p></details></section>'
}
function block(b,i){
 const {type,value}=b;
 if(type==='text')return '<p>'+rich(value)+'</p>';
 if(type==='quote')return '<blockquote>'+rich(value)+'</blockquote>';
 if(type==='section')return '<h2 id="s'+i+'"><a href="#learn/'+cur.id+'/s'+i+'">'+H(value)+'</a></h2>';
 if(type==='code')return bookCode(b,i);
 if(type==='write')return writing(b);
 if(type==='diagram')return bookDiagram(value);
 if(type==='table')return table(b.rows[0],b.rows.slice(1));
 if(type==='demo')return '<details class="explore"><summary>动手试试　'+H(b.label)+'</summary><figure class="demo demo-'+value+'" data-demo="'+value+'">'+demo(value)+'</figure></details>';
 if(type==='tip'||type==='trap'){
  const [title,body]=value.split('|');return '<aside class="callout '+type+'"><b>'+H(title)+'</b><p>'+rich(body)+'</p></aside>'
 }
 return ''
}
function outline(){
 const links=cur.parts.map((b,i)=>b.type==='section'?'<a href="#learn/'+cur.id+'/s'+i+'" data-s="s'+i+'">'+H(b.value)+'</a>':'').join('');
 return '<div class="outline-links"><b>这一节</b><nav class="inpage">'+links+'<a data-s="quiz" href="#learn/'+cur.id+'/quiz">在纸上写一遍</a></nav></div>'
}
function learn(){
 const n=L.indexOf(cur),done=mem.seen[cur.id];mem.last=cur.id;save();
 const heading=cur.chapter?cur.num+'　'+topics[cur.chapter]:'导读　手写第一张表';
 const body='<header class="chapterhead"><div class="chapterline"><span>'+H(heading)+'</span><span>'+(n+1)+' / '+L.length+'</span></div><h1>'+H(cur.title)+'</h1></header><div class="copybody">'+cur.parts.map(block).join('')+'</div>';
 const links=cur.practice.map(id=>{let q=qs[id];return '<a class="prlink" href="#practice/'+id+'"><small>'+groups[q.kind]+' · '+id+'</small><span>'+H(q.stem.split('\n')[0])+'</span><b>'+(mem.records[id]?.correct?'✓':'›')+'</b></a>'}).join('');
 const practice='<details class="endbox"><summary>再练几道同类题（'+cur.practice.length+'）</summary>'+links+'</details>';
 const extra=cur.parts.find(t=>t.type==='next')?.value.split('|');
 const next=L[n+1],prev=L[n-1];
 const quick=extra?'<p class="quicklesson">'+lessonLink(extra[0],(n===0?'想先练 SQL？　':'接着练　')+extra[1]+' →')+'</p>':'';
 const meta='<div class="bookcredits"><span>课件对应　'+H(cur.ref)+'</span>'+btn('read',done?'✓ 已读完，取消标记':'标记本节已读','textbtn',cur.id,'aria-pressed="'+!!done+'"')+'</div>';
 const foot='<footer class="bookfoot">'+practice+quick+meta+'<nav aria-label="前后节">'+(prev?lessonLink(prev.id,'← 上一节　'+prev.title):btn('menu','查看全书目录','textbtn'))+(next?lessonLink(next.id,'下一节　'+next.title+' →'):'<a href="#exam">去做模拟卷 →</a>')+'</nav></footer>';
 root.className='layout booklayout';root.innerHTML='<main class="article book">'+body+foot+'</main>';
}
function pageIntro(title,sub,tag='考场训练'){
 return '<div class="pagelead"><span class="tag">'+H(tag)+'</span><h1>'+H(title)+'</h1><p>'+H(sub)+'</p></div>'
}
function renderPlain(content,cl=''){root.className='plain '+cl;root.innerHTML='<main>'+content+'</main>'}
function tables(n='Student'){
 const [a,b]=Campus.meta[n];showModal('随查 · 选课数据库','<div class="modalpad"><div class="actions">'+['Student','Course','SC'].map(k=>btn('tables',Campus.meta[k][0]+' '+k,n===k?'primary':'outline',k)).join('')+'</div>'+schemaView()+'<h3>'+a+'表 · '+Campus.dataset()[n].length+' 行</h3>'+table(b,Campus.dataset()[n])+'<p class="fine">课件字段，自编练习数据。Semester 的末位表示学期。学号 20180006 的王宇没有选课。手机上可左右滑动宽表。</p><a class="inklink" href="campus.sql" download>下载练习库 SQL 文件</a></div>','wide')
}


function workerCall(payload){
 if(running)return Promise.reject(Error('上一条语句还在运行，稍等一会再试。'));
 running=true;
 return new Promise((resolve,reject)=>{
  const id=++jobid;
  const finish=(fn,x,kill=false)=>{if(!running||id!==jobid)return;clearTimeout(timerSql);if(kill){engine?.terminate();engine=null}running=false;fn(x)};
  try{
   if(!engine)engine=new Worker('worker.js');
   engine.onmessage=e=>{if(e.data.id!==id)return;if(e.data.error)finish(reject,Error(e.data.error));else finish(resolve,e.data.result)};
   engine.onerror=e=>finish(reject,Error('SQL 引擎载入失败。请联网刷新后重试，仍可使用纸笔练习。'),true);
   timerSql=setTimeout(()=>finish(reject,Error('这次执行超过 12 秒，已停止。请检查连接条件或递归终止条件，再重新运行。'),true),12000);
   engine.postMessage({...payload,id})
  }catch(e){finish(reject,e,true)}
 })
}
function resultHtml(result){
 let html='';
 if(result.notes)html+='<div class="feedback '+(result.ok?'pass':'fail')+'"><b>'+(result.ok?'当前样例检查通过':'还差一点，看看哪项没对上')+'</b><ul>'+result.notes.map(([ok,t])=>'<li>'+(ok?'✓ ':'× ')+H(t)+'</li>').join('')+'</ul><p>样本只能检查部分情况。请按得分点再核对题目限定的写法、类型和标点。</p></div>';
 if(result.firstFail){
   let x=result.firstFail;const got=x.own?[['本次',...x.own]]:[],expect=x.ref?[['应有',...x.ref]]:[];
   html+='<div class="diffbox"><b>'+H(x.name)+' · 差异示例</b><p class="fine">'+H(x.label)+'。展示一处差异，缺失行和多余行可能属于不同记录。</p>'+table(['对照',...x.cols],[...got,...expect])+'</div>'
 }
 for(const v of result.entries||[]){
  if(v.cols.length)html+='<div class="outputTable"><b>'+H(v.verb)+'　·　'+(v.more?'只展示前 150 行':v.rows.length+' 行')+'</b>'+table(v.cols,v.rows)+(v.rows.length?'':'<p class="fine">结果集为空。</p>')+'</div>';
  else html+='<p class="executed">'+H(v.verb)+' 执行完成'+(v.change!=null?'　·　影响 '+v.change+' 行':'')+'</p>'
 }
 if(result.tables)html+='<p class="fine">本次运行结束时的表或视图　'+(result.tables.map(x=>H(x[0])).join('、')||'无')+'</p>';
 return html
}
function sqlError(e){
 const m=String(e.message||e), tip=[[/UNIQUE constraint/i,'有重复值。对照主码、联合主码和唯一约束。'],[/FOREIGN KEY constraint/i,'外码找不到对应记录，或还有子表记录在引用它。'],[/CHECK constraint/i,'某行不满足 CHECK，核对范围和边界。'],[/no such column/i,'核对列名。字符串用英文单引号，别把名字写成了列。'],[/ambiguous column/i,'两个表都有这一列，加表别名限定来源。'],[/no such table/i,'确认拼写和起始库。多步操作要在同一次运行里写全。'],[/already exists/i,'表已存在。建表练习请先切换到空库，或只保留两张父表。'],[/NOT NULL/i,'必填列缺少值。'],[/misuse of aggregate/i,'分组条件里的聚合结果通常放在 HAVING。'],[/incomplete input/i,'检查左右括号、引号和结尾。'],[/syntax error|unrecognized token/i,'看看逗号、英文引号、关键字顺序和方言。课堂专用语法不一定适用于 SQLite。']].find(x=>x[0].test(m));
 return '<div class="feedback fail"><b>本次没有得到完整结果</b><p>'+H(m)+'</p>'+(tip?'<p>'+tip[1]+'</p>':'')+'</div>'
}
async function runSQL(node,payload,after){
 if(!payload.sql.trim()){node.innerHTML='<p class="fine">先写一条 SQL 语句再运行。</p>';return}
 node.innerHTML='<div class="working">正在准备一份独立的练习数据库…</div>';
 try{
  let res=await workerCall(payload);node.innerHTML=resultHtml(res);if(after)after(res)
 }catch(e){node.innerHTML=sqlError(e)}
}
const options=[['full','三表和示例数据'],['empty','空库 · 从头建表'],['parents','仅学生和课程 · 建 SC'],['schema','三张空表 · 练插入']];
const sel=(id,opts,current,label)=>'<select id="'+id+'" aria-label="'+label+'">'+opts.map(([k,v])=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+H(v)+'</option>').join('')+'</select>';
const labSamples=[['查看全部学生','SELECT * FROM Student;'],['建学生表',qs.D01.answer,'empty'],['建选课表',qs.D03.answer,'parents'],['每门课的选课人数',qs.Q09.answer],['平均分至少 90 分',qs.Q10.answer],['按均分取第 3～5 行',qs.Q14.answer],['三张表一起查',qs.Q16.answer],['没选课也要显示',qs.Q17.answer],['高于自己的均分',qs.Q21.answer],['选齐全部课程',qs.Q23.answer],['插入并核对',qs.U01.answer+'\nSELECT * FROM Student;'],['更新并核对',qs.U03.answer+'\nSELECT * FROM SC WHERE Cno=\'81002\';'],['试试主码重复',"INSERT INTO SC(Sno,Cno,Grade)\nVALUES ('20180001','81001',70);"]];
function editor(id,v,rows=6,hint='请在这里写 SQL…'){return '<textarea spellcheck="false" autocapitalize="off" autocomplete="off" id="'+id+'" class="editor" rows="'+rows+'" aria-label="'+H(hint)+'" placeholder="'+H(hint)+'">'+H(v)+'</textarea>'}
function renderLab(){
 renderPlain(pageIntro('SQL 实验室','选一份起始数据，写完再运行。每次都从所选初态开始，想连续建表、插入和查询，请把语句一起写在框里。','浏览器本地 · SQLite')+
 '<div class="lab-grid"><div class="panel playpanel"><div class="actions fieldrow"><label for="labmode">起始库</label>'+sel('labmode',options,lab.mode,'实验室起始数据库')+btn('tables','查三张表','textbtn')+'</div>'+editor('labsql',lab.text,10)+
 '<div class="actions">'+btn('runLab',sign('play',16)+'运行 SQL','primary')+btn('resetLab','恢复示例')+btn('clearLab','清空编辑框','textbtn')+'</div><p class="fine">可用 Ctrl / ⌘ + Enter 运行。成绩列允许 NULL，练习库已启用外码检查。支持多句，以英文分号分隔。</p><div id="lab-result" class="results" aria-live="polite"><div class="empty">运行结果会出现在这里</div></div></div><aside class="panel examplesbox"><h3>试一道例题</h3><p class="fine">点选会将示例填入编辑框。</p>'+labSamples.map(([label],i)=>btn('insertSample',label,'listbtn',i)).join('')+'</aside></div><aside class="callout tip"><b>卷面以老师指定的 SQL 方言为准</b><p>这里可以实际执行增删改查、建表、视图等。SQLite 对字符长度、主码空值、分组列等有自己的规则。GRANT、存储过程、ANY / ALL、带 CHECK OPTION 的视图等请到教材按纸笔题练习。示例在本机内存中运行，提交 SQL 不会发到服务器。</p>'+btn('about','查看资料与方言对照','textbtn')+'</aside>','labpage')
}
function loadLab(text,mode='full'){
 lab={text,mode};put('sql',lab);
 if(view==='lab'){byId('labsql').value=text;byId('labmode').value=mode;byId('lab-result').innerHTML='';byId('labsql').focus({preventScroll:true});byId('labsql').scrollIntoView({block:'center'})}else location.hash='lab'
}
function mark(id,correct,fromExam=false){
 const past=mem.records[id]||{attempts:0,errors:0};
 mem.records[id]={correct,attempts:past.attempts+1,errors:past.errors+(correct?0:1),time:Date.now(),fromExam};
 save();
}
function qhead(q){return '<div class="qmeta"><b>'+q.id+'</b><span>'+groups[q.kind]+'</span><span>'+topics[ls[q.lesson].chapter]+'</span></div>'}
function stem(q){
 const [a,...c]=q.stem.split('\n');
 return '<div class="question">'+rich(a)+'</div>'+(c.length?'<pre class="provided">'+H(c.join('\n'))+'</pre>':'')
}
const canRun=q=>['select','ddl','dml'].includes(q.kind);
function answer(q){
 const code=['paper','select','ddl','dml','fix'].includes(q.kind);
 return '<div class="answer"><div class="refline">参考答案</div>'+(code?codeBox(q.answer,{lang:q.kind==='paper'?'paper':'sql',action:canRun(q)?'transfer':'',value:q.id}):'<p>'+rich(q.answer)+'</p>')+'<div class="refline">为什么这样写</div><p>'+rich(q.why)+'</p>'+
 (q.marks.length?'<div class="refline">卷面得分点</div><ol>'+q.marks.map(m=>'<li>'+H(m)+'</li>').join('')+'</ol>':'')+'</div>'
}
function inputs(q,value='',examMode=false){
 let id=q.id;
 if(q.kind==='choice')return '<div class="answerset">'+q.opts.map((a,i)=>'<label><input type="radio" name="q'+id+'" value="'+'ABCD'[i]+'" data-answerkey="'+id+'" '+(value==='ABCD'[i]?'checked':'')+'><b>'+'ABCD'[i]+'</b><span>'+H(a)+'</span></label>').join('')+'</div>';
 if(q.kind==='blank')return '<input class="line-input blankanswer" data-answerkey="'+id+'" aria-label="填空答案" spellcheck="false" autocomplete="off" autocapitalize="off" value="'+H(value)+'" placeholder="填入缺少的内容…">';
 return '<p class="fine">'+(examMode?'先在纸上完成。也可以在框内记录答案，交卷后按要点自评。':'先拿一张纸独立手写。想试运行时再录入，纸上作答可以直接展开参考答案。')+'</p><textarea spellcheck="false" autocapitalize="off" class="editor" aria-label="作答区" data-answerkey="'+id+'" rows="'+(examMode?4:6)+'" placeholder="'+(canRun(q)?'可选 · 录入你的 SQL':'可选 · 把答案或推导记录在这里')+'">'+H(value)+'</textarea>'
}
function autoCheck(q,v){
 const normal=s=>String(s??'').trim().replace(/[；;。]\s*$/,'').replace(/\s+/g,' ').toUpperCase();
 return q.kind==='choice'?q.key===v:q.keys.some(t=>normal(t)===normal(v))
}
function starBtn(q){return btn('star',sign('star',15)+(mem.star[q.id]?'已收藏':'收藏'),'outline mini'+(mem.star[q.id]?' starred':''),q.id,'aria-pressed="'+Boolean(mem.star[q.id])+'"')}
let filters={type:'',chapter:'',state:'',term:''},pendingList=[];
function findQuestions(){
 let {type,chapter,state,term}=filters;
 return Q.filter(q=>(!type||(type==='sql'?canRun(q):q.kind===type))&&(!chapter||ls[q.lesson].chapter===Number(chapter))&&(!state||state==='wrong'&&mem.records[q.id]?.correct===false||state==='star'&&mem.star[q.id]||state==='new'&&!mem.records[q.id]||state==='ok'&&mem.records[q.id]?.correct)&&(!term||[q.stem,q.id,ls[q.lesson].title].join(' ').toLowerCase().includes(term.toLowerCase())))
}
function showList(){
 let chosen=findQuestions();pendingList=chosen.map(x=>x.id);
 const n=byId('qcount');if(!n)return;
 n.textContent=chosen.length+' 道';
 byId('questionList').innerHTML=chosen.map(q=>{const record=mem.records[q.id],state=record?record.correct?'已掌握':'待重做':'未练';
 return '<a class="prlink" href="#practice/'+q.id+'"><small>'+groups[q.kind]+' · '+q.id+'</small><span>'+H(q.stem.split('\n')[0])+'</span><i class="'+(record?record.correct?'ok':'warn':'')+'">'+(mem.star[q.id]?'★ ':'')+state+'</i></a>'}).join('')||'<div class="empty">这里还没有题目。换个筛选条件，或去完成一组练习。</div>';
 byId('start-set').disabled=!chosen.length;
}
function library(wrongOnly=false){
 if(wrongOnly)filters={type:'',chapter:'',state:'wrong',term:''};
 activeId='';
 const opts=[['','所有题型'],['sql','可运行的 SQL'],...Object.entries(groups)];
 renderPlain(pageIntro(wrongOnly?'错题本':'专项刷题','先选一种题型，自己写完再对照。选择和填空自动判定，理论和纸笔语法按得分点自查。','第 6 版 · 自编题')+
 '<div class="stats"><div><b>153</b>题库</div><div><b>'+solved()+'</b>已掌握</div><div><b>'+wrong().length+'</b>待重做</div><div><b>'+Object.values(mem.star).filter(Boolean).length+'</b>收藏</div></div><section class="panel"><div class="filters">'+sel('qtype',opts,filters.type,'筛选题型')+sel('qchapter',[['','所有章节'],...topics.slice(1).map((t,i)=>[String(i+1),num(i+1)+'  '+t])],filters.chapter,'筛选章节')+sel('qstate',[['','所有进度'],['wrong','待重做'],['star','收藏'],['new','未练过'],['ok','已掌握']],filters.state,'按进度筛选')+'<input class="line-input" id="qterm" placeholder="题号或题干关键词" value="'+H(filters.term)+'" aria-label="题库内搜索"></div><div class="actions"><b id="qcount"></b>'+btn('resetFilter','全部题目','textbtn')+btn('startSet','开始这组','primary','', 'id="start-set"')+'</div><div id="questionList"></div></section>','practicepage');showList()
}
function practice(q){
 if(!visibleQ.includes(q.id))visibleQ=pendingList.includes(q.id)?pendingList:Q.filter(x=>x.kind===q.kind).map(x=>x.id);
 activeId=q.id;const idx=visibleQ.indexOf(q.id),total=visibleQ.length;
 const prev=idx>0?'<a href="#practice/'+visibleQ[idx-1]+'">上一题</a>':'',next=idx<total-1?'<a class="primary" href="#practice/'+visibleQ[idx+1]+'">下一题</a>':'<a class="primary" href="#practice">回题库</a>';
 const auto=['choice','blank'].includes(q.kind);
 renderPlain('<div class="crumb"><a href="#practice">题库</a><span>'+String(idx+1)+' / '+total+'</span><a href="#wrong">错题本</a></div><section class="panel big"><div class="actions">'+qhead(q)+starBtn(q)+'</div>'+stem(q)+
 '<div class="auxrow">'+btn('tables',sign('stack',15)+'查表结构','textbtn')+lessonLink(q.lesson,'回看知识点')+'</div>'+inputs(q,mem.notes[q.id]||'')+
 '<div class="actions">'+(auto?btn('judge','提交答案','primary',q.id):canRun(q)?btn('checkSQL',sign('play',16)+(q.kind==='ddl'?'检查建表':'用四组数据核对'),'primary',q.id):'')+
 btn('reveal','查看答案和得分点','outline',q.id,'aria-expanded="false"')+'</div>'+
 '<div id="response" class="results" aria-live="polite"></div><div id="answerBox" hidden>'+answer(q)+(!auto?'<p class="fine">纸上作答或按要点复核后，自行标记掌握程度。最后一次判断会更新错题本。</p><div class="actions">'+btn('markNo','需重做，加入错题本','outline',q.id)+btn('markYes','已掌握','primary',q.id)+'</div>':'')+'</div></section><div class="lessonbottom">'+prev+next+'</div>','onedrill')
}


const scores=[4,4,4,4,4,5,5,6,10,10,10,10,12,12];
const paperTopics=['建表和查询基础、候选码、学生选课设计','多表与集合查询、授权、范式、事务恢复','子查询、视图、复杂表结构、优先图'];
function examIndex(){
 renderPlain(pageIntro('模拟考试','每卷 14 题，共 100 分。建议 90 分钟，可选择不限时。题型、时长和分值用于练习，没有采用学校未公布的配分。','纸笔模式 · 3 套原创卷')+
 '<div class="papers">'+papers.map(([name,ids],i)=>{
 let em=exam[i],done=em?.submitted;
 return '<article class="panel"><div class="paperNo">'+('ABC'[i])+'</div><h2>'+name+'</h2><p>'+paperTopics[i]+'</p><div class="fine">'+(done?scoreText(i):em?'进行中 · 已记录 '+Object.values(em.answers).filter(Boolean).length+' 项作答':'选择 20 · 填空 10 · 改错 6 · SQL 40 · 综合 24')+'</div><div class="actions">'+(em?'<a class="primary" href="#exam/'+i+'">'+(done?'查看答案与核分':'继续答卷')+'</a>':btn('beginTime','90 分钟开始','primary',i)+btn('beginFree','不限时练习','outline',i))+(done?btn('restart','重做','textbtn',i):'')+'</div></article>'
 }).join('')+'</div><div class="callout"><b>怎么在纸上做卷子？</b><p>开卷后可点“打印空白卷”。纸上作答时，选择和填空请补录进网页再交卷，其余题可以留空，交卷后对照评分点逐项核分。计时卷按真实时钟到点交卷，关掉网页不会暂停。记录只保存在本机浏览器。</p></div>','examindex')
}
function startExam(i,timed){
 exam[i]={start:Date.now(),end:timed?Date.now()+5400000:null,answers:{},ratings:{},submitted:false};
 saveExam();if(location.hash==='#exam/'+i){routePage()}else location.hash='exam/'+i;
}
function scoreText(i){
 const em=exam[i];let score=0,pending=0;
 papers[i][1].forEach((id,j)=>{if(j<7){if(autoCheck(qs[id],em.answers[id]))score+=scores[j]}else if(Object.hasOwn(em.ratings,id))score+=em.ratings[id];else pending+=scores[j]});
 return pending?'已得 '+score+' 分，待自评 '+pending+' 分':'本次得分 '+score+' / 100'
}
function tick(){
 const e=exam[slug];if(view!=='exam'||!e||e.submitted||!e.end)return;
 const time=Math.ceil((e.end-Date.now())/1000);if(time<=0){submitExam(+slug,true);return}
 if(byId('clock'))byId('clock').textContent=num(Math.floor(time/60))+':'+num(time%60)
}
function submitExam(i,auto=false){
 let e=exam[i];if(!e||e.submitted)return;
 if(mod.open)mod.close();
 e.submitted=true;e.auto=auto;e.finish=Date.now();
 papers[i][1].slice(0,7).forEach(id=>mark(id,autoCheck(qs[id],e.answers[id]),true));
 saveExam();routePage();
}
function renderExam(i){
 const em=exam[i];if(!em||!papers[i])return examIndex();
 const [title,ids]=papers[i],done=em.submitted;
 const part={0:'一、单选题 · 每题 4 分',5:'二、填空题 · 每题 5 分',7:'三、改错题 · 6 分',8:'四、手写 SQL · 每题 10 分',12:'五、综合题 · 每题 12 分'};
 renderPlain('<div class="examtoolbar"><a href="#exam">试卷目录</a>'+(done?'<b id="points">'+scoreText(i)+'</b>':'<b id="clock">不限时</b>')+btn('print',sign('print',16)+'打印空白卷','outline mini')+(done?'':btn('submit','交卷','primary mini',i))+'</div>'+
 '<h1>模拟卷 '+('ABC'[i])+'　'+title+'</h1><p class="fine">'+(done?(em.auto?'限时已到，已自动交卷。':'已交卷。')+'客观题已判。主观题请根据纸面答案与参考得分点给自己打分，低于满分会进入错题本。':'可在纸上作答，客观题需补录。主观题可选填。计时卷中途退出仍会走时。')+'</p>'+
 '<div class="examSchema"><b>本卷默认关系模式</b><div>Student (Sno, Sname, Ssex, Sbirthdate, Smajor)</div><div>Course (Cno, Cname, Ccredit, Cpno)</div><div>SC (Sno, Cno, Grade, Semester, Teachingclass)</div><p>默认一人一课一条记录，Grade 可空。Semester 如 20202 表示 2020 年第 2 学期。各题相互独立，建表题视题干所列目标表尚未建立。</p></div>'+
 ids.map((id,j)=>{
  const q=qs[id],value=em.answers[id]||'',auto=j<7;
  const correct=auto&&autoCheck(q,value);
  const choices=q.kind==='choice'?'<div class="printChoices">'+q.opts.map((s,k)=>'<span>'+'ABCD'[k]+'．'+H(s)+'</span>').join('')+'</div>':'';
  const graded=done?'<div class="noprint"><div class="answerline">你的答案　'+(value?rich(value):'未录入，或已写在纸上')+'</div>'+ (auto?'<p class="'+(correct?'ok':'warn')+'">'+(correct?'正确　+'+scores[j]+' 分':'未答对　0 分')+'</p>':'')+answer(q)+
   (!auto?'<label class="selfgrade">本题自评（满分 '+scores[j]+'）<select data-grade="'+id+'"><option value="">尚未评分</option>'+Array.from({length:scores[j]+1},(_,x)=>'<option value="'+x+'" '+(em.ratings[id]===x?'selected':'')+'>'+x+' 分</option>').join('')+'</select></label>':'')+'</div>':
   '<div class="noprint">'+inputs(q,value,true)+'</div>';
  return (part[j]?'<h2 class="part">'+part[j]+'</h2>':'')+'<article class="examq"><div class="qno">第 '+(j+1)+' 题　·　'+scores[j]+' 分</div>'+stem(q)+choices+graded+'<div class="printSpace '+(auto?'short':'')+'"></div></article>'
 }).join('')+
 '<div class="lessonbottom noprint"><a href="#exam">回试卷目录</a>'+(done?'<a class="primary" href="#wrong">查看错题</a>':btn('submit','检查完毕，交卷','primary',i))+'</div>','exampage');
 if(!done&&em.end){clock=setInterval(tick,1000);tick()}
}
function indexPage(){
 renderPlain(pageIntro('第 3 章 · 课件例题索引','输入例号或关键词。例如 3.64、34、先修课。编号和页码用于回到课件原处，链接指向本书的讲解与同类练习。','SQL（1）～（3） · 99 个索引')+
 '<section class="panel"><div class="filters"><input id="exampleTerm" class="line-input" type="search" placeholder="例号或知识点" aria-label="输入例号或知识点">'+sel('exampleGroup',[['','三份 SQL 课件'],['1','SQL（1）· 3.1～3.15'],['2','SQL（2）· 3.16～3.70'],['3','SQL（3）· 3.71～3.99']],'','筛选课件')+'</div><div id="exList"></div></section>','examplepage');exList()
}
function matchingExamples(word='',g=''){
 let w=word.replace(/^例\s*/,'').toLowerCase().trim(),num=/^(?:3\.)?(\d{1,2})$/.exec(w);
 return EX.filter(e=>(!g||e.book==g)&&(!w||(num?e.num===Number(num[1]):[e.topic,e.hint,'3.'+e.num].join(' ').toLowerCase().includes(w))))
}
function exList(){
 const rows=matchingExamples(byId('exampleTerm').value,byId('exampleGroup').value);
 byId('exList').innerHTML=rows.map(x=>'<div class="exrow"><small>例 3.'+x.num+'<span>SQL（'+x.book+'）p.'+x.page+'</span></small><div>'+lessonLink(x.lesson,x.topic)+'<p class="fine">'+H(x.hint)+'</p></div><a class="outline mini" href="#practice/'+x.qid+'">同类题</a></div>').join('')||'<p class="empty">未匹配。试试 3.7 或“学号”。</p>'
}
const rapid=[
 ['建表','先列后约束','CREATE TABLE 表名 (\n    列名 类型 PRIMARY KEY,\n    列名 类型 NOT NULL,\n    列名 类型 CHECK (条件),\n    FOREIGN KEY (列) REFERENCES 父表(列)\n);','联合主码写在表级，形如 PRIMARY KEY (Sno,Cno)。一个表只声明一个主码。','build'],
 ['改表与建索引','更改结构','ALTER TABLE 表名 ADD 列名 类型;\nALTER TABLE 表名 ADD UNIQUE (列);\nCREATE UNIQUE INDEX 索引名\nON 表名 (列一 ASC, 列二 DESC);','删除列、表、行和索引时先看清题目对象。修改类型的语法看指定数据库。','ddl'],
 ['增删改','先写范围，再改数据','INSERT INTO 表名(列1,列2) VALUES (值1,值2);\nUPDATE 表名 SET 列=列+1 WHERE 条件;\nDELETE FROM 表名 WHERE 条件;','UPDATE 后没有 TABLE，DELETE 后不写 *。两句漏 WHERE 都可能波及全表。','dml'],
 ['完整查询','记住书写顺序','SELECT DISTINCT 输出列\nFROM 表名\nWHERE 行条件\nGROUP BY 分组列\nHAVING 组条件\nORDER BY 排序列 DESC\nLIMIT 取几行 OFFSET 跳几行;','每人、每门、各专业是分组信号。累计、最高、平均要先定位统计对象。LIMIT 按课件方言。','group'],
 ['连接','保留左边所有行',qs.Q17.answer,'右表过滤条件放 ON 还是 WHERE 要看是否保留无匹配的左行。补空行用 COUNT(右表非空列) 计数。','join'],
 ['相关子查询','高于本人平均',qs.Q21.answer,'内层一定要知道当前考察的是谁。严格高于用 >。','sub'],
 ['全部与没有','找不到一门没选的课',qs.Q23.answer,'从全体学生开始。两层条件分别关联当前学生和当前课程。','exists'],
 ['视图和授权','两个 OPTION 不要混','CREATE VIEW 视图名 AS SELECT ...\nWITH CHECK OPTION;\nGRANT SELECT ON TABLE 表名 TO 用户\nWITH GRANT OPTION;\nREVOKE SELECT ON TABLE 表名 FROM 用户;','上面是卷面模板，三个语句相互独立。CHECK 检查视图条件，GRANT 表示允许转授。','grant'],
 ['关系代数','先留连接键','σ 选择行　π 投影列　⋈ 自然连接\n∪ 并　∩ 交　− 差　× 笛卡尔积　÷ 除','选齐全部常用除。除数是要覆盖的属性，投影时别删掉后面连接要用的列。','algebra'],
 ['函数依赖','候选码四步','必含项 → 闭包 → 补属性 → 删冗余','只找一个不一定得全分。所有最小超码都要列出。最小依赖集按拆右、缩左、删整条做。','closure'],
 ['规范化','3NF 允许右边是主属性','1NF　属性值原子\n2NF　非主属性无部分依赖\n3NF　非平凡 X→A 中 X 是超码或 A 为主属性\nBCNF　非平凡依赖左部必须是超码','先列所有候选码。主属性属于至少一个候选码。无损和保依赖要分开判断。','normal'],
 ['E-R 图','画完逐条转换','矩形实体　菱形联系　椭圆属性　下划线标主码\n1:n 外码在多端　m:n 新建联系表','联系上的属性要放到正确的关系表。两端的约束不同，主码组合也可能变。','er'],
 ['日志与封锁','先认题目模型','原子性、一致性、隔离性、持久性\n即时更新示例　未提交 UNDO，已提交必要时 REDO\nS/S 兼容　其他组合冲突','两段锁先取后放。优先图只画不同事务、同一对象、至少一方写的先后边，无环即可冲突串行化。','serial']
];
function cheat(){
 renderPlain('<div class="actions no-print">'+btn('print',sign('print',16)+'打印速记','outline')+btn('mask','遮住全部答案','outline','', 'id="maskbtn"')+'</div>'+pageIntro('考前速记','先看题型，在纸上默写。点标题展开或收起模板。表里写的中文位置要按题目换成列名和条件。','13 张卡片')+
 '<div class="promptline">交卷前扫一遍　表名 · 列名 · 英文单引号 · 逗号 · 左右括号 · WHERE 范围 · 分组条件 · 分号</div>'+
 rapid.map(([t,a,s,w,key],i)=>'<details class="flash" open><summary><b>'+num(i+1)+'　'+t+'</b><span>'+a+'</span></summary>'+codeBox(s,{lang:i<8?'template':'math'})+'<p>'+H(w)+'</p>'+lessonLink(key,'回课文补这一项')+'</details>').join('')+
 '<div class="callout trap"><b>课件两处边界，最后再看一遍</b><p>例 3.50 按排序后的行位置取第 3～5 行，应跳过 2 行再取 3 行。例 3.59 “超过”是严格大于，若写 >= 会额外包括等于本人平均分的记录。</p></div>','cheatpage')
}


function about(){
 showModal('编写依据和使用说明','<div class="modalpad prose"><h3>按第 6 版组织的期末复习材料</h3><p>知识次序和例题定位参照王珊、杜小勇、陈红《数据库系统概论》第 6 版（高等教育出版社，2023）及配套教学课件。正文、训练、数据、评分点和模拟卷为独立编写。例号跳到同类讲解，数据和题目条件可能与书中不同。</p><p>课程包覆盖第 1～13 章。例号定位以课件文件的放映顺序计页，含封面。星号只提示选学范围，期末以任课教师划定内容为准。站内没有正式考试泄题或官方给分表。</p><h3>课件语法与网页运行</h3><p>课件中出现多种数据库的示例。卷面优先按老师要求。SQL 实验室采用本地 <a href="https://sql.js.org/documentation/Database.html" target="_blank" rel="noopener">sql.js</a> 驱动的 SQLite，内存库每次重新建立。启用外码检查。实验库按课件联合主码和外码建模，另显式给主码补了非空条件。</p>'+
 table(['考点','课件或常见写法','实验室'],[['日期取年','EXTRACT(YEAR FROM 日期)','strftime(\'%Y\', 日期)'],['改列类型','ALTER COLUMN … TYPE','不支持此形式'],['视图更新','WITH CHECK OPTION','普通视图默认只读'],['授权与过程','GRANT、游标、存储过程','按纸笔要点核对'],['主码、长度','非空、指定 CHAR 长度','按卷面另查定义']])+
 '<p>SELECT 练习按结果集比对，列名别名不作限制，列的位置和重复次数有意义。要求排序的题会核对次序。多组输入能排除部分巧合，不能代替证明。建表题按指定声明检查类型、长度、主外码与典型约束。少数其他方言的类型名仍需人工核对。</p><h3>数据和本机记录</h3><p>学习记录只保存在这台设备的当前浏览器。不收集身份信息，也不需要登录。请勿在练习框中填入私人数据。清空站点存储会移除当前记录。</p><p><a href="https://www.sqlite.org/quirks.html" rel="noreferrer" target="_blank">SQLite 的语义差异</a>　<a href="https://www.sqlite.org/foreignkeys.html" target="_blank" rel="noreferrer">外码说明</a>　<a href="https://www.sqlite.org/lang_aggfunc.html" target="_blank" rel="noreferrer">聚集函数</a>　<a href="vendor/sql-js-LICENSE.txt" target="_blank" rel="noreferrer">引擎许可</a></p><p><a href="https://github.com/GuoLai806/database-final" target="_blank" rel="noreferrer">GitHub 文字版和练习库</a></p></div>')
}
function search(){
 showModal('搜索全站','<div class="searchslot"><input id="query" type="search" placeholder="试试 建表、HAVING、3.64、候选码…" aria-label="查找内容" autocomplete="off"></div><div class="found"></div>');
 const field=byId('query');
 function refresh(){
  const w=field.value.trim().toLowerCase();
  const lessons=L.filter(l=>[l.title,l.ref,topics[l.chapter],l.parts.map(v=>[v.value,v.label,v.answer,v.rows?.flat().join(' ')].join(' ')).join(' ')].join(' ').toLowerCase().includes(w));
  const questions=Q.filter(q=>[q.id,q.stem,groups[q.kind]].join(' ').toLowerCase().includes(w));
  const exs=w?matchingExamples(w):[];
  function links(h,rows){return rows.length?'<b class="foundlabel">'+h+'</b>'+rows.map(([url,t,s])=>'<a href="#'+url+'"><b>'+H(t)+'</b><small>'+H(s)+'</small></a>').join(''):''}
  $('.found').innerHTML=links('课件例号',exs.slice(0,8).map(x=>['learn/'+x.lesson,'例 3.'+x.num+' · '+x.topic,x.hint+' · SQL（'+x.book+'）第 '+x.page+' 页']))+links('教材 · '+lessons.length,lessons.map(l=>['learn/'+l.id,l.num+'　'+l.title,l.ref]))+links('练习 · '+questions.length,questions.slice(0,30).map(q=>['practice/'+q.id,q.id+'　'+q.stem.split('\n')[0],groups[q.kind]]))||'<p class="empty">暂时找不到。试试缩短关键词。</p>';mb.scrollTop=0
 }
 field.oninput=refresh;field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('.found a')?.click()};refresh();field.focus()
}
function progress(){
 let y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
 const indicator=$('.readingbar i');if(indicator)indicator.style.width=Math.min(100,Math.max(0,100*y/Math.max(1,h)))+'%';
 if(view!=='learn'||!mod.open)return;
 const arr=$$('[data-s]');if(!arr.length)return;
 let now=arr[0];for(let a of arr){if(byId(a.dataset.s)?.getBoundingClientRect().top<167)now=a}
 if(y>=h-4)now=arr.at(-1);
 arr.forEach(a=>a.classList.toggle('active',a===now))
}
function goHash(a){
 if(a===location.hash){routePage()}else location.hash=a;
}
function routePage(){
 if(mod.open)mod.close();
 if(clock)clearInterval(clock);clock=null;cycle++;
 const chunks=location.hash.slice(1).split('/'),prior=view;
 view=chunks[0]||'learn';slug=chunks[1]||'';
 if(!['learn','practice','wrong','exam','lab','examples','cheat'].includes(view))view='learn';
 if(view==='learn')cur=ls[slug]||L[0];nav();
 if(view==='learn')learn();
 else if(view==='practice'&&qs[slug]){
   if(prior!=='practice'||!activeId)visibleQ=pendingList.includes(slug)?pendingList:Q.filter(x=>x.kind===qs[slug].kind).map(q=>q.id);
   practice(qs[slug])
 }
 else if(view==='practice'||view==='wrong'){if(view==='practice'&&prior==='wrong')filters={type:'',chapter:'',state:'',term:''};library(view==='wrong')}
 else if(view==='lab')renderLab();
 else if(view==='examples')indexPage();
 else if(view==='cheat')cheat();
 else if(view==='exam'&&/^[012]$/.test(slug))renderExam(+slug);
 else examIndex();
 document.title=($('.article h1')?.textContent||$('main h1')?.textContent||(view==='practice'?slug+' 专项练习':'期末复习'))+' · 图解数据库';
 const destination=view==='learn'&&/^s\d+$|^quiz$/.test(chunks[2]||'')?byId(chunks[2]):null;
 if(destination)destination.scrollIntoView();else scrollTo(0,0);
 progress()
}
async function copyText(t){
 try{await navigator.clipboard.writeText(t);toast('已复制到剪贴板');return}catch{}
 const a=document.createElement('textarea');a.style.cssText='position:fixed;opacity:0;left:0;top:0';a.value=t;document.body.append(a);a.select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();toast(ok?'已复制':'请长按代码选择复制')
}
function reveal(show){let box=byId('answerBox');if(!box)return;box.hidden=!show;const b=$('[data-act="reveal"]');b.setAttribute('aria-expanded',String(show));b.textContent=show?'收起答案':'查看答案和得分点'}
const calcF=()=>{const r=byId('qtype');if(!r)return;filters={type:r.value,chapter:byId('qchapter').value,state:byId('qstate').value,term:byId('qterm').value};showList()};
document.addEventListener('input',e=>{
 let t=e.target,ds=t.dataset;
 if(t.id==='labsql'){lab.text=t.value;put('sql',lab)}
 if(t.id==='qterm')calcF();
 if(t.id==='exampleTerm')exList();
 if(ds.answerkey){
  if(view==='exam'&&exam[slug]&&!exam[slug].submitted){exam[slug].answers[ds.answerkey]=t.value;saveExam()}
  if(view==='practice'){mem.notes[ds.answerkey]=t.value;save();byId('response').innerHTML='';reveal(false)}
 }
 if(t.closest('[data-closure]')){let host=t.closest('[data-closure]');host.dataset.step=0;host.querySelector('[data-answer]').innerHTML='<p class="fine">已更换题目，点击推导查看新结果。</p>'}
 if(t.matches('[data-length],[data-count]')){
  const host=t.closest('[data-demo]');t.previousElementSibling.value=t.value;
  host.querySelector('[data-blocks]').innerHTML=Diagrams.blockAnswer(+host.querySelector('[data-length]').value,+host.querySelector('[data-count]').value);
 }
});
document.addEventListener('change',e=>{
 let t=e.target,ds=t.dataset;
 if(['qtype','qchapter','qstate'].includes(t.id))calcF();
 if(t.id==='exampleGroup')exList();
 if(t.id==='labmode'){lab.mode=t.value;put('sql',lab);byId('lab-result').innerHTML=''}
 if(ds.grade&&exam[slug]?.submitted){
  const i=+slug,id=ds.grade;
  if(t.value===''){delete exam[i].ratings[id]}else{exam[i].ratings[id]=+t.value;mark(id,+t.value===scores[papers[i][1].indexOf(id)],true)}
  saveExam();byId('points').textContent=scoreText(i);
 }
});
document.addEventListener('click',async e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){
   e.preventDefault();if(mod.open)mod.close();
   if(a.closest('#questionList'))visibleQ=pendingList;
   if(a.closest('.endbox')){pendingList=cur.practice.slice();visibleQ=pendingList}
   if(a.closest('.tabs')&&a.hash==='#practice')filters={type:'',chapter:'',state:'',term:''};
   if(view==='learn'&&a.hash.startsWith('#learn/'+cur.id+'/')&&location.hash!==a.hash){
     history.pushState({},'',a.hash);const t=byId(a.hash.split('/')[2]);if(t)t.scrollIntoView();progress();return
   }
   goHash(a.hash);return
 }
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset,v=d.v;
 if(d.part!=null){
  let host=b.closest('[data-demo]');if(!host)return;
  const y=host.getBoundingClientRect().top;
  host.innerHTML=demo(host.dataset.demo,+d.part);
  if(y<54&&y>-innerHeight)host.scrollIntoView({block:'start'});
  return;
 }
 if(d.calc){Diagrams.closure(b.closest('[data-closure]'),d.calc);return}
 switch(d.act){
  case 'menu':showModal('学习目录','<div class="drawernav">'+sections.map(([a,t])=>'<a href="#'+(a==='learn'?'learn/'+(mem.last||'start'):a)+'">'+t+'</a>').join('')+'<a href="#wrong">错题本</a></div><div class="drawerbody">'+(view==='learn'?outline():'')+directory()+'</div>','drawer');progress();break;
  case 'close':mod.close();break;
  case 'tables':tables(v||'Student');break;
  case 'about':about();break;
  case 'search':search();break;
  case 'night':settings.dark=!settings.dark;theme();nav();progress();break;
  case 'size':settings.zoom=(settings.zoom+1)%3;theme();toast(['紧凑字号','标准字号','大字号'][settings.zoom]);break;
  case 'read':
   mem.seen[v]=!mem.seen[v];save();b.textContent=mem.seen[v]?'✓ 已读完，取消标记':'标记本节已读';b.setAttribute('aria-pressed',String(mem.seen[v]));toast(mem.seen[v]?'已记录学习进度':'已取消');break;
  case 'copy':copyText(b.closest('.bookcode')?cur.parts[+v].value:b.closest('figure').querySelector('pre').textContent);break;
  case 'runSample':{
   const p=cur.parts[+v],holder=b.closest('.codecard').querySelector('.inline-output');
   b.disabled=true;b.textContent='运行中…';
   try{
    const result=await workerCall({mode:p.lang,sql:sampleSQL(p)}),live=result.entries.at(-1);
    holder.innerHTML=printedResult({...p.snapshot,rows:live.rows,cols:live.cols},true);
   }catch(e){holder.innerHTML=printedResult(p.snapshot)+sqlError(e)}
   finally{b.disabled=false;b.textContent='重新运行'}
   break
  }
  case 'editSample':{const p=cur.parts[+v];loadLab(sampleSQL(p),p.lang);break}
  case 'transfer':loadLab(qs[v].answer,qs[v].kind==='ddl'?(qs[v].target==='SC'?'parents':'empty'):'full');break;
  case 'runLab':b.disabled=true;await runSQL(byId('lab-result'),{mode:lab.mode,sql:byId('labsql').value});b.disabled=false;break;
  case 'clearLab':loadLab('',lab.mode);break;
  case 'resetLab':loadLab(labSamples[0][1]);break;
  case 'insertSample':loadLab(...labSamples[+v].slice(1));break;
  case 'startSet':if(pendingList.length)goHash('#practice/'+pendingList[0]);break;
  case 'resetFilter':filters={type:'',chapter:'',state:'',term:''};if(view==='wrong')goHash('#practice');else library();break;
  case 'star':mem.star[v]=!mem.star[v];save();b.outerHTML=starBtn(qs[v]);break;
  case 'judge':{
    const q=qs[v],entry=mem.notes[v];if(!String(entry??'').trim()){toast('请先作答，或者展开参考答案。');break}
    let r=autoCheck(q,entry);mark(v,r);byId('response').innerHTML='<div class="feedback '+(r?'pass':'fail')+'">'+(r?'答对了。请核对推理。':'这次没答对，已加入错题本。')+'</div>';reveal(true);break
  }
  case 'reveal':reveal(byId('answerBox').hidden);break;
  case 'markYes':case 'markNo':mark(v,d.act==='markYes');toast(d.act==='markYes'?'已掌握，从待重做移除':'已加入待重做');break;
  case 'checkSQL':{
    const q=qs[v],current=cycle;const value=mem.notes[v]||'';b.disabled=true;
    await runSQL(byId('response'),{sql:value,test:{kind:q.kind,target:q.target,solution:q.answer,ordered:q.ordered}},r=>{if(current===cycle&&mem.notes[v]===value)mark(v,r.ok)});
    b.disabled=false;break
  }
  case 'beginTime':case 'beginFree':startExam(+v,d.act==='beginTime');break;
  case 'submit':{const n=Object.values(exam[v].answers).filter(x=>String(x).trim()).length;
   showModal('确认交卷','<div class="modalpad prose"><p>已录入 '+n+' / 14 题。纸上写完的主观题可在交卷后自行核分。未录入的选择和填空题按 0 分计，交卷后不能继续修改原答案。</p><div class="actions">'+btn('close','继续检查')+btn('sendExam','确认交卷','primary',v)+'</div></div>');break}
  case 'sendExam':submitExam(+v);break;
  case 'restart':showModal('重新练习','<div class="modalpad prose"><p>重做会替换这张试卷在本机的上次作答和分数。其他试卷与错题记录保留。</p><div class="actions">'+btn('close','取消')+btn('beginTime','重新计时','primary',v)+btn('beginFree','不限时重做','outline',v)+'</div></div>');break;
  case 'mask':{let a=$$('.flash');const tog=!a.some(t=>t.open);a.forEach(k=>k.open=tog);b.textContent=tog?'遮住全部答案':'展开全部答案';break}
  case 'print':window.print();break
 }
});
mod.addEventListener('close',()=>{document.body.classList.remove('locked')});
mod.addEventListener('click',e=>{if(e.target===mod){let box=mod.getBoundingClientRect();if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)mod.close()}});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&view==='lab'&&!mod.open){e.preventDefault();byId('lab-result').closest('section,div.panel').querySelector('[data-act="runLab"]').click()}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
window.addEventListener('hashchange',routePage);window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);
theme();routePage();
})();
