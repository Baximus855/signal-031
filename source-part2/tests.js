// Combine with logic.js in Node. See README.md.
const assert = require('node:assert/strict');
assert.equal(reverseCall,'LSS');
assert.equal(pumpPlan([0,0]).length,6);
for(let a=0;a<=5;a++)for(let b=0;b<=3;b++){
 const v=[a,b];
 for(let n=0;n<6;n++){
  const r=pour(v,n);
  assert(r.every((k,i)=>k>=0&&k<=tubes[i]));
  if(n>=4)assert.equal(r[0]+r[1],a+b);
 }
 const path=pumpPlan(v);
 assert.equal(path.reduce((pair,n)=>pour(pair,n),v)[0],4);
}
assert(!trace(originMirrors).won);
assert(trace(12).won);
let solutions=0;
for(let state=0;state<256;state++){
 let ray=trace(state);
 if(ray.won){assert.equal(ray.charge,3);assert(ray.exit);solutions++}
 let n=state;
 for(let j=0;j<8&&!trace(n).won;j++){
  const tip=mirrorTip(n);
  assert(tip>=0&&tip<8);
  n^=1<<tip;
 }
 assert(trace(n).won);
}
console.log('Pass. Echo, all 24 water levels, all 256 mirror arrangements. '+solutions+' winning mirror arrangements.');
