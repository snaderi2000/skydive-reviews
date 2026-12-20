// Select one report per account and repository before applying user filters.
function combine(imports,direct){
  const chosen=new Map()
  const key=x=>x.repo+':'+x.account
  for(const x of [...imports].sort((a,b)=>a.date.localeCompare(b.date))){
    chosen.set(key(x),{...x,source:'GitHub'})
  }
  for(const x of direct){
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
