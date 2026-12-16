/* 交互图解 · 所有样本来自同一份练习数据库或图上明确列出的小样本 */
(function(g){
'use strict';
const data=Campus.dataset(), st=data.Student, co=data.Course,sc=data.SC, meta=Campus.meta;
const H=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
function table(headers,rows,attrs={}){
 const {col=-1,row=-1,html=false}=attrs;
 return '<div class="table-wrap"><table><thead><tr>'+headers.map((x,i)=>'<th class="'+(i===col?'hot':'')+'">'+H(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,n)=>'<tr class="'+(n===row?'tint':'')+'">'+r.map((x,i)=>'<td class="'+(i===col?'hot':'')+'">'+(x==null?'<span class="null">NULL</span>':html?x:H(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function chips(labels,k,cls=''){return '<div class="choices '+cls+'">'+labels.map((n,i)=>'<button data-part="'+i+'" aria-pressed="'+(i===k)+'">'+H(n)+'</button>').join('')+'</div>'}
function cells(values,hl=[]){return '<div class="cells">'+values.map(v=>'<span class="'+(hl.includes(v)?'ok':'')+'">'+H(v)+'</span>').join('')+'</div>'}
function note(t,b){return '<div class="expl" aria-live="polite"><b>'+H(t)+'</b><p>'+H(b)+'</p></div>'}
function box(tag,title,m){return '<div class="demohead"><span>'+H(tag)+'</span><b>'+H(title)+'</b></div>'+m}
function rows(list,k=-1){return '<div class="factRows">'+list.map(([t,s],i)=>'<div class="'+(i===k?'marked':'')+'"><b>'+H(t)+'</b><span>'+H(s)+'</span></div>').join('')+'</div>'}
function flow(list){return '<div class="flow">'+list.map(([t,b])=>'<div><b>'+H(t)+'</b><small>'+H(b)+'</small></div>').join('<i>→</i>')+'</div>'}
function pager(k,len){return '<div class="pager"><button data-part="'+(k-1)+'" '+(!k?'disabled':'')+'>上一步</button><small>'+(k+1)+' / '+len+'</small><button class="go" data-part="'+(k+1)+'" '+(k>=len-1?'disabled':'')+'>下一步</button></div>'}
const quick={
 levels:['换一个层次，观察谁受到影响',[
 ['外模式','面向学生的成绩页','只显示姓名、课程和成绩。教务员可以拥有另一份更详细的视图。'],
 ['模式','全校共享的逻辑定义','学生、课程和选课三张表，规定各自属性和联系。拆表后要维持原有对外视图，涉及逻辑独立性。'],
 ['内模式','记录具体怎样落盘','改变记录布局或新增索引，尽量让外面的表定义不受影响，体现物理独立性。']]],
 grant:['U1 收到了什么权限？',[
 ['只可查','GRANT SELECT ON TABLE Student TO U1','U1 可以查。不附加转授授权时，不会从这条语句取得把权限交给 U2 的资格。'],
 ['允许转授','加上 WITH GRANT OPTION','U1 可以沿这个授权再把 SELECT 权限授给 U2。'],
 ['级联收回','REVOKE SELECT ON TABLE Student FROM U1 CASCADE','若 U2 只通过 U1 获得权限，依赖这条链的授权也会被收回。独立授予的权限另算。']]],
 minimal:['每一步只做一种简化',[
 ['原集合','A→BC，B→C，AB→D','先只检查右边，找出一次推出多个属性的依赖。'],
 ['拆右边','A→B，A→C，B→C，AB→D','拆完每个右部只有一个属性。'],
 ['缩左边','A→B，A→C，B→C，A→D','测试 A⁺，A 先推 B，再借 AB→D 得 D，左边的 B 多余。'],
 ['删整条','A→B，B→C，A→D','临时移除 A→C。只用 A→B 与 B→C 仍可推出它。']]],
 decompose:['同一个 F={A→B}，两种拆表结果',[
 ['拆成 AB 与 AC','交集 A，A⁺=AB，分解无损','公共列 A 能确定整个 AB。两个表连回去，不会错配 B。'],
 ['拆成 AB 与 BC','交集 B，B⁺=B，可能产生多余元组','原表有 (1,x,甲)、(2,x,乙)。按 B 连回去还会出现 (1,x,乙) 和 (2,x,甲)。']]],
 transaction:['转账的中间状态能不能留下来？',[
 ['开始','A = 100，B = 20','转账 30 元，正确完成后总额保持 120 元。'],
 ['只扣 A','A = 70，B = 20','事务还没有完成，不能把这个中间状态当成最终提交。'],
 ['回滚','A = 100，B = 20','撤销已做的扣款，恢复到本次事务开始前。'],
 ['两步后提交','A = 70，B = 50','这是另一条执行分支。扣款和入账都完成后提交。']]],
 dbms:['一条 SQL 的处理路径',[
 ['解析','识别 SELECT、FROM 和 WHERE','检查关键字位置、语法结构，获得查询的内部表示。'],
 ['检查','Student 表存在吗？Sno 是否属于它？','再检查用户对相关对象是否有需要的权限。'],
 ['优化','全表扫描还是利用索引？','结合统计信息和可用路径估算方案开销。'],
 ['执行','定位记录，读取数据页，返回姓名','需要的页不在缓冲区时才需要从磁盘等外部存储调入。']]]
};
function schemaView(){
 return '<div class="schema">'+Object.entries(meta).map(([name,[zh,cols,t]])=>'<div class="relation"><b>'+H(name)+' <small>'+zh+'</small></b>'+cols.map((v,i)=>'<div><code class="'+(t[i].includes('主码')||name==='SC'&&i<2?'key':'')+'">'+v+'</code><span>'+H(t[i])+'</span></div>').join('')+'</div>').join('')+'</div><p class="fine">下划线是主码。SC 用 (Sno, Cno) 联合标识一行。学期如 20202 表示 2020 年第 2 学期。Cpno 可以为空。</p>'
}
function avg(a){const nums=a.filter(v=>v!=null);return nums.length?+(nums.reduce((a,b)=>a+b,0)/nums.length).toFixed(2):null}
function gradeGroups(list=sc){
 return st.filter(s=>list.some(r=>r[0]===s[0])).map(s=>[s[0],s[1],list.filter(r=>r[0]===s[0]).map(r=>r[2])])
}
const joinSample={left:[['01','林溪'],['02','刘晨'],['06','王宇']],right:[['01','81001'],['01','81002'],['02','81001'],['02','81002']]};
function demo(name,k=0){
 if(quick[name]){const [t,r]=quick[name];return box('切换对照',t,chips(r.map(v=>v[0]),k)+note(r[k][1],r[k][2]))}
 const studentCols=meta.Student[1];
 if(name==='schema')return box('卷面图示','先认出三张表的主码和外码',schemaView());
 if(name==='build'){
   const defs=['Sno CHAR(8) PRIMARY KEY','Sname VARCHAR(20) UNIQUE','Ssex CHAR(6)','Sbirthdate DATE','Smajor VARCHAR(40)'];
   const why=['编号固定八位，主码只写在学号这一列。','姓名长度不一，最多 20 个字符。唯一是本题额外要求。','按题给类型写六位定长字符。这里暂时没有限制允许的性别取值。','出生日期写 DATE。想查年龄时再按题意计算。','主修专业最长 40 个字符。第 6 版用的是 Smajor。'];
   return box('点列学语法','每一列在 SQL 里怎么写？','<div class="sheet-grid">'+studentCols.map((a,i)=>'<button class="pickcol" data-part="'+i+'" aria-pressed="'+(i===k)+'"><span>'+meta.Student[2][i].split(' ·')[0]+'</span><strong>'+a+'</strong><em>'+H(i===4?'计算机…':st[0][i])+'</em></button>').join('')+'</div><div class="fieldstitch"><span>↓</span></div><div class="codebit">'+H(defs[k])+'</div><p class="why">'+why[k]+'</p>')
 }
 if(name==='cover')return box('闭卷练习','给自己 90 秒，默写 Student',chips(['只看题干','给列名','对照骨架'],k)+note('学号、姓名、性别、出生日期、专业',['学号定长 8 且为主码，姓名变长 20 且唯一。性别定长 6，专业变长 40。把这段话写成一张表。','Sno、Sname、Ssex、Sbirthdate、Smajor。再想一想哪些列有额外要求。','CREATE TABLE Student ( … );　检查五个列定义、四个分隔逗号、一个主码和一个唯一约束。'][k]));
 if(name==='terms')return box('认识一张表','这三行是学生表的一部分',chips(['元组','属性','关系模式'],k)+table(studentCols.slice(0,3),st.slice(0,3).map(x=>x.slice(0,3)),{col:k===1?1:-1,row:k===0?1:-1})+note(['一整行是一个元组','姓名这一列是一个属性','表头描述这张表的结构'][k],['刘晨这条记录含有三个展示出来的属性值。','同一列的值来自相应的域。学号和姓名不能随意调换。','只看这份三列投影，关系模式可写作 R(Sno,Sname,Ssex)。'][k]));
 if(name==='keypick'){
   const keys=sc.slice(0,5).map(r=>[r[0],r[1],r[2]]);
   return box('主码实验','选哪个能把这些选课行区分开？',chips(['只选学号','只选课号','学号＋课号'],k)+table(['Sno 学号','Cno 课号','Grade 成绩'],keys,{col:k===2?-1:k})+note(['同一个学号出现三次','同一门课被两人选过','这对值按题设唯一'][k],['20180001 选了三门课，单凭学号无法决定是哪一门。','81001 同时出现在不同学生的记录里。','在一人一课只有一条记录的约定下，联合主码既能唯一定位，也不多带属性。'][k]))
 }


 if(name==='algebra'){
   let b=sc.filter(r=>r[1]==='81003'),a=b.map(r=>st.find(s=>s[0]===r[0]));
   return box('关系代数推演','筛出 81003 的学生姓名',chips(['σ 选行','π 取列','⋈ 连接','π 姓名'],k)+[table(['学号','课程','成绩'],b.map(x=>x.slice(0,3)),{col:1}),table(['Sno'],b.map(x=>[x[0]])),table(['Sno','Sname','Ssex'],a.map(x=>x.slice(0,3))),table(['Sname'],a.map(x=>[x[1]]))][k]+note(['从选课表找指定记录','只留下学号','用学号补回学生信息','最终输出是姓名集合'][k],['即使缺考，只要有记录仍是选过这门课。','后面要用 Sno 连接，所以至少要保留它。','这里只展示关联后的前三列。','题目没有要求按姓名排序。'][k]))
 }
 if(name==='division'||name==='allcourses'){
   const universe=co.map(c=>c[0]);
   const ask=name==='division'?[['81001','81002'],['81002','81003'],universe][k]:[universe,sc.filter(r=>r[0]==='20180003').map(r=>r[1]),[]][k];
   const res=st.map(s=>[s[1],ask.filter(k=>!sc.some(r=>r[0]===s[0]&&r[1]===k))]);
   return box('覆盖检查','固定一个学生，逐门查他有没有漏选',chips(name==='division'?['81001 和 81002','81002 和 81003','五门都选']:['课程表全部','选齐陈雨所选','目标集合为空'],k)+
   '<p class="minor">目标课号　'+(ask.join(' · ')||'空集')+'</p>'+table(['学生','还缺哪些课','保留？'],res.map(([a,miss])=>[a,miss.join('、')||'无',miss.length?'否':'✓ 是']))+
   note('留下 '+res.filter(x=>!x[1].length).map(x=>x[0]).join('、'),ask.length?'缺考也算选修，核查选课记录存在即可。':'这张图以全体学生为候选。没有目标课程，就不存在任何未选的目标课。'))
 }
 if(name==='like'){
   const list=['李','李晴','李小晴','王李','刘晨'],arr=[/^李.*$/, /^李.$/,/^.李$/, /^.*李.*$/];
   return box('模式匹配','百分号和下划线各能吃掉几个字？',chips(["李%","李_","_李","%李%"],k)+cells(list,list.filter(x=>arr[k].test(x)))+note('绿色是匹配结果',['只要以李开头，后面零个或多个字符都行。','李后面恰好一个字符。','长度正好是两个字符，第二个是李。','任何位置含李，包括只有一个李的情况。'][k]))
 }
 if(name==='null'){
  let vals=[0,59,60,90,null],good=[v=>v===null?null:v<60,v=>null,v=>v===null,v=>v===null||v<60][k];
  return box('三值逻辑','哪些行会被 WHERE 留下？',chips(['Grade < 60','Grade = NULL','Grade IS NULL','不及格或缺考'],k)+table(['成绩','判断','保留'],vals.map(v=>[v,good(v)==null?'未知':good(v)?'真':'假',good(v)?'✓':'—']))+note('只保留“真”','所有比较里的未知都不会被 WHERE 选中。切到“Grade = NULL”，看看为什么它找不到缺考者。'))
 }
 if(name==='limit'){
   const a=gradeGroups().map(([id,t,gs])=>[id,t,avg(gs)]).sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0]));
   return box('勘误对照','同样跳过两行，究竟取几行？',chips(['LIMIT 5 OFFSET 2','LIMIT 3 OFFSET 2'],k)+table(['行号','姓名','均分','取到'],a.map((r,i)=>[i+1,r[1],r[2],i>=2&&i<2+(k===0?5:3)?'✓':'—']))+note(k?'正好取第 3～5 行':'多取了第 6、7 行','本书按平均分降序、并列时学号升序排列。LIMIT 后的数字是行数。'))
 }
 if(name==='pipeline'){
   let a=gradeGroups();
   const opts=['FROM','GROUP BY','计算 AVG','HAVING','SELECT'];
   const groups=a.map(([s,n,r])=>[n,r.map(x=>x??'空').join('、'),avg(r)]);
   const grid=k===0?table(['学号','课号','成绩'],sc.map(r=>r.slice(0,3))):k===4?table(['Sno','平均成绩'],a.filter(x=>avg(x[2])>=90).map(r=>[r[0],avg(r[2])])):k===1?table(['学生','组内成绩'],groups.map(r=>r.slice(0,2))):table(['学生','组内成绩','平均'],groups.filter(r=>k===2||r[2]>=90));
   const t=[['17 行原始选课','展示与题意有关的三列。这道题没有逐行筛选条件。'],['7 个学生组','按 Sno 分组。姓名只用于图解，没有选课的王宇不在 SC 里。'],['每组算一个平均值','林溪是 (95+85)÷2=90，空分没有被当成 0。'],['筛掉均分低于 90 的组','90 也保留，所以还剩四组。'],['输出 4 行','只展示题目要求的学号和均分。这个演示是逻辑推导，不代表数据库引擎的物理执行顺序。']][k];
   return box('可单步推演','17 行选课怎么变成 4 行答案？',chips(opts,k)+note(...t)+'<div class="scrollRows">'+grid+'</div>'+pager(k,5))
 }
 if(name==='join'){
   const {left,right}=joinSample;
   const out=left.flatMap(([id,n])=>{let found=right.filter(r=>r[0]===id);return found.length?found.map(x=>[id,n,x[1]]):k?[ [id,n,null]]:[]});
   return box('局部小样本','切换连接方式，盯住王宇这一行',chips(['INNER JOIN','LEFT JOIN','数一数'],k)+'<div class="twotab">'+table(['学号','姓名'],left)+table(['学号','课号'],right)+'</div><div class="arrowdown">↓　按学号匹配</div>'+
    (k<2?table(['学号','姓名','课号'],out,{row:k?out.length-1:-1}):table(['姓名','COUNT(*)','COUNT(x.Cno)'],left.map(([i,n])=>[n,out.filter(r=>r[0]===i).length,out.filter(r=>r[0]===i&&r[2]).length]),{row:2}))+note(['只保留匹配的组合','多出王宇的一行','一行不等于一门课'][k],['王宇有学生记录，但没有匹配的选课行。','王宇右侧的课号补成 NULL，其他人仍按真实匹配次数出现。','COUNT(x.Cno) 只数有值的课号，所以王宇是零门。'][k]))
 }
 if(name==='correlated'){
   const [id,n,gs]=gradeGroups()[[0,1,2,5][k]],m=avg(gs);
   return box('相关子查询','换一个外层学生，内层平均也跟着变',chips(['林溪','刘晨','陈雨','李舟'],k)+table(['课号','成绩','严格高于 '+m],sc.filter(r=>r[0]===id).map(x=>[x[1],x[2],x[2]!=null&&x[2]>m?'保留':'—']))+note(n+'的均分为 '+m,'内层只拿学号 '+id+' 的成绩。恰好等于平均分时不保留。'))
 }
 if(name==='set'){
   const a=sc.filter(r=>r[1]==='81001').map(r=>r[0].slice(-2)),b=sc.filter(r=>r[1]===(k===2?'81003':'81002')).map(r=>r[0].slice(-2));
   const keep=[Array.from(new Set(a.concat(b))),a.filter(n=>b.includes(n)),a.filter(n=>!b.includes(n))][k];
   return box('集合对照','学号只展示末两位',chips(['并 UNION','交 INTERSECT','差 EXCEPT'],k)+rows([['集合 A · 81001',a.join('，')],['集合 B · '+(k===2?'81003':'81002'),b.join('，')],['查询结果',keep.sort().join('，')]],2)+note(['至少出现在一边','两边都出现','只在左边出现'][k],'差集这一步把 B 换成了 81003，顺序是 A 减 B。'))
 }
 if(name==='constraint'){
   let r=[['同一人改学期重选','主码重复','例 3.7 的主码里只有学号和课号。'],['不存在的学号','外码失败','没有可引用的学生记录。'],['成绩 101','检查失败','101 超过 100。'],['成绩 NULL','允许','成绩没有 NOT NULL，范围条件为未知。']][k];
   return box('完整性推演','每次只改变一个条件',chips(['再选一次','学号不存在','101 分','缺考'],k)+note(r[0]+'　·　'+r[1],r[2]+' 这里假定其他约束均满足。'))
 }


 if(name==='closure')return box('手算练习','手动推一轮，或者换一组依赖试试','<div data-closure><label>属性全集<input class="line-input" data-u value="ABCDEG" spellcheck="false"></label><label>函数依赖集，逗号分隔<input class="line-input" data-f value="AC→B, CB→D, A→BE, E→GC" spellcheck="false"></label><label>开始时已知的属性<input class="line-input" data-s value="A" spellcheck="false"></label><div class="actions"><button class="outline" data-calc="step">推下一步</button><button class="primary" data-calc="all">算闭包与全部候选码</button><button class="textbtn" data-calc="other">换一道</button></div><div data-answer aria-live="polite">'+cells([...'ABCDEG'],['A'])+note('目前只有 A','先找左部已经全部具备的依赖。只写单个大写字母代表一个属性，支持 A→B 和 A->B。')+'</div></div>')
 if(name==='normal'){
  const a=[['SC→G，S→N','候选码 SC。N 非主，只依赖主码中的 S。','1NF'],['S→D，D→L','候选码 S。D 不是超码，L 非主，存在传递依赖。','2NF'],['AB→C，C→B','候选码是 AB、AC。B 是主属性，但 C 不是超码。','3NF'],['A→BC','A 能决定全集，任一非平凡函数依赖的左部均为超码。','BCNF']][k];
  return box('四张关系卡','各表均假设属性值原子，只考虑图中给出的依赖',chips(['选课与姓名','学院与地点','两个候选码','单属性决定'],k)+rows([['依赖',a[0]],['推理',a[1]],['在前四级中达到',a[2]]],2))
 }
 if(name==='er')return box('卷面图解','成绩到底画在哪一边？',chips(['找实体','补联系','挂属性','转成表'],k)+er(k)+note(['两个实体先画矩形','两边都能对应多个对象','成绩属于一次具体选课','选课联系单独成为 SC'][k],['学号和课号分别标识学生与课程。','学生可以选多课，课也可以由多人选，联系标 m 和 n。','仅凭学号或课程号都不能确定成绩。','两端主码都引入 SC，并且在这道题里共同构成主码。'][k]));
 if(name==='school')return box('把需求标成联系','图里每条线都能说成一句话',rows([['系  1 ── n  班级','班级里加系号'],['班级  1 ── n  学生','学生里加班号'],['学生  m ── n  课程','增加选课表，并记录成绩']])+note('转换完，要把三条线再找一遍','每条 1:n 都能找到外码，m:n 要能找到独立的联系表。'));
 if(name==='blocks')return box('块数计算','改变记录长度和条数，观察两个取整方向','<label>记录长度 <output>120</output> 字节<input type="range" min="50" max="500" step="1" value="120" data-length></label><label>记录总数 <output>1000</output> 条<input type="range" min="10" max="3000" step="10" value="1000" data-count></label><div data-blocks>'+blockAnswer(120,1000)+'</div>');
 if(name==='btree'){
  let vals=[[5,10],[20,30,40],[50,52,60]],kset=[[10],[20,30,40,50,52],[50,52,60]][k];
  let b='<div class="treeRoot">20　│　50</div><svg class="branches" viewBox="0 0 330 32" preserveAspectRatio="none" aria-hidden="true"><path d="M165 0 L55 32 M165 0 V32 M165 0 L275 32" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><div class="leaves">'+vals.map(l=>'<div>'+l.map(v=>'<i class="'+(kset.includes(v)?'match':'')+'">'+v+'</i>').join('')+'</div>').join('<span>→</span>')+'</div>';
  return box('B+ 树索引','秩 4 的示意树 · 叶层有序相连',chips(['定位 10','查 20～52','查 ≥50'],k)+b+note(['10 < 20，走左边','20 等于分隔键，先到中间叶页','50 等于右分隔键，定位最右叶页'][k],['到叶子找 10，若叶项存记录地址，取正文还可能要读页。','顺着叶层指针到右侧，保留 50、52，遇见 60 就停止。','分隔值采用右子树最小键。图中叶页存的是真正要取的键。'][k]))
 }
 if(name==='optimize')return box('代数优化','两棵逻辑查询树的次序',chips(['先连再筛','选择下推'],k)+flow(k?[['筛专业','学生 100 行'],['连接 SC','只连这些学生'],['投影','保留课程号']]:[['先连接','学生 10,000 行参与'],['筛专业','保留信息安全'],['投影','保留课程号']])+note(k?'减少一侧输入':'先算出许多无关匹配','这里假设该专业有 100 人。具体耗时还要看表大小、索引和执行计划。'))
 if(name==='log'){
  let events=[['1','T1 开始'],['2','T1 写 A，10 → 20'],['3','T1 提交'],['4','T2 开始'],['5','T2 写 B，5 → 8']];let n=[2,3,5][k];
  return box('故障注入','在不同记录后断电',chips(['第 2 条后','第 3 条后','第 5 条后'],k)+rows(events.slice(0,n),n-1)+'<div class="faultline">故障发生</div>'+note(['撤销 T1','重做 T1','撤销 T2，重做 T1'][k],['A 最终为 10，B 为 5。','A 最终为 20，B 为 5。','A 最终为 20，B 从 8 恢复为 5。'][k]+' 只依据故障线以前的记录。'))
 }
 if(name==='lock')return box('锁相容矩阵','另一事务能否对同一项加锁？',chips(['已持有 S','已持有 X'],k)+table(['已有锁','申请 S','申请 X'],[['S 共享锁','可以','等待'],['X 排他锁','等待','等待']],{row:k})+note(k?'已有 X，其他读写都要等':'已有 S，还可以共享读','同一对象、不同事务，假设没有其他排队者。'))
 if(name==='serial'){
  let cyclic=k===0;
  return box('冲突优先图','换一个读操作，看看有没有环',chips(['有环样本','无环样本'],k)+'<div class="codebit">r₁(A) w₁(A) r₂(A) w₂(B) '+(cyclic?'r₁(B)':'r₃(B)')+'</div><div class="serialpic"><b>T₁</b><span>写 A → 读 A<br>⟶</span><b>T₂</b><span>写 B → 读 B<br>⟶</span><b class="'+(cyclic?'bad':'')+'">'+(cyclic?'T₁':'T₃')+'</b></div>'+note(cyclic?'回到了 T₁，有环':'拓扑序为 T₁、T₂、T₃',cyclic?'第一个和最后一个点代表同一事务。存在双向依赖，不冲突可串行化。':'图中没有回到起点的路径，冲突可串行化。'))
 }
 return ''
}
function blockAnswer(l,c){let cap=Math.floor(4000/l),n=Math.ceil(c/cap);return rows([['有效空间','4,096 − 96 = 4,000 字节'],['每块记录','⌊4000 ÷ '+l+'⌋ = '+cap+' 条'],['至少用块','⌈'+c+' ÷ '+cap+'⌉ = '+n+' 块']],2)}
function er(k){
 let a='<rect x="10" y="80" width="98" height="50" rx="3"/><text x="59" y="111">学生</text><rect x="302" y="80" width="98" height="50" rx="3"/><text x="351" y="111">课程</text>';
 if(k>=1)a+='<path d="M108 105H148M262 105H302"/><path class="bridge" d="M148 105 205 71 262 105 205 139Z"/><text x="205" y="111">选课</text><text x="126" y="95">m</text><text x="283" y="95">n</text>';
 if(k>=2){a+='<path d="M59 80V53M351 80V53M205 139V163M59 130V163M351 130V163"/>';for(let [x,y,s,key]of [[59,33,'学号',1],[351,33,'课号',1],[205,183,'成绩',0],[59,183,'姓名',0],[351,183,'课名',0]]) a+='<ellipse cx="'+x+'" cy="'+y+'" rx="47" ry="20"/><text x="'+x+'" y="'+(y+6)+'" '+(key?'text-decoration="underline"':'')+'>'+s+'</text>'}
 return '<svg class="erdiagram" role="img" aria-label="学生与课程为多对多，成绩依附选课联系" viewBox="0 0 410 218">'+a+'</svg>'+(k===3?'<div class="codebit">SC(<u>Sno, Cno</u>, Grade)</div>':'')
}
function closure(root,op){
 let pick=s=>root.querySelector(s);
 if(op==='other'){
   const other=pick('[data-u]').value==='ABCD';
   pick('[data-u]').value=other?'ABCDEG':'ABCD';pick('[data-f]').value=other?'AC→B, CB→D, A→BE, E→GC':'A→B, B→A, C→D';pick('[data-s]').value=other?'A':'C';root.dataset.step='0';op='init';
 }
 const strip=s=>s.toUpperCase().replace(/[\s{}]/g,'');
 const u=strip(pick('[data-u]').value),sx=strip(pick('[data-s]').value),rules=strip(pick('[data-f]').value).replace(/->/g,'→').split(/[,，;；]/).filter(Boolean).map(s=>s.split('→'));
 const valid=s=>/^[A-Z]+$/.test(s)&&[...s].every(c=>u.includes(c));
 if(!valid(u)||u.length>10||new Set(u).size!==u.length||!valid(sx)||!rules.length||rules.some(r=>r.length!==2||!r.every(valid))||rules.length>40){pick('[data-answer]').innerHTML=note('检查输入格式','用 1～10 个不同的英文字母表示全集，开始集合至少填一个属性。各依赖用逗号分开，左右都是全集中的属性。');return}
 const contains=(a,x)=>[...x].every(k=>a.includes(k)),order=x=>[...u].filter(k=>x.includes(k)).join('');
 function run(x){let v=order(x),trace=[['初始',v||'∅']],added=true;while(added){added=false;for(const [l,r]of rules) if(contains(v,l)&&!contains(v,r)){v=order(v+r);trace.push([l+'→'+r,v]);added=true;break}}return [v,trace]}
 const [full,tr]=run(sx),idx=op==='init'?0:op==='all'?tr.length-1:Math.min(tr.length-1,Number(root.dataset.step||0)+1);root.dataset.step=idx;
 let res=cells([...u],[...tr[idx][1]])+rows(tr.slice(0,idx+1),idx);
 if(idx===tr.length-1){
  const keys=[];let subsets=Array.from({length:2**u.length},(_,i)=>[...u].filter((_,j)=>i&(1<<j)).join('')).sort((a,b)=>a.length-b.length);
  for(let x of subsets){if(keys.some(a=>contains(x,a)))continue;if(run(x)[0]===u)keys.push(x)}
  res+=note(sx+'⁺ = '+full+'，'+(full===u?(keys.includes(order(sx))?'是候选码':'是超码但不最小'):'不能决定全集'),'全部候选码为 '+keys.join('、')+'。从小到大检查属性组合，略过已有码的严格超集。');
 }else res+=note('还可以继续','试一试哪条规则的左部已经在绿色集合里，右部还有新属性。');
 pick('[data-answer]').innerHTML=res
}
g.Diagrams={demo,er,table,joinSample,schemaView,closure,blockAnswer}
})(globalThis);
