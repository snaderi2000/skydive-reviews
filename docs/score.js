function score(rows){
  const eligible=rows.filter(x=>x.independent)
  const n=eligible.length
  const wins=eligible.filter(x=>['Finished unaided','Finished with help'].includes(x.outcome)&&x.again==='Yes').length
  const p=wins/(n||1), z=1.96
  const center=wins+z*z/2, spread=z*Math.sqrt(n*p*(1-p)+z*z/4)
  const bounds=[center-spread,center+spread].map(x=>Math.round(100*x/(n+z*z)))
  return {n,wins,percent:n>=5?Math.round(100*p):null,bounds,
    unaided:eligible.filter(x=>x.outcome==='Finished unaided').length,
    repeat:eligible.filter(x=>x.repeat==='Yes').length,
    failed:eligible.filter(x=>x.outcome==='Setup failed').length}
}
if(typeof module!=='undefined')module.exports=score
