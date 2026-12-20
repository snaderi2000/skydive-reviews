const el=id=>document.getElementById(id)
const root='https://github.com/snaderi2000/skydive-reviews'
const kinds=['Positive','Mixed','Negative']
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
let catalog,projects,notes,rows,mode='overview',shares=true
const sources=['source','platform','task']
function options(id,values,title){
 el(id).replaceChildren(new Option(title,''),...values.map(v=>new Option(v,v)))
}
function selectMode(id){
 mode=id
 el('sort').value=['all','mac'].includes(mode)?'GitHub stars':'Opinion count'
 for(const k of ['overview','all','mac','notes'])el(k).setAttribute('aria-pressed',String(k===mode))
 const other=mode==='notes'
 for(const k of [...sources,'sort','legend','switch','warning','more'])el(k).hidden=other
 el('title').textContent=other?'Other discussions':mode==='mac'?'Mac projects':mode==='all'?'Top 200 projects':'User sentiment'
 el('query').placeholder=other?'Search discussions':'Search project or owner'
 render()
}
function reset(){
 el('sort').value=['all','mac'].includes(mode)?'GitHub stars':'Opinion count'
 for(const id of ['query',...sources])el(id).value=''
 render()
}
function stats(data){
 const s=score(data),container=el('stats')
 container.replaceChildren()
 for(const [name,num,sub] of [
   ['Projects tracked',projects.length,new Set(data.map(x=>x.repo)).size+' with matching opinions'],
   ['Opinions',s.n,s.direct+' direct · '+(s.n-s.direct)+' GitHub'],
   ['Positive share',s.n?Math.round(100*s.share)+'%':'—',s.counts[0]+' of '+s.n+' opinions'],
   ['Direct satisfaction',s.direct?(data.filter(x=>x.source==='Direct').reduce((sum,x)=>sum+x.rating,0)/s.direct).toFixed(1)+' / 5':'—',s.direct?'Average survey rating':'Awaiting direct ratings']
 ]){
   const box=node('div',container)
   node('span',box,name)
   node('b',box,num)
   node('small',box,sub)
 }
}
function points(v){return v===null?'—':v.toFixed(1)}
function headline(s){
 if(el('source').value)return 'Single source view'
 if(s.overall===null)return 'Unranked · '+s.n+'/5 direct'
 return points(s.overall)+'/100 · '+s.kind+(s.provisional?' · Provisional':'')
}
function panel(parent,x){
 const p=node('div',parent,null,'panel')
 const s=x.satisfaction
 node('b',p,'Satisfaction · '+headline(s))
 node('p',p,'Direct '+points(s.d)+' / 100 (n='+s.n+') · GitHub '+points(s.g)+' / 100 (n='+s.m+')')
 if(x.n>s.n+s.m)node('p',p,'The chart includes opinions that have no eligible product rating in the last 90 days.')
 const head=node('div',p,null,'links')
 link(head,'View repository','https://github.com/'+x.repo)
 if(catalog[x.repo].mac)link(head,'Mac documentation','https://github.com/'+x.repo+'#readme')
 link(head,'Write a review',root+'/issues/new?template=review.yml&title='+encodeURIComponent('[Review] '+x.repo))
 if(!x.n)node('p',p,'No matching opinions yet.')
 else{
  node('p',p,x.counts.map((n,i)=>n+' '+(i===1?'mixed or neutral':kinds[i].toLowerCase())).join(' · ')+' · '+x.direct+' direct · '+(x.n-x.direct)+' GitHub')
  if(x.direct)node('p',p,x.again+' of '+x.direct+' direct reviewers would choose it again. '+x.repeat+' reported using it on another day.')
 }
 for(const v of x.reviews){
  const a=node('article',p)
  node('b',a,(v.source==='Direct'&&v.rating===3?'Neutral':v.status),'tag '+v.status)
  node('span',a,[v.source,v.date,v.os,v.task].join(' · '))
  if(v.source==='Direct')node('p',a,[v.rating+'/5',v.setup,v.outcome,'Choose again? '+v.again].join(' · '))
  node('p',a,v.detail)
  link(a,v.source==='Direct'?'Read direct review':'Read GitHub opinion',v.url)
  if(v.followup)link(a,'Author follow-up',v.followup,'note')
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
 const allowed=r=>r.toLowerCase().includes(q)&&(mode!=='mac'||catalog[r].mac)
 const data=rows.filter(x=>allowed(x.repo)&&(!src||x.source===src)&&(!os||x.os===os)&&(!task||x.task===task))
 stats(data)
 let list=projects.filter(allowed).map(repo=>{
  const reviews=data.filter(x=>x.repo===repo)
  return {repo,reviews,satisfaction:satisfaction(reviews),...score(reviews)}
 }).filter(x=>(mode!=='overview'&&!src&&!os&&!task)||x.n).sort((a,b)=>b.n-a.n||a.repo.localeCompare(b.repo))
 const order=el('sort').value
 if(order==='GitHub stars')list.sort((a,b)=>catalog[b.repo].stars-catalog[a.repo].stars||a.repo.toLowerCase().localeCompare(b.repo.toLowerCase()))
 if(order==='Positive share')list.sort((a,b)=>(b.share??-1)-(a.share??-1))
 if(order==='Project name')list.sort((a,b)=>a.repo.split('/')[1].localeCompare(b.repo.split('/')[1]))
 el('status').textContent=list.length+' projects · '+data.length+' opinions · Sorted by '+order.toLowerCase()
 el('counts').setAttribute('aria-pressed',String(!shares))
 el('shares').setAttribute('aria-pressed',String(shares))
 el('more').textContent=mode!=='overview'?'Show reviewed projects':'Show all projects'
 el('caption').textContent=mode==='mac'?'Mac support is project-reported and may be experimental. Choose macOS to limit feedback to Mac users.':shares?'Each bar totals 100%. Small samples can be misleading.':'Bar length shows the number of opinions. Each account counts once per project.'
 if(!list.length){
  node('p',result,'No opinions match these filters. Try a different source or view all projects.','empty')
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
  node('b',label,(order==='GitHub stars'?(list.indexOf(x)+1)+'. ':'')+name)
  node('small',label,owner)
  const info=catalog[x.repo]
  node('small',label,'★ '+info.stars.toLocaleString('en-US')+(info.mac?'  ·  Mac':''),'meta')
  if(x.n)node('small',label,headline(x.satisfaction))
  const track=node('div',bar,null,'track')
  if(!x.n)node('small',track,'No opinions yet')
  else for(const [i,n] of x.counts.entries()){
    if(!n)continue
    const width=100*n/(shares?x.n:end)
    const v=node('div',track,width>=(shares?14:9)?(shares?Math.round(width)+'%':n):'',kinds[i])
    v.style.width=width+'%'
    v.title=kinds[i]+': '+n+' of '+x.n
  }
  node('b',bar,x.n||'—','total')
  bar.setAttribute('aria-label',x.repo+', '+headline(x.satisfaction)+', '+x.n+' opinions, '+x.counts.map((n,i)=>n+' '+kinds[i]).join(', '))
  panel(box,x)
 }
}
Promise.all(['projects','notes','github','reviews','catalog'].map(async file=>{
 const res=await fetch(file+'.json')
 if(!res.ok)throw Error(file)
 return res.json()
})).then(([repos,context,imports,direct,metadata])=>{
 catalog=metadata
 projects=repos
 notes=context
 rows=combine(imports,direct)
 options('platform',['Android','Linux','macOS','Windows','Other'],'All reviewer platforms')
 options('task',['General','Browsing','Coding','Creative work','Desktop automation','Documents and data','Setup','Voice','Other'],'All tasks')
 for(const id of ['overview','all','mac','notes'])el(id).onclick=()=>selectMode(id)
 for(const id of ['query','sort',...sources])el(id).oninput=render
 el('reset').onclick=reset
 el('more').onclick=()=>{selectMode(mode!=='overview'?'overview':'all');el('title').scrollIntoView()}
 for(const id of ['counts','shares'])el(id).onclick=()=>{shares=id==='shares';render()}
 selectMode('overview')
}).catch(()=>{el('status').textContent='Could not load the data. Refresh or visit the GitHub repository.'})
