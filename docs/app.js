const el=id=>document.getElementById(id)
const root='https://github.com/snaderi2000/skydive-reviews'
const kinds=['Finished','Mixed','Blocked']
function node(tag,parent,text,cls){
 const n=document.createElement(tag)
 if(text!=null)n.textContent=text
 if(cls)n.className=cls
 parent.append(n)
 return n
}
function link(parent,title,url,cls){
 const n=node('a',parent,title,cls)
 n.href=url
 return n
}
let projects,notes,rows,mode='overview',shares=false
const sources=['source','platform','task']
function options(id,values,title){
 el(id).replaceChildren(new Option(title,''),...values.map(v=>new Option(v,v)))
}
function selectMode(id){
 mode=id
 for(const k of ['overview','all','notes'])el(k).setAttribute('aria-pressed',String(k===mode))
 const other=mode==='notes'
 for(const k of [...sources,'sort','legend','switch','warning','more'])el(k).hidden=other
 el('title').textContent=other?'Other discussions':'Reported outcomes'
 el('query').placeholder=other?'Search discussions':'Search project or owner'
 render()
}
function reset(){
 el('sort').selectedIndex=0
 for(const id of ['query',...sources])el(id).value=''
 render()
}
function stats(data){
 const s=score(data),container=el('stats')
 container.replaceChildren()
 for(const [name,num,sub] of [
   ['Projects tracked',projects.length,new Set(data.map(x=>x.repo)).size+' with matching reports'],
   ['Reports',s.n,s.direct+' direct · '+(s.n-s.direct)+' GitHub'],
   ['Finished',s.counts[0],s.n?Math.round(100*s.share)+'% of reports':'No matching reports'],
   ['Would choose again',s.direct?s.again+' / '+s.direct:'—',s.direct?'Direct reviews only':'Awaiting direct reviews']
 ]){
   const box=node('div',container)
   node('span',box,name)
   node('b',box,num)
   node('small',box,sub)
 }
}
function panel(parent,x){
 const p=node('div',parent,null,'panel')
 const head=node('div',p,null,'links')
 link(head,'View repository','https://github.com/'+x.repo)
 link(head,'Write a review',root+'/issues/new?template=review.yml&title='+encodeURIComponent('[Review] '+x.repo))
 if(!x.n)node('p',p,'No matching reviews yet.')
 else{
  node('p',p,x.counts.map((n,i)=>n+' '+kinds[i].toLowerCase()).join(' · ')+' · '+x.direct+' direct · '+(x.n-x.direct)+' GitHub')
  if(x.direct)node('p',p,x.again+' of '+x.direct+' direct reviewers would choose it again. '+x.repeat+' reported using it on another day.')
 }
 for(const v of x.reviews){
  const a=node('article',p)
  node('b',a,v.status,'tag '+v.status)
  node('span',a,[v.source,v.date,v.os,v.task].join(' · '))
  if(v.source==='Direct')node('p',a,[v.setup,v.outcome,'Choose again? '+v.again].join(' · '))
  node('p',a,v.detail)
  link(a,v.source==='Direct'?'Read direct review':'Read GitHub report',v.url)
 }
 for(const v of notes.filter(v=>v.repo===x.repo))link(p,'Unscored discussion · '+v.topic,v.url,'note')
}
function render(){
 const q=el('query').value.toLowerCase().trim()
 const [src,os,task]=sources.map(id=>el(id).value)
 const result=el('results')
 result.replaceChildren()
 if(mode==='notes'){
  stats(rows)
  for(const x of notes){
   if(![x.repo,x.topic,x.summary].join(' ').toLowerCase().includes(q))continue
   const a=node('article',result)
   node('b',a,x.repo)
   node('span',a,' · '+x.topic+' · '+x.date)
   node('p',a,x.summary)
   link(a,'Read on '+x.source,x.url)
  }
  el('status').textContent=result.childElementCount+' links excluded from the chart'
  el('caption').textContent='Feature requests, secondhand reports and other context.'
  return
 }
 const data=rows.filter(x=>x.repo.toLowerCase().includes(q)&&(!src||x.source===src)&&(!os||x.os===os)&&(!task||x.task===task))
 stats(data)
 let list=projects.filter(repo=>repo.toLowerCase().includes(q)).map(repo=>{
  const reviews=data.filter(x=>x.repo===repo)
  return {repo,reviews,...score(reviews)}
 }).filter(x=>mode==='all'||x.n).sort((a,b)=>b.n-a.n||a.repo.localeCompare(b.repo))
 const order=el('sort').value
 if(order==='Finished share')list.sort((a,b)=>(b.share??-1)-(a.share??-1))
 if(order==='Project name')list.sort((a,b)=>a.repo.split('/')[1].localeCompare(b.repo.split('/')[1]))
 el('status').textContent=list.length+' projects · '+data.length+' reports · Sorted by '+order.toLowerCase()
 el('counts').setAttribute('aria-pressed',String(!shares))
 el('shares').setAttribute('aria-pressed',String(shares))
 el('more').textContent=mode==='all'?'Show reviewed projects':'Show all projects'
 el('caption').textContent=shares?'Each bar totals 100%. Small samples can be misleading.':'Bar length shows the number of reports. Each report counts once.'
 if(!list.length){
  node('p',result,'No reports match these filters. Try a different source or view all projects.','empty')
  return
 }
 const max=Math.max(1,...list.map(x=>x.n)),step=Math.max(1,Math.ceil(max/6)),end=Math.ceil(max/step)*step
 const ticks=shares?4:end/step
 result.style.setProperty('--tick',100/ticks+'%')
 const axis=node('div',result,null,'axis')
 node('span',axis,'Project / Owner')
 const ruler=node('div',axis)
 for(let i=0;i<=ticks;i++)node('span',ruler,shares?25*i+'%':i*step)
 node('span',axis,'Total')
 for(const x of list){
  const box=node('details',result),bar=node('summary',box)
  const [owner,name]=x.repo.split('/')
  const label=node('div',bar,null,'label')
  node('b',label,name)
  node('small',label,owner)
  const track=node('div',bar,null,'track')
  if(!x.n)node('small',track,'No reports')
  else for(const [i,n] of x.counts.entries()){
    if(!n)continue
    const width=100*n/(shares?x.n:end)
    const v=node('div',track,width>=(shares?14:9)?(shares?Math.round(width)+'%':n):'',kinds[i])
    v.style.width=width+'%'
    v.title=kinds[i]+': '+n+' of '+x.n
  }
  node('b',bar,x.n||'—','total')
  bar.setAttribute('aria-label',x.repo+', '+x.n+' reports, '+x.counts.map((n,i)=>n+' '+kinds[i]).join(', '))
  panel(box,x)
 }
}
Promise.all(['projects','notes','github','reviews'].map(async file=>{
 const res=await fetch(file+'.json')
 if(!res.ok)throw Error(file)
 return res.json()
})).then(([repos,context,imports,direct])=>{
 projects=repos
 notes=context
 rows=combine(imports,direct)
 options('platform',['Android','Linux','macOS','Windows','Other'],'All platforms')
 options('task',['Browsing','Coding','Creative work','Desktop automation','Documents and data','Setup','Voice','Other'],'All tasks')
 for(const id of ['overview','all','notes'])el(id).onclick=()=>selectMode(id)
 for(const id of ['query','sort',...sources])el(id).oninput=render
 el('reset').onclick=reset
 el('more').onclick=()=>{selectMode(mode==='all'?'overview':'all');el('title').scrollIntoView()}
 for(const id of ['counts','shares'])el(id).onclick=()=>{shares=id==='shares';render()}
 selectMode('overview')
}).catch(()=>{el('status').textContent='Could not load the data. Refresh or visit the GitHub repository.'})
