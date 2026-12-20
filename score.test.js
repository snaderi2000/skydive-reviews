const score=require('./docs/score'),assert=require('node:assert/strict')
const a={independent:true,outcome:'Finished unaided',again:'Yes',repeat:'Yes'}
assert.equal(score([a]).percent,null)
const s=score([a,a,{...a,outcome:'Finished with help'},{...a,outcome:'Setup failed'},{...a,again:'No'},{...a,independent:false}])
assert.deepEqual(s,{n:5,wins:3,percent:60,bounds:[23,88],unaided:3,repeat:5,failed:1})
assert.equal(score([]).n,0)
console.log('Score tests passed')
