// Equivalent ingress bytes per simulated event, not packet captures.
const profiles={
 'SYN Flood':[64,4,4000000,'半连接','Half-open'],
 'TCP Connection Flood':[1600,30,2500000,'并发连接','Sessions'],
 'UDP Flood':[800,1,1000000,'pps','pps'],
 'HTTP Flood':[2000,1,80000,'RPS','RPS'],
 'HTTPS Flood':[4500,1,30000,'HTTPS 请求/s','HTTPS RPS'],
 'DNS Flood':[100,1,1500000,'QPS','QPS'],
 'DNS Random Subdomain':[100,.9,500000,'未命中/s','Miss/s'],
 'QUIC Flood':[1250,1,120000,'Initial/s','Initial/s']
}
function estimate(scenario,ingress,attack,detected,q){
 const [bytes,multiplier,budget]=profiles[scenario]
 const normal=ingress-attack
 const policy=q.get('policy'),filter=detected&&q.get('enabled')==='true'&&policy!=='observe'
 const ratio=!filter||attack<=0?0:policy==='limit'?Math.max(0,1-Number(q.get('threshold'))/attack):Number(q.get('detection'))/100
 const falseRate=filter?Number(q.get('falseRate'))/100:0
 const blocked=attack*ratio,residual=attack-blocked,falseDrop=normal*falseRate
 const forwarded=normal-falseDrop+residual
 const attackEvents=residual*1e9/(8*bytes)
 const link=Number(q.get('link')),scrub=Number(q.get('scrub'))
 const demand=budget*.2*(1-falseRate)+attackEvents*multiplier
 const delivery=(1-falseRate)*Math.min(1,ingress?scrub/ingress:1,forwarded?link/forwarded:1,demand?budget/demand:1)
 return {ingress,attack,detected,normal,blocked,residual,falseDrop,falseRate,forwarded,delivery,demand,budget,attackEvents,bytes}
}
function modelInfo(x){
 const [bytes,factor,budget,cn,eng]=profiles[x.scenario]
 const unit=tr(cn,eng)
 $('resource').textContent=unit+' · '+Math.round(x.demand).toLocaleString('en-US')+' / '+budget.toLocaleString('en-US')
 $('assumptions').textContent=tr('每事件折算 ','Equivalent ')+bytes+tr(' B。残余攻击事件率 × ',' B/event. Residual event rate × ')+factor+
 tr('，加正常基线（预算的 20%，扣除误杀）。系数表示驻留秒数、未命中率或单位成本。通过率按清洗、链路与服务中最紧的容量比例估算。转发量为容量约束前的需求。',' plus a 20% normal baseline adjusted for false drops. Factor = residence seconds, miss fraction or unit cost. Delivery uses the tightest capacity ratio. Forwarded is offered load before capacity limits.')
}
const $=id=>document.getElementById(id)
const samples=[],events=[]
let en=false,running=false,last=null,busy=false
const tr=(cn,eng)=>en?eng:cn
const fmt=n=>n.toFixed(2), pct=n=>(100*n).toFixed(1)+'%'
const series=[['ingress','入口','Ingress','blue'],['attack','攻击','Attack','red'],['forwarded','转发','Forward','green']]
function labels(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=tr('流量报表','Traffic report')+' · DDoS Defense Lab'
 document.querySelectorAll('[data-cn]').forEach(e=>e.textContent=en?e.dataset.en:e.dataset.cn)
 $('run').textContent=running?tr('停止仿真','Stop simulation'):tr('启动仿真','Start simulation')
 $('legendReport').innerHTML=series.map(([,c,e,k])=>'<span style="color:var(--'+k+')">━ '+tr(c,e)+'</span>').join('')
 renderEvents()
 render()
}
function renderEvents(){
 $('events').replaceChildren(...events.map(([time,c,e])=>{
  const li=document.createElement('li')
  li.textContent=time+'   '+tr(c,e)
  return li
 }))
}
function log(c,e){
 events.unshift([new Date().toLocaleTimeString('en-GB'),c,e])
 events.length=Math.min(20,events.length)
 renderEvents()
}
function windowRows(){
 const cutoff=Date.now()-Number($('range').value)*1000
 return samples.filter(x=>x.time>cutoff)
}
let cursor=null
function inspect(e){
 const rect=$('chart').getBoundingClientRect()
 cursor=(e.clientX-rect.left)/rect.width
 chart(windowRows())
}
$('chart').onpointermove=inspect
$('chart').onpointerdown=inspect
document.addEventListener('pointerdown',e=>{
 if(cursor!==null&&!$('chart').contains(e.target)){cursor=null;chart(windowRows())}
})
$('chart').onpointerleave=e=>{if(e.pointerType==='mouse'){cursor=null;chart(windowRows())}}
// Monotone cubic interpolation through the original samples, with flat extrema.
function smoothPath(points){
 const slopes=points.slice(1).map(([x,y],i)=>{
  const dx=x-points[i][0]
  return dx>0?(y-points[i][1])/dx:0
 })
 const tangent=points.map((_,i)=>{
  const a=slopes[i-1],b=slopes[i]
  if(i===0)return b||0
  if(i===points.length-1)return a
  return a*b>0?2*a*b/(a+b):0
 })
 let d='M'+points[0].join(' ')
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i],h=(u-x)/3
  d+='C'+[x+h,y+h*tangent[i-1],u-h,v-h*tangent[i],u,v].join(' ')
 }
 return d
}
function chart(rows){
 if(!rows.length)return
 const svg=$('chart')
 if(!svg.clientWidth||!svg.clientHeight)return
 const w=svg.clientWidth,h=svg.clientHeight,pad=35,right=w-12,base=h-26
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 const max=Math.max(2,Math.ceil(Math.max(...rows.map(x=>x.ingress))/2)*2)
 const end=rows.at(-1).time,span=Math.max(1000,end-rows[0].time)
 const X=t=>right-(end-t)/span*(right-pad),Y=v=>base-v/max*(base-20)
 let html='<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".16"/><stop offset="1" stop-color="var(--blue)" stop-opacity=".01"/></linearGradient></defs>'
 for(let i=0;i<=4;i++){
  const y=Y(i*max/4)
  html+='<path d="M'+pad+' '+y+'H'+right+'" stroke="var(--line)"/><text x="'+(pad-7)+'" y="'+(y+4)+'" text-anchor="end">'+i*max/4+'</text>'
 }
 for(let i=0;i<=4;i+=span<4000?4:w<500?2:1){
  const time=end-span*(1-i/4)
  html+='<text x="'+X(time)+'" y="'+(h-5)+'" text-anchor="'+(i===0?'start':i===4?'end':'middle')+'">'+new Date(time).toLocaleTimeString('en-GB')+'</text>'
 }
 const lines=series.map(([key,c,e,k])=>{
  const path=smoothPath(rows.map(r=>[X(r.time),Y(r[key])]))
  if(key==='ingress')html+='<path fill="url(#wash)" d="'+path+'L'+right+' '+base+'H'+X(rows[0].time)+'Z"/>'
  return '<path d="'+path+'" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="var(--'+k+')" stroke-width="2.4" '+(key==='forwarded'?'stroke-dasharray="6 4"':'')+'/><circle cx="'+right+'" cy="'+Y(rows.at(-1)[key])+'" r="3.5" fill="var(--'+k+')"/>'
 })
 let tip=''
 if(cursor!==null){
  const dist=r=>Math.abs(X(r.time)-cursor*w)
  const row=rows.reduce((a,b)=>dist(a)<dist(b)?a:b)
  const x=X(row.time),tx=x>w/2?x-166:x+6
  const values=[new Date(row.time).toLocaleTimeString('en-GB')+' · Gbps',...series.map(([key,c,e])=>tr(c,e)+'  '+fmt(row[key]))]
  tip='<g pointer-events="none"><path stroke="var(--sub)" stroke-dasharray="3 3" d="M'+x+' 12V'+base+'"/><rect x="'+tx+'" y="8" width="160" height="86" fill="var(--panel)" stroke="var(--edge)"/>'+values.map((v,i)=>'<text x="'+(tx+9)+'" y="'+(26+19*i)+'">'+v+'</text>').join('')+'</g>'
 }
 svg.innerHTML=html+lines.join('')+tip
}
function render(){
 const rows=windowRows(),x=rows.at(-1)
 $('csv').disabled=!x
 $('coverage').textContent=tr('模拟数据 · ','Simulated · ')+rows.length+tr(' 个样本',' samples')
 if(!x){$('resource').textContent='—';$('status').textContent=tr('等待采样','Waiting for sample');$('assumptions').textContent='';for(const id of ['metrics','chart','stack','parts','stats'])$(id).replaceChildren();return}
 modelInfo(x)
 const sorted=rows.map(r=>r.ingress).sort((a,b)=>a-b)
 const mean=k=>rows.reduce((sum,r)=>sum+r[k],0)/rows.length
 const attack=mean('attack'),blocked=mean('blocked')
 const cards=[
 [tr('入口流量','Ingress'),fmt(x.ingress),'Gbps',tr('正常业务 ','Normal ')+fmt(x.normal)+' Gbps','blue'],
 [tr('攻击流量','Attack'),fmt(x.attack),'Gbps',tr('攻击占比 ','Attack share ')+pct(x.attack/x.ingress),'red'],
 [tr('转发流量','Forwarded'),fmt(x.forwarded),'Gbps',tr('残余攻击 ','Residual ')+fmt(x.residual)+' Gbps','green'],
 [tr('业务通过率','Delivery'),pct(x.delivery),'',tr('当前拦截率 ','Mitigation ')+(x.attack?pct(x.blocked/x.attack):'—'),'green']]
 $('metrics').innerHTML=cards.map(([label,value,unit,sub,color])=>'<section style="--tone:var(--'+color+')"><small>'+label+'</small><div class="metric">'+value+' <span>'+unit+'</span></div><small>'+sub+'</small></section>').join('')
 const parts=[[tr('正常放行','Allowed'),x.normal-x.falseDrop,'green'],[tr('已拦截','Blocked'),x.blocked,'blue'],[tr('残余攻击','Residual'),x.residual,'red'],[tr('误杀','False drop'),x.falseDrop,'sub']]
 $('stack').innerHTML=parts.map(([,v,k])=>'<div style="width:'+v/x.ingress*100+'%;background:var(--'+k+')"></div>').join('')
 $('parts').innerHTML=parts.map(([name,v,k])=>'<div><span style="color:var(--'+k+')">■</span> '+name+'<code>'+fmt(v)+' Gbps</code><code>'+pct(v/x.ingress)+'</code></div>').join('')
 const stats=[[tr('入口平均','Mean'),fmt(mean('ingress'))+' Gbps'],[tr('入口峰值','Peak'),fmt(sorted.at(-1))+' Gbps'],['P95',fmt(sorted[Math.ceil(rows.length*.95)-1])+' Gbps'],[tr('攻击拦截率','Mitigation'),attack?pct(blocked/attack):'—']]
 $('stats').innerHTML=stats.map(([n,v])=>'<div><small>'+n+'</small><code>'+v+'</code></div>').join('')
 $('status').textContent=x.detected?tr('检测到异常','Anomaly detected'):tr('未超过检测阈值','Below threshold')
 chart(rows)
}
$('lang').onclick=()=>{en=!en;labels()}
$('run').onclick=()=>{running=!running;labels();log(running?'启动仿真':'停止仿真',running?'Simulation started':'Simulation stopped')}
$('range').onchange=render
$('rate').oninput=()=>$('rv').value=$('rate').value
$('threshold').oninput=()=>$('tv').value=$('threshold').value
for(const id of ['scenario','policy','enabled','threshold','rate'])$(id).onchange=()=>{
 if(id==='scenario'){samples.length=0;last=null;cursor=null;render();tick()}
 const value=id==='enabled'?($(id).checked?'ON':'OFF'):$(id).value
 log('更新'+({scenario:'场景',policy:'策略',enabled:'防护',threshold:'阈值',rate:'强度'})[id]+' · '+value,'Changed '+id+' · '+value)
}
$('csv').onclick=()=>{
 const rows=windowRows()
 const fields=['timestamp_utc','scenario','policy','enabled','intensity_Gbps','threshold_Gbps','ingress_Gbps','normal_Gbps','attack_Gbps','blocked_Gbps','residual_Gbps','forwarded_Gbps','delivery_pct','detected','false_drop_Gbps','false_drop_pct','events_per_s','resource_demand','resource_budget','scrubber_Gbps','link_Gbps','assumed_detection_pct']
 const data=rows.map(r=>[new Date(r.time).toISOString(),r.scenario,r.policy,r.enabled,r.intensity,r.threshold,r.ingress,r.normal,r.attack,r.blocked,r.residual,r.forwarded,r.delivery*100,r.detected,r.falseDrop,r.falseRate*100,r.attackEvents,r.demand,r.budget,r.scrub,r.link,r.detection])
 const file=new Blob([[fields,...data].map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download='traffic-report-'+Date.now()+'.csv'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
async function tick(){
 if(busy)return
 busy=true
 try{
 const scenario=$('scenario').value
 const q=new URLSearchParams({detection:$('detection').value,falseRate:$('falseRate').value,link:$('link').value,scrub:$('scrub').value,intensity:running?$('rate').value:0,threshold:$('threshold').value,enabled:$('enabled').checked,policy:$('policy').value});
 let x
 if(document.body.dataset.sampling==='local'||location.protocol==='file:'){
  const normal=1.2+Math.random()*.5, attack=Number(q.get('intensity'))*(.85+Math.random()*.3)
  x={ingress:normal+attack,attack,detected:attack>Number(q.get('threshold'))}
 }else{
  const res=await fetch('/api/sample?'+q)
  if(!res.ok)throw Error('API')
  x=await res.json()
 }

 if(scenario!==$('scenario').value||q.get('policy')!==$('policy').value||q.get('enabled')!==String($('enabled').checked)||Number(q.get('intensity'))!==(running?Number($('rate').value):0))return
 samples.push({...Object.fromEntries(q),...estimate(scenario,x.ingress,x.attack,x.detected,q),scenario,time:Date.now()})
 while(samples[0].time<Date.now()-900000)samples.shift()
 if(last!==x.detected){log(x.detected?'检测到异常':'正常监控',x.detected?'Anomaly detected':'Normal traffic');last=x.detected}
 render()
 }catch(error){render();$('status').textContent=tr('采样失败，显示历史数据','Sampling failed · historical data')}
 finally{busy=false}
}
new ResizeObserver(()=>{const rows=windowRows();if(rows.length)chart(rows)}).observe($('chart'))
$('settings').onclick=()=>$('assume').showModal()
labels();tick();setInterval(tick,1000)
