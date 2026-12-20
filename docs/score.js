// Select one report per account and repository before applying user filters.
function combine(imports,direct){
  const chosen=new Map()
  const key=x=>x.repo+':'+x.account
  const order=(a,b)=>(a.timestamp||a.date).localeCompare(b.timestamp||b.date)||(a.id??a.number??0)-(b.id??b.number??0)
  for(const x of [...imports].sort(order)){
    const previous=chosen.get(key(x))
    if(previous?.eligible && !x.eligible)continue
    chosen.set(key(x),{...x,source:'GitHub'})
  }
  for(const x of [...direct].sort(order)){
    const k=key(x)
    if(!x.independent){chosen.delete(k);continue}
    if(![1,2,3,4,5].includes(x.rating)){chosen.delete(k);continue}
    const status=x.rating>=4?'Positive':x.rating===3?'Mixed':'Negative'
    chosen.set(k,{...x,source:'Direct',status,url:'https://github.com/snaderi2000/skydive-reviews/issues/'+x.number})
  }
  return [...chosen.values()].sort((a,b)=>b.date.localeCompare(a.date))
}
function score(rows){
  const direct=rows.filter(x=>x.source==='Direct')
  const counts=['Positive','Mixed','Negative'].map(k=>rows.filter(x=>x.status===k).length)
  return {n:rows.length,counts,direct:direct.length,
    share:rows.length?counts[0]/rows.length:null,
    again:direct.filter(x=>x.again==='Yes').length,
    repeat:direct.filter(x=>x.repeat==='Yes').length}
}
if(typeof module!=='undefined')module.exports={score,combine}
// Satisfaction v1.0. Only call after deduplication, one project at a time.
function satisfaction(rows, asOf=new Date().toISOString().slice(0,10)){
  if(new Set(rows.map(x=>x.repo)).size>1)throw Error('Multiple projects')
  const groups={Direct:[],GitHub:[]}
  for(const x of rows){
    if(x.source==='GitHub' && !(x.eligible===true && x.version==='1.0' && x.timestamp && x.url && x.detail))continue
    if(x.source==='Direct' && !x.independent)continue
    const age=(Date.parse(asOf)-Date.parse(x.date))/86400000
    if(!(age>=0 && age<90) || ![1,2,3,4,5].includes(x.rating))continue
    groups[x.source].push({points:25*(x.rating-1),weight:2**(-age/30)})
  }
  function mean(group){
    if(!group.length)return null
    return group.reduce((s,x)=>s+x.weight*x.points,0)/group.reduce((s,x)=>s+x.weight,0)
  }
  const d=mean(groups.Direct),g=mean(groups.GitHub)
  const n=groups.Direct.length,m=groups.GitHub.length
  const overall=n<5?null:m<5?d:(4*d+g)/5
  return {d,g,n,m,overall,kind:n<5?'Unranked':m<5?'Direct only':'Blended',provisional:n>=5&&n<20}
}
if(typeof module!=='undefined')module.exports.satisfaction=satisfaction
