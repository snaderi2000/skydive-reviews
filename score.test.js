const {score,combine}=require('./docs/score'),assert=require('node:assert/strict')
const sample=require('./docs/github.json')
assert.equal(combine(sample,[]).length,sample.length)
const a={...sample[0],status:'Blocked'}
const b={...a,independent:true,outcome:'Finished with help',again:'Yes',repeat:'Yes',number:1}
const merged=combine([a,a],[b,{...b,account:99,outcome:'Partly worked'},{...b,account:100,outcome:'Setup failed'}])
assert.equal(merged.length,3)
assert.deepEqual(score(merged).counts,[1,1,1])
assert.equal(score(merged).share,1/3)
assert.equal(score(combine([a],[{...b,independent:false}])).n,0)
assert.equal(score([]).share,null)
assert.equal(score(combine(sample,[])).direct,0)
console.log(score(combine(sample,[])))
