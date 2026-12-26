// 浏览器和微信小程序共用的纯逻辑。日期按北京时间的自然日计算。
const MathBook = (() => {
  const topics = ['四则运算','分数运算','小数运算','周长与面积','倍数关系','时间计算','单位换算','其他']
  const levels = ['基础','变式','进阶']
  const today = () => new Date(Date.now()+28800000).toISOString().slice(0,10)
  const add = (day,n) => new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10)
  const id = () => Date.now().toString(36)+Math.random().toString(36).slice(2,11)
  function newItem(fields, day=today()){
    return {...fields,id:id(),created:day,due:add(day,1),stage:0,miss:1,history:[]}
  }
  function mark(q,ok,day=today(),input=''){
    q.history.push({day,ok,input})
    if(!ok){
      q.miss++
      q.stage=0
      q.due=add(day,1)
    }else if(day>=q.due){
      // 第 2、7、15、30 天，之后每隔 30 天抽查。提前练习不跨级。
      q.due=add(day,[5,8,15,30,30][q.stage])
      q.stage=Math.min(4,q.stage+1)
    }
  }
  function clean(s){
    return String(s).trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
      .replace(/[\s,，]/g,c=>c.trim()?'，':'').replace(/[／÷]/g,'/').replace(/。/g,'.').replace(/[－−]/g,'-').replace(/％/g,'%')
  }
  function number(s){
    if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/\d+|%)?$/.test(s)) return NaN
    const [a,b]=s.replace('%','').split('/')
    return Number(a)/(s.endsWith('%')?100:Number(b??1))
  }
  function correct(input,answer){
    const a=clean(input), b=clean(answer)
    if(!a||!b)return false
    return a===b || Math.abs(number(a)-number(b))<1e-10
  }
  function infer(raw){
    const s=clean(raw).replace(/[×xX]/g,'*').replace(/（/g,'(').replace(/）/g,')').replace(/[=＝?？]+$/,'')
    const hint=/周长|面积/.test(raw)?3:/倍/.test(raw)?4:/分钟|小时/.test(raw)?5:/厘米|千克|米|克/.test(raw)?6:/\d+\/\d+/.test(raw)?1:/\d+\.\d+/.test(raw)?2:7
    const base={topic:topics[hint],type:hint===7?'综合题':'应用题',level:0}
    if(!s||s.length>90||!/^[\d()+*/.-]+$/.test(s))return base
    let i=0,steps=[]
    function atom(){
      if(s[i]==='-'){i++;return -atom()}
      if(s[i]==='('){
        i++
        const v=read(0)
        if(s[i++]!==')')throw Error()
        return v
      }
      const m=s.slice(i).match(/^\d+(?:\.\d+)?/)
      if(!m)throw Error()
      i+=m[0].length
      return Number(m[0])
    }
    function read(p){
      let v=atom()
      while(i<s.length){
        const op=s[i], prec={'+':1,'-':1,'*':2,'/':2}[op]
        if(!prec||prec<=p)break
        i++
        const r=read(prec),l=v
        v=op==='+'?l+r:op==='-'?l-r:op==='*'?l*r:l/r
        if(!Number.isFinite(v)||Math.abs(v)>1e10)throw Error()
        const f=x=>Number(x.toFixed(9))
        steps.push(f(l)+' '+({'*':'×','/':'÷'}[op]||op)+' '+f(r)+' = '+f(v))
      }
      return v
    }
    try{
      const ans=read(0)
      if(i!==s.length||!steps.length)return base
      const topic=topics[hint===1 && !raw.includes('÷')?1:hint===2?2:0]
      return {topic,type:'计算题',level:Math.min(2,steps.length-1),answer:Math.abs(ans-Number(ans.toFixed(8)))<1e-11?String(Number(ans.toFixed(8))):'',explain:'先算括号，再算乘除，最后算加减。计算过程（小数可能近似） '+steps.join('，')}
    }catch{return base}
  }
  const grades=Array.from('一二三四五六',g=>g+'年级')
  const courses=['全国版','上海版'].flatMap((name,i)=>grades.slice(0,6-i).map(grade=>({
    edition:i?'sh':'cn',grade,label:name+' · '+grade
  })))
  function course(profile={}){
    const edition=profile.edition==='sh'?'sh':'cn'
    return courses.find(c=>c.edition===edition&&c.grade===profile.grade)
      ||courses.find(c=>c.edition===edition&&c.grade==='四年级')
  }
  function variant(source,level,profile){
    const pick=n=>1+Math.floor(Math.random()*n)
    const a=pick(8)+2,b=pick(7)+1,c=Math.min(pick(6)+1,a*b-1),d=a+b+c
    const banks=[
      [
        [a+' × ('+b+' + '+c+') = ?',a*(b+c),'先求括号内的和 '+(b+c)+'，再乘 '+a+'。'],
        ['每盒有 '+a+' 支铅笔，买了 '+b+' 盒，送出 '+c+' 支，还剩几支？',a*b-c,'先求总数 '+a+' × '+b+'，再减去送出的数量。'],
        ['('+a+' + □) × '+b+' = '+(a+c)*b+'，□ 里填几？',c,'先用积除以 '+b+'，再减去 '+a+'。']
      ],[
        [a+'/'+d+' + '+b+'/'+d+' = ?',(a+b)+'/'+d,'同分母分数相加，分母不变，分子相加。'],
        ['一条彩带用去全长的 '+a+'/'+d+'，又用去全长的 '+b+'/'+d+'，还剩全长的几分之几？',c+'/'+d,'用 1 减去两次用掉的分数之和。'],
        ['一本书读了 '+a+'/'+d+'，还剩 '+(b+c)*b+' 页。这本书共几页？',d*b,'剩下的页数占全书的 '+(b+c)+'/'+d+'，用剩余页数除以这个分数。']
      ],[
        [(a/10)+' + '+(b/100)+' = ?',(10*a+b)/100,'对齐小数点，按位相加。'],
        ['一支笔 '+a/10+' 元，买 '+b+' 支要多少元？',a*b/10,'单价乘数量，积保留一位小数。'],
        ['每个本子 '+(a+b/10)+' 元，买 '+c+' 个，付 100 元，应找回多少元？',(1000-(10*a+b)*c)/10,'总价等于单价乘数量，再从 100 元中减去总价。']
      ],[
        ['长方形长 '+d+' 厘米，宽 '+a+' 厘米，面积是多少平方厘米？',d*a,'面积等于长乘宽。'],
        ['长方形周长 '+2*(d+a)+' 米，长 '+d+' 米，宽多少米？',a,'周长除以 2 得到长与宽的和，再减去长。'],
        ['长方形花坛长 '+d+' 米，宽 '+b+' 米。长减少 '+a+' 米，宽不变，面积减少多少平方米？',a*b,'减少的部分是长 '+a+' 米、宽 '+b+' 米的长方形。']
      ],[
        ['红球有 '+a+' 个，蓝球是红球的 '+b+' 倍，蓝球有几个？',a*b,'一份的数量乘倍数。'],
        ['两筐共 '+a*(b+1)+' 个梨，第二筐是第一筐的 '+b+' 倍。第一筐有几个？',a,'总数除以总份数 '+(b+1)+'。'],
        ['小禾比小川多 '+c*(a-1)+' 张卡片，小禾的张数是小川的 '+a+' 倍。两人共多少张？',c*(a+1),'差对应 '+(a-1)+' 份，求出一份后乘 '+(a+1)+'。']
      ],[
        [a+' 小时 '+b+' 分钟一共多少分钟？',a*60+b,'1 小时等于 60 分钟。'],
        ['从 '+a+' 时 '+(60-b)+' 分到 '+(a+1)+' 时 '+c+' 分，经过多少分钟？',b+c,'先算到整点的 '+b+' 分钟，再加 '+c+' 分钟。'],
        ['从 '+a+' 时开始练习，到 '+(a+1)+' 时 '+(b+10)+' 分结束，中途休息 '+c+' 分钟，实际练习多少分钟？',70+b-c,'把总时长换成分钟，再减去休息时间。']
      ],[
        [a+' 米 '+b+' 厘米等于多少厘米？',100*a+b,'1 米等于 100 厘米。'],
        ['一根 '+a+' 米的绳子剪去 '+b*10+' 厘米，剩下多少厘米？',100*a-b*10,'先统一成厘米再相减。'],
        ['每袋重 '+a*100+' 克，'+b+' 袋比 10 千克轻多少克？',10000-a*b*100,'先把 10 千克换成 10000 克，再减去总重量。']
      ]
    ]
    const index=topics.indexOf(source.topic)
    if(!banks[index])return original(source)
    const plan=course(profile)
    const grade=grades.indexOf(plan.grade)+1
    const sh=plan.edition==='sh'
    // 学制决定毕业复习的起点。历史原题始终保留，变式才使用分级模板。
    if(sh){
      const local=[
        ['上海科技馆有 '+a+' 组同学，每组 '+b+' 人，又来了 '+c+' 人。现在共有几人？',a*b+c,'先乘出原来的人数，再加上后来的人数。'],
        ['沿黄浦江步道走了全程的 '+(a+b)+'/'+d+'，其中第一段占全程的 '+a+'/'+d+'。第二段占全程的几分之几？',b+'/'+d,'用两段合计占比减去第一段占比。'],
        ['从学校到上海图书馆共 '+d/10+' 千米，已走 '+a/10+' 千米，还要走多少千米？',(b+c)/10,'总路程减去已走的路程，注意对齐小数点。'],
        ['上海植物园一块长方形花地面积为 '+a*d+' 平方米，宽 '+a+' 米，长多少米？',d,'用面积除以宽求长。'],
        ['上海博物馆两个展厅共有 '+a*(b+1)+' 件展品，甲厅是乙厅的 '+b+' 倍。甲厅有几件？',a*b,'先用总数除以 '+(b+1)+' 求一份，再乘 '+b+'。'],
        ['上海地铁某班车 '+a+' 时 '+b+' 分发车，行驶 '+c+' 分钟后停靠 2 分钟，再开 '+a+' 分钟到站。全程共多少分钟？',c+2+a,'把两段行驶时间和中途停靠时间相加。'],
        ['上海某小学接力赛每棒 '+a+' 米，交接 '+(b-1)+' 次。全程多少厘米？',a*b*100,'交接次数加一得到棒数，先求总米数，再乘 100。']
      ]
      banks[index][1]=local[index]
    }
    if(index===0&&grade<=2){
      const place=sh?'上海动物园':'动物园'
      banks[0]=[
        [a+' + '+b+' = ?',a+b,'可以用凑十法计算。'],
        [place+'有 '+(a+b)+' 只小鸟，飞走 '+a+' 只，还剩几只？',b,'用原有数量减去飞走的数量。'],
        [place+'有 '+a+' 只鸟，飞来 '+b+' 只，又飞走 '+Math.min(c,b)+' 只，还剩几只？',a+b-Math.min(c,b),'先加上飞来的，再减去飞走的。']
      ]
    }
    if(index===1&&grade<(sh?5:6)&&level===2){
      banks[1][2]=['一本书第一天读了全书的 '+a+'/'+d+'，两天共读了 '+(a+b)+'/'+d+'，第三天读完。第三天比第二天多读或少读全书的几分之几？（填差的绝对值）',Math.abs(c-b)+'/'+d,'第二天读了 '+b+'/'+d+'，第三天读了 '+c+'/'+d+'，用大数减小数。']
    }
    const row=banks[index][level]
    if(!row)return original(source)
    return {text:row[0],answer:String(row[1]),explain:row[2],topic:source.topic,type:row[0].endsWith('?')?'计算题':'应用题',level,source:source.id}
  }
  function original(q){
    const {text,answer,topic,type,level,explain}=q
    return {text,answer,topic,type,level,explain,source:q.id,original:true}
  }
  function stats(items){
    return [...new Set(items.map(q=>q.topic))].map(topic=>{
      const qs=items.filter(q=>q.topic===topic), attempts=qs.flatMap(q=>q.history)
      return {topic,count:qs.length,miss:qs.reduce((n,q)=>n+q.miss,0),accuracy:rate(attempts),mastery:Math.round(100*qs.reduce((n,q)=>n+q.stage,0)/(4*qs.length))}
    }).sort((a,b)=>a.mastery-b.mastery||b.miss-a.miss)
  }
  function rate(rows){return rows.length?Math.round(100*rows.filter(x=>x.ok).length/rows.length)+'%':'—'}
  function paper(items,count,topic='',level=-1,day=today(),profile){
    const pool=items.filter(q=>!q.pending&&(!topic||q.topic===topic))
    const map=stats(pool)
    const weight=q=>{
      const t=map.find(s=>s.topic===q.topic)
      return (q.due<=day?5:1)+(4-q.stage)+Math.min(6,q.miss)+Math.min(4,t.miss-t.count)+(100-t.mastery)/25
    }
    const result=[], seen=new Set()
    const plan=course(profile)
    const graduation=plan.grade===(plan.edition==='sh'?'五年级':'六年级')
    let bag=[]
    for(let i=0;i<count*10 && result.length<count && pool.length;i++){
      if(!bag.length)bag=pool.map(q=>({q,rank:-Math.log(Math.random())/weight(q)})).sort((a,b)=>a.rank-b.rank)
      const {q}=bag.shift()
      const lev=level<0?Math.min(2,Math.floor(q.stage/2)+Math.floor(Math.random()*2)+(graduation&&q.stage>=2?1:0)):level
      const item=level<0&&!seen.has(q.text)&&q.due<=day&&i%3===0?original(q):variant(q,lev,profile)
      if(!seen.has(item.text)){seen.add(item.text);result.push(item)}
    }
    return result
  }
  function submit(items,questions,results,day=today()){
    questions.forEach((v,i)=>{
      const r=results[i]
      let q=items.find(x=>x.text===v.text && x.answer===v.answer && !x.pending)
      if(!r.ok&&!q){
        const {source,original,...fields}=v
        q=newItem(fields,day)
        q.miss=0
        items.unshift(q)
      }
      if(q)mark(q,r.ok,day,r.input)
      const parent=items.find(x=>x.id===v.source&&!x.pending)
      if(parent&&q!==parent){
        if(!r.ok){parent.stage=0;parent.due=add(day,1);parent.miss++}
        else if(!q)mark(parent,true,day,r.input)
      }
    })
  }
  // 只修正单行算式中唯一可疑的等号。上下小点与中间长线必须同时存在。
  function repairDivision(text,{width,height,data}){
    if(!/^[\d+×*/().-]+[=＝]\d+([=＝][:：]?[?？]?)?$/.test(text))return text
    const runs=[]
    let active=false
    for(let x=0;x<width;x++){
      let dark=false
      for(let y=0;y<height;y++)if(data[4*(y*width+x)]<128){dark=true;break}
      if(dark&&!active)runs.push([x,x])
      if(dark)runs[runs.length-1][1]=x
      active=dark
    }
    const idx=text.search(/[=＝]/)
    const span=runs[idx]
    if(!span||span[1]-span[0]<9)return text
    const [left,right]=span,w=right-left+1
    const bands=[]
    active=false
    for(let y=0;y<height;y++){
      let min=width,max=-1
      for(let x=left;x<=right;x++)if(data[4*(y*width+x)]<128){min=Math.min(min,x);max=x}
      if(max!==-1){
        if(!active)bands.push({left:min,right:max,top:y,bottom:y})
        const row=bands[bands.length-1]
        row.left=Math.min(row.left,min);row.right=Math.max(row.right,max);row.bottom=y
      }
      active=max!==-1
    }
    if(bands.length!==3)return text
    const [top,bar,bottom]=bands
    const dot=b=>b.right-b.left<0.4*w && b.bottom-b.top<0.4*w && Math.abs(b.left+b.right-left-right)<0.3*w
    if(!dot(top)||!dot(bottom)||bar.right-bar.left<0.85*w||bar.bottom-bar.top>0.35*w)return text
    return text.replace(/[=＝]/,'÷').replace(/[:：]([?？])$/,'$1')
  }
  return {course,courses,grades,repairDivision,topics,levels,today,add,id,newItem,mark,correct,infer,variant,original,stats,rate,paper,submit}
})()
if(typeof module!=='undefined')module.exports=MathBook
else globalThis.MathBook=MathBook
