const test=require('node:test');
const assert=require('node:assert/strict');
const {lessons,sampleLesson}=require('../frontend/lessons.js');

for(const l of lessons) test(l.name,()=>{
  for(let load=5;load<=100;load+=5){
    for(let step=0;step<6;step++){
      const on=sampleLesson(l,step,load,true);
      const off=sampleLesson(l,step,load,false);
      assert.equal(on.rate,on.passed+on.blocked);
      assert.equal(off.blocked,0);
      assert.equal(on.rate,off.rate);
      assert.ok(on.served>=off.served && on.served<=100);
      if(step<4)assert.deepEqual(on,off);
      else assert.ok(on.blocked>0);
    }
  }
  assert.equal(sampleLesson(l,0,70,true).rate,0);
  assert.ok(sampleLesson(l,2,70,true).load>100);
  assert.ok(sampleLesson(l,5,70,true).load<100);
});
