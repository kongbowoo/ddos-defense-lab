const $=id=>document.getElementById(id);
let en=false,running=false,history=[],last=null,busy=false,events=[];
const tr=(cn,eng)=>en?eng:cn;
function labels(){document.querySelectorAll('[data-cn]').forEach(e=>e.textContent=en?e.dataset.en:e.dataset.cn);$('run').textContent=running?tr('停止仿真','Stop simulation'):tr('启动仿真','Start simulation');document.documentElement.lang=en?'en':'zh-CN';renderEvents()}
function renderEvents(){$('events').replaceChildren(...events.map(e=>{let li=document.createElement('li');li.textContent=e[0]+' '+tr(e[1],e[2]);return li}))}
function log(c,e){events.unshift([new Date().toLocaleTimeString(),c,e]);events=events.slice(0,20);renderEvents()}
$('lang').onclick=()=>{en=!en;labels()};
$('run').onclick=()=>{running=!running;labels();log(running?'启动仿真':'停止仿真',running?'Simulation started':'Simulation stopped')};
$('rate').oninput=()=>$('rv').value=$('rate').value;
$('threshold').oninput=()=>$('tv').value=$('threshold').value;
async function tick(){if(busy)return;busy=true;try{
const q=new URLSearchParams({intensity:running?$('rate').value:0,threshold:$('threshold').value,enabled:$('enabled').checked,policy:$('policy').value});
const normal = 1.2 + Math.random() * 0.5;
const attack = Number(q.get('intensity')) * (0.85 + Math.random() * 0.3);
const detected = attack > Number(q.get('threshold'));
const ratios = {adaptive: 0.95, limit: 0.7, observe: 0};
const ratio = detected && q.get('enabled') === 'true' ? ratios[q.get('policy')] : 0;
const forwarded = normal + attack * (1 - ratio);
const x = {attack, detected, ratio, forwarded, ingress: normal + attack,
           delivery: Math.min(1, 5 / forwarded)};
$('metrics').innerHTML=[[tr('入口流量','Ingress'),x.ingress.toFixed(2)+' Gbps'],[tr('攻击流量','Attack'),x.attack.toFixed(2)+' Gbps'],[tr('拦截率','Mitigation'),(x.ratio*100).toFixed(0)+'%'],[tr('业务通过率','Delivery'),(x.delivery*100).toFixed(1)+'%']].map(([k,v])=>'<section><small>'+k+'</small><div class="metric">'+v+'</div></section>').join('');
$('status').textContent=x.detected?tr('检测到异常','Anomaly detected'):tr('正常监控','Normal traffic');
if(last!==x.detected){log(x.detected?'检测到异常':'正常监控',x.detected?'Anomaly detected':'Normal traffic');last=x.detected}
history.push(x);if(history.length>60)history.shift();
let svg='';for(let i=0;i<=5;i++){let y=220-i*40;svg+='<path d="M35 '+y+' H790" stroke="var(--line)"/><text x="4" y="'+(y+4)+'" fill="var(--sub)">'+i*5+'</text>'}
for(const [key,color] of [['ingress','var(--upstream)'],['attack','var(--attack)'],['forwarded','var(--downstream)']]){let pts=history.map((v,i)=>(35+(60-history.length+i)*755/59)+','+(220-v[key]*8)).join(' ');svg+='<polyline fill="none" stroke="'+color+'" stroke-width="2" points="'+pts+'"/>'}
$('chart').innerHTML=svg;
}catch(e){$('status').textContent=tr('数据连接失败','Data connection failed')}finally{busy=false}}
labels();tick();setInterval(tick,1000);
