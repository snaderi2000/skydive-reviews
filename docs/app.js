const el=id=>document.getElementById(id)
const root='https://github.com/snaderi2000/skydive-reviews'
const node=(tag,parent,text,cls)=>{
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
let projects,notes,rows,context=false
function options(id,values,title){
 const n=el(id)
 n.replaceChildren(new Option(title,''))
 for(const v of [...new Set(values)].sort())n.add(new Option(v,v))
}
function mode(show){
 context=show
 el('projects').setAttribute('aria-pressed',String(!show))
 el('notes').setAttribute('aria-pressed',String(show))
 el('sort').hidden=show
 el('query').placeholder=show?'Search reports':'Search projects'
 el('query').value=''
 options('filter',show?notes.map(x=>x.source):['Linux','macOS','Windows','Other'],show?'All sources':'All platforms')
 options('secondary',show?notes.map(x=>x.topic):['Browsing','Coding','Documents and data','Creative work','Desktop automation','Other'],show?'All topics':'All tasks')
 el('intro').textContent=show?'These are linked observations and requests. They may concern older releases and never affect scores.':'A win means the reviewer finished the task and would choose the project again. Scores appear after five independent reviews.'
 render()
}
function render(){
 const q=el('query').value.toLowerCase().trim(),f=el('filter').value,t=el('secondary').value,sort=el('sort').value
 const result=el('results')
 result.replaceChildren()
 if(context){
  for(const x of notes){
   if((f&&x.source!==f)||(t&&x.topic!==t)||![x.repo,x.topic,x.summary].join(' ').toLowerCase().includes(q))continue
   const n=node('article',result)
   node('small',n,x.topic+' · '+x.date)
   node('h3',n,x.repo)
   node('p',n,x.summary)
   link(n,'Read on '+x.source,x.url)
  }
  el('status').textContent=result.childElementCount+' matching reports'
 }else{
  const list=projects.filter(r=>r.toLowerCase().includes(q)).map(repo=>{
   const reviews=rows.filter(x=>x.repo===repo&&(!f||x.os===f)&&(!t||x.task===t))
   return {repo,reviews,...score(reviews)}
  }).filter(x=>!f&&!t||x.reviews.length)
  if(sort==='Most reviewed')list.sort((a,b)=>b.n-a.n)
  if(sort==='Highest score')list.sort((a,b)=>(b.percent??-1)-(a.percent??-1)||b.n-a.n)
  el('status').textContent=list.length+' projects · '+list.reduce((s,x)=>s+x.reviews.length,0)+' reviews'
  for(const x of list){
   const n=node('details',result),bar=node('summary',n)
   const [owner,name]=x.repo.split('/')
   node('strong',bar,owner.slice(0,2).toUpperCase())
   const title=node('div',bar,null,'name')
   node('b',title,name)
   node('span',title,owner)
   const s=node('div',bar,null,'score')
   if(x.percent!==null)node('b',s,x.percent+'% · '+x.bounds.join('–')+'% CI')
   node('span',s,x.n?x.wins+' wins / '+x.n+' reviews':'No independent reviews')
   const matching=notes.filter(a=>a.repo===x.repo)
   node('span',bar,matching.length+' reports','count')
   const panel=node('div',n,null,'panel')
   link(panel,'Review on GitHub',root+'/issues/new?template=review.yml&title='+encodeURIComponent('[Review] '+x.repo),'light')
   link(panel,'View repository','https://github.com/'+x.repo)
   if(x.n)node('p',panel,'Of '+x.n+' independent reviews, '+x.unaided+' finished unaided, '+x.failed+' failed setup and '+x.repeat+' reported use on another day.')
   for(const v of x.reviews){
    const a=node('article',panel)
    node('b',a,v.outcome+' · Choose again? '+v.again)
    node('span',a,[v.independent?'Independent':'Affiliate',v.date,v.os,v.task,v.setup].join(' · '))
    node('p',a,v.detail)
    link(a,'Original review #'+v.number,root+'/issues/'+v.number)
   }
   if(matching.length)node('h3',panel,'Community reports · excluded from scores')
   for(const v of matching)link(panel,v.topic+' · '+v.summary,v.url,'note')
  }
 }
 if(!result.childElementCount)node('p',result,'No matches. Try another search or clear the filters.')
}
Promise.all(['projects','notes','reviews'].map(async file=>{
 const res=await fetch(file+'.json')
 if(!res.ok)throw Error(file)
 return res.json()
})).then(data=>{
 ;[projects,notes,rows]=data
 notes.sort((a,b)=>b.date.localeCompare(a.date))
 el('projects').textContent+=' · '+projects.length
 el('notes').textContent+=' · '+notes.length
 el('projects').onclick=()=>mode(false)
 el('notes').onclick=()=>mode(true)
 for(const id of ['query','filter','secondary','sort'])el(id).oninput=render
 mode(false)
}).catch(()=>{el('status').textContent='Reviews could not load. Refresh or browse the GitHub repository.'})
