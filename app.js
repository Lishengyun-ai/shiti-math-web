import {download,word} from './export.js'
const {topics,levels,today,add,id,newItem,mark,correct,infer,variant,original,stats,rate,paper,submit}=MathBook
const $=s=>document.querySelector(s), dialog=$('dialog')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const paths={
 home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',paper:'M5 2h10l5 5v15H5Z M14 2v6h6M9 12h7M9 16h5',chart:'M3 21V10h4v11zm7 0V4h4v17zm7 0V8h4v13Z',
 camera:'M2 7h5l2-3h6l2 3h5v13H2Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',next:'m9 5 7 7-7 7',arrow:'M3 12h17m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',plus:'M12 4v16M4 12h16',close:'m5 5 14 14M5 19 19 5',check:'m4 12 5 5L20 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',user:'M17 8A5 5 0 1 1 7 8a5 5 0 1 1 10 0M3 21a9 7 0 0 1 18 0',calendar:'M3 5h18v16H3zM7 2v6M17 2v6M3 11h18',spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6',review:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l4 2',edit:'m4 16 13-13 4 4L8 20l-5 1Z M14 6l4 4',target:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4m0 4L22 2m-5 0v5h5'}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const btn=(action,label,cls='',value='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" data-v="'+esc(value)+'">'+label+'</button>'
const options=(arr,v)=>arr.map((s,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+esc(s)+'</option>').join('')
const key='shiti-v1'
const {course,courses}=MathBook
function courseSelect(profile,field){
 const idx=courses.indexOf(course(profile))
 return '<select aria-label="版本与年级" name="'+field+'">'+options(courses.map(c=>c.label),idx)+'</select>'
}
function courseBar(){
 return '<div class="courseBar"><b>数学版本</b>'+courseSelect(s,'currentCourse')+'<small>'+(course(s).edition==='sh'?'上海版 · 五年制小学':'全国版 · 六年制小学')+'　切换保留错题与进度</small></div>'
}
const student=(name,grade,edition='cn')=>({id:id(),name,grade,edition,items:[],papers:[]})
function demo(){
 const s=student('小禾','四年级')
 s.demo=true
 s.items=[
 ['36 + 64 ÷ 8 × 3 = ?',0,'60','先算 64 ÷ 8 × 3 = 24，再算 36 + 24 = 60。',1],
 ['一个长方形的周长是 48 厘米，长是 15 厘米，宽是多少厘米？',3,'9','长与宽的和是 48 ÷ 2 = 24，宽是 24 − 15 = 9（厘米）。',1],
 ['3/8 + 1/4 = ?',1,'5/8','把 1/4 化成 2/8，再将两个分子相加。',0],
 ['从 8 时 45 分到 10 时 20 分，经过多少分钟？',5,'95','到 9 时有 15 分钟，再加 1 小时 20 分钟。',1],
 ['小林的书是小贝的 3 倍，两人共 48 本。小林有多少本？',4,'36','共 4 份，每份 12 本，小林有 3 份。',2],
 ['5.6 − 2.38 = ?',2,'3.22','将 5.6 写成 5.60，对齐小数点相减。',0],
 ['25 × 16 × 4 = ?',0,'1600','先算 25 × 4，再乘 16。',0],
 ['正方形的周长为 32 米，面积是多少平方米？',3,'64','边长是 32 ÷ 4 = 8 米。面积是 8 × 8 平方米。',1],
 ['2 米 8 厘米等于多少厘米？',6,'208','2 米是 200 厘米，再加 8 厘米。',0]
 ].map(([text,t,answer,explain,level],i)=>{
    const q=newItem({text,topic:topics[t],answer,explain,level,type:text.endsWith('?')?'计算题':'应用题'},add(today(),-[1,3,5,6,7,9,15,26,34][i]))
    if(i===1||i===2)mark(q,false,add(today(),-1))
    if(i>=5)for(const gap of [[8,3],[14,9,1],[25,20,12],[33,28,20,5]][i-5])mark(q,true,add(today(),-gap))
    return q
 })
 s.sampleHistory=s.items.flatMap(q=>q.history.map(x=>({...x,topic:q.topic})))
 return s
}
let db=JSON.parse(localStorage.getItem(key)||'null')||{students:[demo()],index:0}
let s=db.students[db.index],teacher=false,page='home',filter='',status='全部',search='',quiz,preview,ai=false
fetch('/config.json').then(r=>r.json()).then(c=>ai=c.ai).catch(()=>{})
const approved=()=>s.items.filter(q=>!q.pending)
const due=()=>approved().filter(q=>q.due<=today()).sort((a,b)=>a.due.localeCompare(b.due)||b.miss-a.miss)
const state=q=>q.pending?'待审核':q.due<=today()?'待复习':q.stage===4?'已掌握':'巩固中'
let timer
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',3200)}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db))}
 catch{alert('设备空间不足，修改未保存。请立即备份。')}
}
function modal(title,body){
 dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close',ic('close'),'plain')+'</div>'+body
 dialog.showModal()
 dialog.scrollTop=0
}
const empty=t=>'<div class="empty">'+esc(t)+'</div>'
function heading(title,act=''){return '<div class="row title"><h1>'+esc(title)+'</h1>'+act+'</div>'}
function badge(q){
 return '<span class="badge b'+topics.indexOf(q.topic)+'">'+esc(q.topic)+'</span>'
}
function rows(qs){
 return qs.map(q=>btn('detail',`<div class="grow"><div class="meta">${badge(q)}<small>${levels[q.level]} · ${esc(q.type)}</small></div><strong>${esc(q.text)}</strong></div><div class="end"><span class="state ${state(q)==='待复习'?'orange':''}">${state(q)}</span><small>${q.miss} 次出错</small></div>${ic('next')}`,'qrow',q.id)).join('')||empty('这里还没有题目')
}
function map(limit){
 return stats(approved()).slice(0,limit).map(t=>`<div class="skill"><div class="row"><b>${esc(t.topic)}</b><b>${t.mastery}%</b></div><progress value="${t.mastery}" max="100"></progress>${limit>5?'<small>收录 '+t.count+' 题 · 累计出错 '+t.miss+' 次 · 训练正确率 '+t.accuracy+'</small>':''}</div>`).join('')||empty('录入错题后查看掌握度')
}
const all=()=>[...(s.sampleHistory||[]),...s.papers.flatMap(p=>p.results?.map((r,i)=>({...r,day:p.completed,topic:p.questions[i].topic}))||[])]
const panel=(title,content,link='',cls='')=>'<section class="card '+cls+'"><div class="row"><h2>'+title+'</h2>'+link+'</div>'+content+'</section>'
function home(){
 const n=due().length,a=all(),date=new Date(today()+'T00:00:00Z'),d=date.getUTCDay()
 const pending=s.items.filter(q=>q.pending).length
 const open=s.papers.filter(x=>!x.results && x.published)
 const shortcut=(k,title,caption,act,cls)=>btn(act,`<span class="tile ${cls}">${ic(k)}</span><div class="grow"><h3>${title}</h3><small>${caption}</small></div>${ic('next')}`,'shortcut card')
 return `<div class="row welcome"><h1>${teacher?'教学工作台':'你好，'+esc(s.name)+'！'}${s.demo?'<span class="demo">示例学员</span>':''}</h1><small>${ic('calendar')}${date.getUTCMonth()+1}月${date.getUTCDate()}日 · 星期${'日一二三四五六'[d]}</small></div>
 <div class="appActions">${courseBar()}${btn('installGuide',installed()?'离线设置':'安装 App','installLink')}</div><div class="grid top"><section class="hero"><div class="label">${ic('review')} ${teacher?'学员复习计划':'今日复习'}</div>
 <h2>${n?'还有 <em>'+n+'</em> 道题待复习':'今天的复习已完成'}</h2>
 <p>${n?'涉及 '+new Set(due().map(q=>q.topic)).size+' 个知识点，预计 '+2*Math.min(n,10)+' 分钟'+(n>10?'（先练 10 题）':''):'下次复习会按答题情况自动安排'}</p>
 ${btn(n?'review':'add',(n?'开始复习':'录入错题')+ic('arrow'),'primary heroBtn')}
 <img src="hero.svg" alt=""></section>
 <aside>${teacher?shortcut('user','学员管理',db.students.length+' 名学员 · 切换档案','profile','mint'):shortcut('camera','拍照录题','拍照识别或手动输入','add','mint')}
 ${teacher?shortcut('check','错题审核',pending+' 道题待审核','pending','gold'):shortcut('paper','智能组卷','按薄弱知识点出题','papers','gold')}</aside></div>
 ${open.map(p=>btn('view','待完成作业 · '+esc(p.title)+ic('next'),'assignment',p.id)).join('')}
 <div class="strip card">${[['book',s.items.length,'收录错题'],['target',rate(a),'训练正确率'],['check',approved().filter(q=>q.stage===4).length,'已掌握'],['calendar',new Set(a.map(x=>x.day)).size,'累计训练天数']].map(([k,v,t],i)=>'<div><span class="tile t'+i+'">'+ic(k)+'</span><div><strong>'+v+'</strong><small>'+t+'</small></div></div>').join('')}</div>
 <div class="grid">${panel('最近错题',rows(s.items.slice(0,4)),btn('book','查看全部'+ic('next'),'link'))}
 ${panel('知识点掌握度',map(5),btn('chart','学习报告'+ic('next'),'link'))}</div>`
}
function filtered(){
 return s.items.filter(q=>(!filter||q.topic===filter)&&(status==='全部'||state(q)===status)&&q.text.includes(search))
}
function book(){
 return heading('我的错题本',btn('add',ic('plus')+'录入错题','primary'))+`<section class="card">
 <div class="tools"><input id="search" placeholder="搜索题目" value="${esc(search)}"><select id="topic">${options(['全部知识点',...topics],topics.indexOf(filter)+1)}</select></div>
 <div class="tabs">${['全部','待复习','巩固中','已掌握','待审核'].map(v=>btn('filter',v,v===status?'active':'plain',v)).join('')}</div>
 <div id="rows">${rows(filtered())}</div></section>`
}
function report(){
 const a=all(),week=a.filter(r=>r.day>=add(today(),-6)),prev=a.filter(r=>r.day>=add(today(),-13)&&r.day<add(today(),-6))
 const days=Array.from({length:7},(_,i)=>add(today(),i-6)),max=Math.max(1,...days.map(d=>a.filter(r=>r.day===d).length))
 const graph=days.map(d=>{
  const count=a.filter(r=>r.day===d).length
  return '<div>'+count+'<i style="height:'+Math.max(2,120*count/max)+'px"></i><small>'+d.slice(5)+'</small></div>'
 }).join('')
 return heading('学习报告',btn('profile',esc(s.name)+ic('down'),'outline'))+'<div class="grid"><div>'+panel('近 7 天训练量','<div class="graph">'+graph+'</div><p>共练习 '+week.length+' 题 · 正确率 '+rate(week)+' · 前 7 天 '+rate(prev)+'</p>')+panel('反复出错',rows(approved().filter(q=>q.miss>1).sort((a,b)=>b.miss-a.miss)))+'</div>'+panel('知识漏洞地图','<p>按每题通过的复习阶段取平均值。通过四轮后仍会每月抽查。</p>'+map(99))+'</div>'
}
let promptEvent
const installed=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
let offline='正在准备离线练习…'
function setOfflineStatus(text){
 offline=text
 const line=$('#offlineStatus')
 if(line)line.textContent=text
}
function installGuide(){
 const apple='<h3>iPhone / iPad</h3><p>用 Safari 打开本站，点「共享」→「添加到主屏幕」，如有「作为网页 App 打开」请开启，然后点「添加」。</p>'
 const android='<h3>安卓手机</h3><p>用 Chrome 打开本站，点右上角菜单 →「添加到主屏幕」→「安装」。微信内请先选「在浏览器打开」。</p>'
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)
 const guide=installed()?'':(promptEvent?btn('promptInstall','安装到此设备','primary'):'')+
 '<p>已有记录请先在「学员与备份」导出。安装后若未显示，可导入恢复。</p>'+(ios?apple+android:android+apple)
 modal(installed()?'离线设置':'安装拾题','<div class="installInfo"><img width="64" height="64" src="/icon-192.png" alt=""><div><h3>拾题 · 数学错题本</h3><small id="offlineStatus">'+offline+'</small></div></div>'+guide+
 '<hr><h3>离线拍照识别</h3><p>离线练习就绪后，手动录题、复习和组卷都能断网使用。离线拍照需提前下载约 14 MB 的识别组件。</p><div class="tools">'+btn('prepareOCR','下载识别组件','outline')+btn('profile','学员与备份','link')+'</div>')
}
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();promptEvent=e
 if(dialog.open&&$('#offlineStatus'))installGuide()
})
window.addEventListener('appinstalled',()=>{promptEvent=null;dialog.close();toast('已添加拾题')})
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
  const next=reg.installing
  next?.addEventListener('statechange',()=>{
   if(next.state==='redundant'&&!reg.active)setOfflineStatus('缓存失败，请联网重试')
   if(next.state==='installed'&&navigator.serviceWorker.controller)toast('新版已就绪，关闭所有拾题窗口后重新打开即可更新')
  })
  return navigator.serviceWorker.ready
 }).then(()=>setOfflineStatus('离线练习已就绪')).catch(()=>setOfflineStatus('离线准备失败，请联网后重试'))
}else setOfflineStatus('当前浏览器不支持离线模式')
function prepareOCR(b){
 const worker=navigator.serviceWorker?.controller
 if(!worker){b.textContent='请等待离线练习就绪再试';return}
 b.disabled=true;b.textContent='正在下载…'
 const channel=new MessageChannel()
 const done=ok=>{channel.port1.close();b.disabled=ok;b.textContent=ok?'离线识别已就绪':'下载失败，点此重试'}
 const timeout=setTimeout(()=>done(false),90000)
 channel.port1.onmessage=ev=>{clearTimeout(timeout);done(ev.data)}
 worker.postMessage('cache-ocr',[channel.port2])
}
function render(){
 const nav=[['home',teacher?'工作台':'首页'],['book','错题本'],['paper','智能组卷'],['chart',teacher?'学情分析':'学习报告']]
 $('header').innerHTML=`<div class="bar">${btn('home','<img src="logo.svg" alt="">拾题','brand')}<nav>${nav.map(([k,t])=>btn(k,ic(k)+t,page===k?'chosen':'plain')).join('')}</nav><div class="account">${btn('role',(teacher?'教师端':'学员端')+ic('down'),'role')}${btn('profile','<span class="avatar">'+esc(s.name[0])+'</span><b>'+esc(s.name)+'</b>'+ic('down'),'plain')}</div></div>`
 $('main').innerHTML=({home,book,chart:report,paper:papers,quiz:training,preview:sheet})[page]()+'<footer>仅保存在本机浏览器 · '+btn('profile','学员与备份','link')+'</footer>'
}
function go(next){
 dialog.close()
 page=next
 render()
 window.scrollTo(0,0)
}
function profile(){
 modal('学员与数据',`<p>切换当前档案。示例学员包含模拟记录，建议新建昵称开始练习。</p>
 ${db.students.map((x,i)=>btn('switch',esc(x.name)+' · '+course(x).label+(x.demo?'（示例）':'')+(s===x?ic('check'):''),'choice',i)).join('')}
 <form id="create"><label>新学员昵称<input required maxlength="12" name="name" placeholder="请勿填写真实姓名"></label><label>版本与年级${courseSelect(s,"newCourse")}</label><button class="primary">新建并切换</button></form>
 <hr><h3>本机数据</h3><p>清理浏览器或换设备前请先备份。备份含当前学员的题目与记录，请妥善保管。角色切换仅用于体验，不具备账号隔离。</p><div class="tools">${btn('backup','备份当前学员','outline')}${btn('restore','导入文件','outline')}${btn('remove','删除当前档案','danger')}</div>`)
}
function detail(q){
 modal(q.pending?'待审核错题':'错题详情',`<p>${badge(q)} · ${esc(q.type)} · ${levels[q.level]}</p><h3>${esc(q.text)}</h3><div class="note">参考答案　${esc(q.answer)||'待补充'}<p>${esc(q.explain)||'暂无解析'}</p></div>
 <p>出错 ${q.miss} 次 · ${q.pending?'等待教师确认':'下次复习 '+esc(q.due)}</p>
 <div class="tools">${!q.pending?btn('single','练原题','primary',q.id)+btn('similar','举一反三','outline',q.id):''}${teacher||!q.pending?btn('edit',q.pending?'审核编辑':'修改','outline',q.id):'请切换至教师端审核'}</div>
 <h3>复习记录</h3>${q.history.slice().reverse().map(h=>'<p>'+esc(h.day)+'　'+(h.ok?'答对':'答错')+'　'+esc(h.input)+'</p>').join('')||empty('暂无训练记录')}`)
}
let worker
async function ocr(file,form){
 const out=form.querySelector('output')
 out.textContent='正在本机识别，首次使用需要下载中文模型…'
 try{
  if(file.size>15000000)throw Error()
  const image=await createImageBitmap(file)
  const canvas=document.createElement('canvas'),scale=Math.min(1,1900/Math.max(image.width,image.height))
  canvas.width=image.width*scale;canvas.height=image.height*scale
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close()
  form.querySelector('.photo').replaceChildren(canvas)
  const lib=location.origin+'/lib'
  worker??=Tesseract.createWorker('chi_sim',1,{workerPath:lib+'/worker.min.js',workerBlobURL:false,corePath:lib,langPath:lib})
  const r=await (await worker).recognize(canvas)
  const raw=r.data.text.replace(/\s/g,'').slice(0,600)
  const text=MathBook.repairDivision(raw,ctx.getImageData(0,0,canvas.width,canvas.height))
  if(!text)throw Error()
  form.elements.text.value=text
  fill(form,infer(text))
  out.textContent='请核对识别结果，特别是分数、括号和运算符。'
 }catch{worker=null;out.textContent='未能识别。请裁剪为单道清晰印刷题，或手动输入。'}
}
function fill(f,q){
 const fields=f.elements
 fields.topic.value=topics.indexOf(q.topic)
 for(const k of ['text','type','level','answer','explain'])if(q[k]!=null)fields[k].value=q[k]
 if(!q.answer){fields.answer.value='';fields.explain.value=q.explain||''}
}
async function analyze(text,level){
 if(!confirm('仅发送题目文字到配置的模型服务，请确认已去除个人信息并获得授权。'))return
 const code=prompt('请输入模型访问码')
 if(!code)return
 const r=await fetch('/api/analyze',{method:'POST',headers:{Authorization:'Bearer '+code,'Content-Type':'application/json'},body:JSON.stringify({text,level})})
 if(!r.ok)throw Error()
 return r.json()
}
function edit(q){
 const f=q||{topic:topics[0],type:'计算题',level:0}
 modal(q?'编辑错题':'录入错题',`<form id="edit" data-id="${q?.id||''}">
 <div class="photo"></div><label class="upload">${ic('camera')}拍照或选择照片<input type="file" accept="image/*" id="file" hidden></label>
 <small>照片只在本机识别。请仅拍一道题，避开姓名和人脸。</small>
 <output></output><label>题目<textarea name="text" maxlength="600" required placeholder="例如 36 + 64 ÷ 8 = ?">${esc(f.text)}</textarea></label>
 <div class="tools">${btn('infer','自动分析算式','outline')}${ai?btn('ai','AI 分析','outline'):''}</div>
 <div class="tools"><label>知识点<select name="topic">${options(topics,topics.indexOf(f.topic))}</select></label><label>难度<select name="level">${options(levels,f.level)}</select></label></div>
 <label>题型<input name="type" maxlength="24" required value="${esc(f.type)}"></label>
 <label>参考答案<input name="answer" maxlength="80" placeholder="数字不带单位，分数用 /" value="${esc(f.answer)}"></label>
 <label>解析<textarea name="explain" maxlength="600">${esc(f.explain)}</textarea></label>
 <div class="tools"><button class="primary">${teacher?'审核通过并入库':'保存并安排复习'}</button>${!teacher?'<button class="outline" value="pending">提交教师审核</button>':''}</div></form>`)
}

const kinds=['每日训练卷','每周训练卷','专项训练卷','自定义试卷']
let kind=0
function papers(){
 return heading('智能组卷',btn('restore','导入作业或成绩','outline'))+
 courseBar()+panel('生成新试卷',`<p>优先选择到期和反复出错的题目。使用本地题型模板，按知识点生成不同情境和解法的练习。</p>
 <div class="tabs">${kinds.map((k,i)=>btn('kind',k,i===kind?'active':'plain',i)).join('')}</div>
 <form id="generate"><div class="tools"><label>知识点<select name="topic">${options(['全部知识点',...topics],kind===2?topics.indexOf(approved()[0]?.topic)+1:0)}</select></label>
 <label>难度<select name="level">${options(['自适应',...levels],0)}</select></label>
 <label>题量<input name="count" type="number" min="1" max="30" value="${[5,12,6,10][kind]}" required></label></div>
 ${kind===3?'<label>试卷名称<input name="name" maxlength="30" placeholder="自定义试卷"></label>':''}
 <button class="primary">${ic('spark')}生成试卷</button></form>`)+panel('历史试卷',s.papers.map(p=>btn('view','<div class="grow"><h3>'+esc(p.title)+'</h3><small>'+esc(p.day)+' · '+p.questions.length+' 题</small></div>'+(p.results?rate(p.results):p.published?'已发布':'待完成')+ic('next'),'qrow',p.id)).join('')||empty('生成的试卷会保存到当前学员档案'))
}
function make(title,questions,published=false){
 const p={id:id(),title:course(s).label+' · '+title,edition:course(s).edition,grade:course(s).grade,questions,day:today(),published}
 s.papers.unshift(p);save();return p
}
function sheet(){
 const p=preview,keys=p.keys===true
 return heading(p.title,btn('paper','返回组卷','outline'))+
 `<div class="tools noPrint">${!p.results?btn('start','在线答题','primary')+(teacher?btn('grade','纸卷批改','outline')+(!p.published?btn('publish','发布作业','outline'):''):''):''}
 ${btn('keys',keys?'查看试题':'答案与解析','outline')}${btn('word','导出 Word','outline')}${btn('print','打印 / 另存 PDF','outline')}
 ${btn('transfer',p.results?'导出成绩':'导出作业','outline')}</div>
 <section class="card sheet"><h2>${keys?'参考答案与解析':'姓名 __________　日期 __________'}</h2>
 ${p.results?'<p class="noPrint">答对 '+p.results.filter(x=>x.ok).length+' / '+p.questions.length+' 题 · 正确率 '+rate(p.results)+'</p>':''}
 ${p.questions.map((q,i)=>'<article><b>'+(i+1)+'. '+esc(q.text)+'</b>'+(keys?'<div class="note">答案　'+esc(q.answer)+'<p>'+esc(q.explain||'暂无解析')+'</p></div>':'')+(p.results?'<p class="noPrint">'+(p.results[i].ok?'✓ 正确':'× 错误')+'　'+esc(p.results[i].input)+'</p>':'')+'</article>').join('')}</section>`
}
function training(){
 const {p,step,results}=quiz
 if(step===p.questions.length){
  return '<section class="card center"><span class="tile mint">'+ic('check')+'</span><h1>本轮训练完成</h1><h2>答对 '+results.filter(x=>x.ok).length+' / '+step+' 题</h2><p>'+(results.some(x=>!x.ok)?'错题已安排到明天复习。':'已更新复习计划。')+'</p><div class="tools">'+btn('home','返回首页','primary')+btn('view','查看解析','outline',p.id)+'</div></section>'
 }
 const q=p.questions[step],r=results[step]
 return `<section class="card train"><div class="row"><h2>${esc(p.title)}</h2><b>${step+1} / ${p.questions.length}</b></div><progress value="${results.length}" max="${p.questions.length}"></progress><div>${badge(q)}　${levels[q.level]}</div><h1>${esc(q.text)}</h1>
 ${!r?'<form id="answer"><input autocomplete="off" name="input" required maxlength="80" placeholder="请输入答案，数字不带单位，分数用 /"><button class="primary">提交答案</button></form>':
 '<div class="note '+(r.ok?'':'wrong')+'"><h3>'+(r.ok?'答对了！':'再看一下解题思路')+'</h3><p>你的答案　'+esc(r.input)+'　正确答案　'+esc(q.answer)+'</p>'+esc(q.explain)+'</div>'+btn('next',step===p.questions.length-1?'完成训练':'下一题'+ic('arrow'),'primary')}
 </section>`
}
function start(p){
 quiz={p,step:0,results:[]}
 go('quiz')
}
function finish(p,results){
 if(p.results)return
 submit(s.items,p.questions,results)
 p.results=results;p.completed=today()
 save()
}
function json(name,obj){download(name+'.json',new Blob([JSON.stringify(obj)],{type:'application/json'}))}
function valid(q){
 return q&&topics.includes(q.topic)&&Number.isInteger(q.level)&&!!levels[q.level]&&['type','text','answer','explain'].every(k=>typeof q[k]==='string'&&q[k].length<=600)&&q.text.trim()&&(q.pending||q.answer.trim())
}
const validId=x=>typeof x==='string'&&/^[a-z0-9]{4,40}$/.test(x)
const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)
const validResults=(rs,n)=>Array.isArray(rs)&&rs.length===n&&rs.every(r=>typeof r.ok==='boolean'&&typeof r.input==='string')
const validPaper=p=>validId(p.id)&&validDay(p.day)&&typeof p.title==='string'&&Array.isArray(p.questions)&&p.questions.length>0&&p.questions.every(q=>valid(q)&&!q.pending)&&(!p.results||validResults(p.results,p.questions.length))
async function restore(file){
 if(!file)return
 try{
  if(file.size>6000000)throw Error()
  const data=JSON.parse(await file.text()),x=data.student
  if(data.kind==='backup'&&(!x.sampleHistory||Array.isArray(x.sampleHistory)&&x.sampleHistory.every(h=>validDay(h.day)&&typeof h.ok==='boolean'))&&validId(x.id)&&typeof x.grade==='string'&&typeof x.name==='string'&&x.name.trim()&&x.items.every(q=>valid(q)&&validId(q.id)&&validDay(q.created)&&validDay(q.due)&&Number.isInteger(q.stage)&&q.stage>=0&&q.stage<=4&&Number.isInteger(q.miss)&&q.history.every(r=>validDay(r.day)&&typeof r.ok==='boolean'))&&x.papers.every(validPaper)){
    if(!confirm('为 '+x.name+' 恢复一份独立档案？现有记录将保留。'))return
    x.id=id();db.index=db.students.push(x)-1;s=x;save();go('home');return
  }
  if(data.kind==='assignment'&&validPaper(data.paper)&&!data.paper.results){
    if(s.papers.some(p=>p.id===data.paper.id))return toast('已经导入这份作业')
    if(!confirm('给 '+s.name+' 导入作业？'))return
    preview=data.paper;preview.published=true;preview.keys=false;s.papers.unshift(preview);save();go('preview');return
  }
  if(data.kind==='results'){
    const p=s.papers.find(p=>p.id===data.id)
    if(!p||p.results)return toast('当前档案没有对应的待完成试卷')
    if(!validResults(data.results,p.questions.length))throw Error()
    if(!confirm('将成绩计入 '+s.name+' 的训练记录？'))return
    finish(p,data.results.map((r,i)=>({input:r.input,ok:correct(r.input,p.questions[i].answer)})))
    preview=p;go('preview');return
  }
  throw Error()
 }catch{toast('文件格式不正确或过大，请选择拾题导出的文件')}
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.name==='currentCourse'){
   const {edition,grade,label}=courses[el.value]
   s.edition=edition;s.grade=grade;save()
   const hint=el.closest('.courseBar').querySelector('small')
   hint.textContent=(edition==='sh'?'上海版 · 五年制小学':'全国版 · 六年制小学')+'　切换保留错题与进度'
   toast('已切换为 '+label)
 }
 if(el.id==='file'&&el.files[0])ocr(el.files[0],el.form)
 if(el.id==='topic'){filter=topics[el.value-1]||'';$('#rows').innerHTML=rows(filtered())}
})
document.addEventListener('input',e=>{
 if(e.target.name==='text'&&e.target.form?.id==='edit'&&e.target.form.elements.answer.value){
   e.target.form.querySelector('output').textContent='题目已修改，请重新核对参考答案。'
 }
 if(e.target.id==='search'){search=e.target.value.trim();$('#rows').innerHTML=rows(filtered())}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 const {act,v}=b.dataset,q=s.items.find(x=>x.id===v)
 if(page==='quiz'&&quiz.step<quiz.p.questions.length&&!['next','close'].includes(act)&&!confirm('离开后本轮未完成的答案不会保存，是否退出？'))return
 switch(act){
 case 'home':case 'chart':case 'paper':case 'book':
  filter=search='';status='全部';go(act);break
 case 'pending':filter=search='';status='待审核';go('book');break
 case 'papers':go('paper');break
 case 'filter':status=v;render();break
 case 'close':dialog.close();break
 case 'role':modal('切换角色',btn('student','学员端 · 家长与学生共用','choice')+btn('teacher','教师端 · 审核、布置与批改','choice')+'<p>本机试用，切换角色不会切换学员。</p>');break
 case 'teacher':case 'student':teacher=act==='teacher';go('home');break
 case 'installGuide':installGuide();break
 case 'promptInstall':{
   const event=promptEvent
   if(!event)return installGuide()
   promptEvent=null
   try{await event.prompt();await event.userChoice}catch{}
   if(dialog.open)installGuide()
   break
 }
 case 'prepareOCR':prepareOCR(b);break
 case 'profile':profile();break
 case 'switch':db.index=+v;s=db.students[db.index];save();go('home');break
 case 'backup':json('拾题-'+today()+'.backup',{kind:'backup',student:s});break
 case 'restore':{
  const input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=()=>restore(input.files[0]);input.click();break
 }
 case 'remove':
  if(confirm('永久删除 '+s.name+' 在本机的全部记录？请先做好备份。')){
    db.students.splice(db.index,1);if(!db.students.length)db.students.push(student('学员','一年级'))
    db.index=0;s=db.students[0];save();go('home')
  }break
 case 'add':edit();break
 case 'edit':edit(q);break
 case 'detail':detail(q);break
 case 'infer':case 'ai':{
  const f=b.form,t=f.elements.text.value.trim(),out=f.querySelector('output')
  if(!t){out.textContent='请先输入题目';break}
  try{
    const fields=act==='ai'?await analyze(t):infer(t)
    if(!fields)break
    fill(f,fields)
    out.textContent=fields.answer?'已生成参考答案，请核对后保存。':'请补充答案与解析，本地自动求解仅支持常见算式。'
  }catch{out.textContent='模型调用失败，请检查访问码或手动填写。'}
  break
 }
 case 'review':start(make('每日复习',due().slice(0,10).map(original)));break
 case 'single':start(make('原题练习',[original(q)]));break
 case 'similar':modal('举一反三','<p>'+course(s).label+'，按「'+esc(q.topic)+'」的题型模板生成一道新练习。</p>'+levels.map((l,i)=>btn('variant',l+ic('next'),'choice',q.id+':'+i)).join('')+(ai?btn('aiVariant','AI 生成变式','outline',q.id):''));break
 case 'aiVariant':try{const a=await analyze(q.text,1);if(a)edit(a)}catch{alert('模型调用失败')};break
 case 'variant':{
  const [qid,lev]=v.split(':'),item=variant(s.items.find(x=>x.id===qid),+lev,s)
  if(item.original){alert('该知识点暂时只能练习原题。');break}
  start(make('举一反三',[item]));break
 }
 case 'kind':kind=+v;render();break
 case 'view':preview=s.papers.find(p=>p.id===v);preview.keys=!!preview.results;go('preview');break
 case 'start':start(preview);break
 case 'next':quiz.step++;if(quiz.step===quiz.p.questions.length)finish(quiz.p,quiz.results);go('quiz');break
 case 'keys':preview.keys=!preview.keys;render();break
 case 'publish':preview.published=true;save();render();toast('已发布到本机学员端，可导出作业给其他设备');break
 case 'transfer':{
  const p=preview
  if(p.results?.some(r=>r.input==='纸卷批改')){toast('纸卷批改记录请通过学员备份迁移');break}
  if(p.results)json('成绩-'+today(),{kind:'results',id:p.id,results:p.results})
  else json('作业-'+today(),{kind:'assignment',paper:{...p,keys:false}})
  break
 }
 case 'word':word(preview.title,preview.questions,preview.keys);break
 case 'print':window.print();break
 case 'grade':modal('纸卷批改','<form id="grade"><p>逐题标记，提交后计入该学员记录。</p>'+preview.questions.map((item,i)=>'<label>'+(i+1)+'. '+esc(item.text)+'　答案 '+esc(item.answer)+'<select name="'+i+'" required><option value="">请选择</option><option value="1">正确</option><option value="0">错误</option></select></label>').join('')+'<button class="primary">提交批改</button></form>');break
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target,d=Object.fromEntries(new FormData(f))
 for(const k in d)if(typeof d[k]==='string')d[k]=d[k].trim()
 switch(f.id){
 case 'create':
  if(!d.name)return alert('请填写昵称')
  s=student(d.name,courses[d.newCourse].grade,courses[d.newCourse].edition);db.index=db.students.push(s)-1;save();go('home');break
 case 'edit':{
   const pending=e.submitter?.value==='pending'
   const fields={text:d.text,answer:d.answer,explain:d.explain,level:+d.level,type:d.type,topic:topics[d.topic],pending}
   if(!valid(fields)||!d.type)return alert('请填写题目、题型和参考答案，或提交教师审核。')
   const q=s.items.find(q=>q.id===f.dataset.id)
   if(q)Object.assign(q,fields)
   else s.items.unshift(newItem(fields))
   save();search=filter='';status='全部';go('book');toast(pending?'已提交审核':'已保存到错题本');break
 }
 case 'generate':{
  if(kind===2&&d.topic==='0')return toast('专项训练需要选择知识点')
  const items=paper(s.items,+d.count,topics[d.topic-1],d.level-1,today(),s)
  if(!items.length)return toast('该范围还没有已通过的错题，请先录入')
  preview=make(d.name||kinds[kind],items);go('preview')
  if(items.length<+d.count)toast('已去除重复题，实际生成 '+items.length+' 题')
  break
 }
 case 'answer':
  if(!d.input||quiz.results[quiz.step])return
  quiz.results.push({input:d.input,ok:correct(d.input,quiz.p.questions[quiz.step].answer)})
  render();break
 case 'grade':finish(preview,preview.questions.map((_,i)=>({ok:d[i]==='1',input:'纸卷批改'})));preview.keys=true;go('preview');break
 }
})
render()
