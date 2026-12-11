// Isometric equipment and packet paths are drawn locally.
function rack(color) {
 return [26,13,0].map(y=>`<g transform="translate(0,${y-26})" stroke="#fff" stroke-width="1">
 <path fill="${color}" d="M-37 0 0 18 37 0V13L0 31-37 13Z"/>
 <path fill="#051e61" fill-opacity=".38" d="M0 18 37 0V13L0 31Z"/>
 <path fill="#dae7ff" d="M-37 0 0-18 37 0 0 18Z"/>
 <path d="M-29 10l13 6m5 2 3 1" stroke-width="3"/>
 <path d="M10 19l19-9" stroke="#74fbd9" stroke-width="2"/></g>`).join('');
}
function monitor(color) {
 return `<g stroke="#244783" stroke-width="2" stroke-linejoin="round">
 <path d="M-35 9 12 31 39 18-8-4Z" fill="#bad1fa"/>
 <path d="M-35 9V-26L-29-29 17-7V28L12 31Z" fill="#b1ccff"/>
 <path d="M-35 9V-26L12-4V31Z" fill="${color}"/>
 <path stroke="white" stroke-width="2" fill="none" d="M-29-7l8 4 5-8 5 20 5-7 11 5"/>
 <path d="M-24 20 6 34-2 38-32 24Z" fill="#d1e2ff"/></g>`;
}
function topology(l,m,t,playing,speed) {
 const blue='#346fee', red='#eb4762', green='#00a787';
 const shield=m.filtering?green:blue;
 function node(x,y,graphic,label,tag,color) {
   return `<g transform="translate(${x} ${y})">
   <path d="M-59 10 0-19 59 10V18L0 47-59 18Z" fill="${color}" opacity=".18"/>
   <path d="M-59 10 0-19 59 10 0 39Z" fill="var(--panel)" stroke="${color}" stroke-width="1.5"/>
   ${graphic}
   <rect x="-76" y="50" width="152" height="46" rx="3" fill="var(--panel)" stroke="var(--line)"/>
   <path d="M-72 57v32" stroke="${color}" stroke-width="2"/>
   <text y="69" font-weight="bold" font-size="16">${label}</text>
   <text y="86" fill="var(--sub)" font-size="12">${tag}</text></g>`;
 }
 function wire(path,color,n) {
   return `<path d="${path}" fill="none" stroke="var(--panel)" stroke-width="10" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${color}" stroke-opacity=".7" stroke-width="2" stroke-linejoin="round"/>
   ${Array.from({length:n},(_,i)=>`<g style="offset-path:path('${path}');offset-distance:${(i+.45)*100/n}%;animation:travel ${2.6/speed}s linear ${-2.6*(i+.45)/n/speed}s infinite ${playing?'running':'paused'}">
   <rect x="-9" y="-6" width="18" height="12" rx="3" fill="${color}" stroke="white"/>
   <path d="M-6-4 0 1 6-4" stroke="white" fill="none"/></g>`).join('')}`;
 }
 const gateway=`<g transform="translate(0 -17)">
 <path d="M-45-31 0-49 45-31V-4Q45 31 0 54Q-45 31-45-4Z" fill="#153d8f"/>
 <path d="M-45-36 0-54 45-36V-9Q45 26 0 49Q-45 26-45-9Z" fill="${shield}" stroke="#fff" stroke-width="3"/>
 <path d="M0-49 40-33V-9Q40 23 0 43Z" fill="#001854" opacity=".17"/>
 <path d="${m.filtering?'M-20-5-5 10 22-19':'M-25-3H-13L-6-19 5 10 12-3H25'}" stroke="white" stroke-width="7" stroke-linejoin="round" fill="none"/></g>`;
 return `<style>@keyframes travel{to{offset-distance:100%}from{offset-distance:0%}}@media(prefers-reduced-motion:reduce){g{animation:none!important}}</style>
 ${wire('M130 75 H236 Q256 75 270 91 L331 151 Q338 159 347 159',blue,3)}
 ${m.rate?wire('M130 262 H236 Q256 262 270 247 L331 189 Q338 181 347 181',red,m.rate/l.scale>40?8:4):''}
 ${wire('M439 159 H626',green,3)}
 ${m.rate?wire('M439 181 H626',red,m.filtering?1:6):''}
 ${node(82,65,monitor(blue),t('正常用户|Clients'),'192.0.2.10',blue)}
 ${node(82,252,[-26,25,0].map((x,i)=>`<g transform="translate(${x} ${i===2?6:-16}) scale(.62)">${l.reflect?rack(red):monitor(red)}</g>`).join(''),l.reflect?t('反射服务器|Reflectors'):t('攻击流量源|Attack sources'),'198.51.100.0/24',red)}
 ${node(393,160,gateway,'Anti-DDoS',m.filtering?t('清洗中|FILTERING'):t('观察中|OBSERVING'),shield)}
 ${node(676,160,rack(m.load>100?red:blue),t('业务服务器|Origin'),'203.0.113.8',blue)}
 <rect x="464" y="116" width="132" height="27" rx="3" fill="var(--panel)" stroke="var(--line)"/><text x="530" y="135" font-weight="bold" fill="var(--green)">${t('业务流量|Service')}</text>
 <rect x="137" y="222" width="152" height="26" rx="3" fill="var(--panel)" stroke="var(--line)"/><text x="213" y="240" fill="var(--red)">${m.rate?l.packet:t('待机|Idle')}</text>
 <text x="530" y="212" fill="var(--red)">${m.rate?m.passed.toLocaleString('en-US')+' '+l.unit:''}</text>`;
}
function sequence(rows, step, names) {
 const lane = index => 99 + 187 * index;
 const actors = names.map((name, index) => {
   const x = lane(index);
   return `<rect x="${x-75}" y="8" width="150" height="34" rx="3" fill="var(--panel)" stroke="var(--edge)"/>
   <rect x="${x-75}" y="8" width="150" height="3" fill="${index===1?'var(--red)':'var(--blue)'}"/>
   <text x="${x}" y="30" font-size="14" font-weight="bold">${name}</text>
   <path d="M${x} 42V350" stroke="var(--edge)" stroke-dasharray="3 5"/>`;
 }).join('');
 const backgrounds = rows.map((_, index) => {
   const y = 49 + index * 50;
   return `<rect x="10" y="${y}" width="740" height="46" rx="3" fill="${index===step?'var(--soft)':'var(--panel)'}" fill-opacity="${index===step?1:.65}" stroke="var(--line)"/>`;
 }).join('');
 const messages = rows.map(([from, to, label], index) => {
   const x = lane(from), end = lane(to), y = 81 + index * 50;
   const direction = Math.sign(end - x);
   const active = index === step;
   const color = from === 1 || to === 1 ? 'var(--red)' : 'var(--blue)';
   return `<g opacity="${index>step?.64:1}">
   <circle cx="25" cy="${y-8}" r="9" fill="${active?color:'var(--soft)'}"/>
   <text x="25" y="${y-4}" font-size="10" fill="${active?'white':'var(--sub)'}">${index+1}</text>
   <path d="M${x} ${y}H${end}" stroke="${color}" stroke-width="${active?2:1.25}"/>
   <path d="M${end} ${y}l${-9*direction} -4v8Z" fill="${color}"/>
   <circle cx="${x}" cy="${y}" r="${active?4:2.5}" fill="${color}"/>
   <text x="${(x+end)/2}" y="${y-10}" font-size="14" font-weight="${active?'bold':'normal'}">${label}</text></g>`;
 }).join('');
 return backgrounds + actors + messages;
}

// Selected exchanges. The last two rows branch on the policy switch.
function exchanges(l,enabled,t) {
 const normal=[0,3,l.normal], flood=[1,2,l.packet];
 const common=[normal,flood,[2,3,l.packet],[1,2,t('重复到达|Repeated arrivals')]];
 const trace={
  'SYN Flood':[[0,3,'SYN → SYN/ACK → ACK'],[1,2,'SYN'],[2,3,'SYN'],[3,1,'SYN/ACK · '+t('未收到 ACK|No final ACK')]],
  'ACK Flood':[normal,flood,[2,3,'ACK'],[1,2,t('无匹配连接|No matching flow')]],
  'DNS Reflection':[normal,flood,[2,3,'QR=1'],[1,2,t('未匹配查询|No matching query')]],
  'NTP Reflection':[normal,flood,[2,3,'NTP reply'],[1,2,t('未知授时源|Unknown peer')]]
 };
 const decision={
  'SYN Flood':[2,1,'SYN/ACK · Cookie'],
  'ACK Flood':[1,2,'ACK × DROP'],
  'UDP Flood':[1,2,'UDP × DROP'],
  'DNS Request Flood':[1,2,'QPS > quota × DROP'],
  'DNS Reflection':[1,2,'QR=1 × DROP'],
  'HTTP GET Flood':[2,1,'HTTP 429'],
  'HTTP POST Flood':[2,1,'HTTP 429'],
  'NTP Reflection':[1,2,'NTP × DROP']
 };
 return [...(trace[l.name]||common),enabled?decision[l.name]:[1,2,l.packet],
 enabled?[2,3,l.name==='SYN Flood'?t('验证后新建 SYN|New SYN after ACK'):t('准入流量|Admitted traffic')]:[2,3,l.packet]];
}
