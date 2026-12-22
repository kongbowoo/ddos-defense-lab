// Run with node tests/protocols.cjs
const fs = require('node:fs')
const assert = require('node:assert/strict')
const source = file => fs.readFileSync(__dirname+'/../frontend/'+file, 'utf8')
const {lessons,sampleLesson}=require('../frontend/lessons.js')
const {protocol,defenseTrace,policyExamples}=Function(source('diagram.js')+';return {protocol,defenseTrace,policyExamples}')()
const get=(name,step)=>protocol(lessons.find(l=>l.name===name),step,true).rows
for(const file of ['architecture.html','index.html','dashboard.html','lab.js','lessons.js','diagram.js','app.js']){
 assert.doesNotMatch(source(file),/RFC\s*\d+|技术漫谈|§|<a\s[^>]*href=["']https?:/i,file)
}
for(const l of lessons){
 assert.equal(l.ref,undefined)
 for(let step=0;step<6;step++)for(const on of [true,false]){
  const {rows,actors}=protocol(l,step,on)
  for(const [a,b,msg] of rows){
   assert.ok(actors[a]&&actors[b]&&msg)
   if(msg==='ESTABLISHED')assert.equal(a,b)
   if(msg==='HTTP 429')assert.deepEqual([a,b],[1,0])
  }
  const m=sampleLesson(l,step,70,on)
  assert.equal(m.blocked+m.passed,m.rate)
 }
}
assert.ok(get('SYN Flood',4).every(([a,b])=>b!==2))
assert.deepEqual(get('SYN Flood',5).slice(0,3).map(r=>r[2]),['SYN','SYN/ACK · Cookie','ACK'])
assert.equal(get('SYN Flood',5)[4][2],'SYN')
assert.deepEqual(get('DHCP Flood',0).slice(0,4).map(r=>r.slice(0,2)),[[0,2],[2,0],[0,2],[2,0]])
assert.equal(get('HTTPS Flood',4).at(-1)[2],'HTTP 429')
const {profiles,estimate}=Function(source('app.js').split('function modelInfo')[0]+';return {profiles,estimate}')()
for(const name of Object.keys(profiles))for(const policy of ['observe','limit','adaptive']){
 const q=new URLSearchParams({enabled:true,policy,threshold:3,detection:95,falseRate:1,link:5,scrub:25})
 const x=estimate(name,10,8,true,q)
 assert.ok(Math.abs(x.ingress-x.forwarded-x.blocked-x.falseDrop)<1e-8)
 assert.ok(x.delivery>=0&&x.delivery<=1)
 if(policy==='observe')assert.equal(x.falseDrop+x.blocked,0)
}

for(const [name, options] of Object.entries(policyExamples)){
 const lesson=lessons.find(l=>l.name===name)
 assert.ok(lesson)
 for(const [kind] of options){
  if(!['probe','retry','dns','get','post'].includes(kind))continue
  const trace=step=>defenseTrace(lesson,step,true,kind).rows
  assert.ok(trace(4).every(([a,b])=>a!==2&&b!==2),kind)
  const rows=trace(5)
  const upstream=rows.findIndex(([a,b])=>a===1&&b===2)
  assert.ok(upstream>0)
  const before=rows.slice(0,upstream)
  if(kind==='probe'||kind==='retry'){
   assert.deepEqual(before.slice(-4,-2).map(r=>r.slice(0,2)),[[1,0],[0,1]])
   assert.equal(before.at(-3)[2],'RST')
   assert.match(before.at(-1)[2],/SYN retry/)
  }else{
   assert.match(before[1][2],{dns:/TC=1/,get:/302/,post:/307/}[kind])
   assert.match(before.at(-1)[2],kind==='dns'?/TCP .*DNS query/:/Check cookie/)
  }
 }
}

for(const method of ['GET','POST']){
 const l=lessons.find(item=>item.name==='HTTP '+method+' Flood')
 for(const [kind] of policyExamples[l.name])for(const on of [false,true])for(let phase=0;phase<6;phase++){
  const trace=defenseTrace(l,phase,on,kind)
  assert.doesNotMatch(JSON.stringify(trace),/TLS|ClientHello|ServerHello|Finished/)
  assert.ok(trace.rows[0][2].startsWith(method+' '))
  if(on&&phase===4)assert.ok(trace.rows.every(([a,b])=>a!==2&&b!==2))
 }
}
assert.equal(get('HTTPS Flood',0)[0][2],'ClientHello')

const traceFor=(name,step)=>defenseTrace(lessons.find(l=>l.name===name),step,true)
const quic=traceFor('QUIC Flood',5).rows
assert.deepEqual(quic.slice(0,3).map(([a,b])=>[a,b]),[[0,1],[1,0],[0,1]])
assert.match(quic[1][2],/Retry/)
assert.match(quic[2][2],/Token.*ClientHello/)
assert.ok(quic.findIndex(r=>r[2].includes('STREAM'))>quic.findIndex(r=>r[2].includes('Finished')))
assert.ok(traceFor('QUIC Flood',4).rows.every(([a,b])=>b!==2))
for(const name of ['DNS Reflection','NTP Reflection']){
 for(const phase of [0,5]){
  const {actors,rows}=traceFor(name,phase)
  assert.match(actors[0],/Protected host/)
  assert.deepEqual(rows.at(-1).slice(0,2),[1,0])
 }
}
const tls=traceFor('HTTPS Flood',5).rows
assert.deepEqual(tls.filter(r=>r[2].includes('Finished')).map(r=>r.slice(0,2)),[[1,0],[0,1]])
for(const lesson of lessons)for(const [kind] of policyExamples[lesson.name]||[[undefined]]){
 for(let step=0;step<6;step++)for(const on of [true,false]){
  const {actors,rows}=defenseTrace(lesson,step,on,kind)
  for(const [a,b,label] of rows)assert.ok(actors[a]&&actors[b]&&label)
 }
}
console.log(lessons.length+' lessons and '+Object.keys(profiles).length+' traffic models passed')
