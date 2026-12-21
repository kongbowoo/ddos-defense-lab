// Distinguish people and compromised endpoints even without color.
function clientUser(color) {
 return `<g stroke="${color}" stroke-width="2.3" stroke-linejoin="round" fill="var(--panel)">
  <path d="M-33 20V4Q-32-6-15-10H-4Q12-6 13 7V21Z"/>
  <path d="M-32 18V4Q-30-5-16-9L-10 0-4-9Q11-5 12 6V18Z" fill="${color}" fill-opacity=".16" stroke="none"/>
  <path d="M-16-15V-8L-10-1-4-8V-15"/>
  <path d="M-24-28Q-24-43-10-43T4-28V-23Q2-10-10-10T-24-23Z"/>
  <path d="M-24-24Q-29-44-11-45Q6-46 4-25Q-3-27-6-34Q-12-26-24-24Z" fill="${color}"/>
  <path d="M-14-19Q-10-16-6-19M-24 6V15H-13" fill="none" stroke-linecap="round"/>
  <path d="M-10 0H37L32 24H-6Z"/>
  <path d="M-7 3H34L30 21H-4Z" fill="${color}" fill-opacity=".13" stroke="none"/>
  <path d="M-16 24H38L34 29H-12Z"/>
  <path d="M8 11L12 15 20 7" fill="none" stroke-width="3"/>
 </g>`
}

function botnet(color) {
 return `<g stroke="${color}" stroke-width="2.3" stroke-linejoin="round" fill="var(--panel)">
  <path d="M0-5V8M-31 11V3H31V11" fill="none"/>
  <path d="M-23-12L-15-35Q-11-46 0-46T15-35L23-12 13-6H-13Z"/>
  <path d="M-22-13L-14-35Q0-54 14-35L22-13 12-7H-12Z" stroke="none" fill="${color}" fill-opacity=".23"/>
  <path d="M-14-24L0-35 14-24 10-11 0-5-10-11Z" fill="${color}"/>
  <path d="M-9-23L-3-20M9-23L3-20" stroke="var(--panel)" stroke-width="3"/>
  ${[-30,0,30].map(x=>`<g transform="translate(${x} 11)">
    <path d="M-12 0H12V16H-12ZM0 16V21M-7 21H7"/>
    <path d="M-4 4L4 12M4 4L-4 12"/>
  </g>`).join('')}
 </g>`
}

// Equipment icons share the same isometric axes and outline weight.
function rack(color) {
 return `<g stroke="${color}" stroke-width="1.6" stroke-linejoin="round">
 <path d="M-33-27 3-44 36-28 0-11Z" fill="var(--panel)"/>
 <path d="M-33-27 0-11V36L-33 20Z" fill="var(--panel)"/>
 <path d="M0-11 36-28V19L0 36Z" fill="var(--panel)"/>
 <path d="M0-11 36-28V19L0 36Z" fill="${color}" fill-opacity=".12"/>
 <path d="m-19-27 22-10 18 9-21 10Z" fill="${color}" fill-opacity=".14"/>
 ${[0,14,28].map(y=>`<g transform="translate(0 ${y})">
 <path d="m-29-20 25 12v8l-25-12Z" fill="${color}" fill-opacity=".09"/>
 <path d="m-25-15 12 6" stroke-width="1.2"/>
 <ellipse cx="-8" cy="-6" rx="1.25" ry="1.55" fill="${color}" stroke="none"/>
 <path d="m9-10 18-9m-18 13 18-9" stroke-opacity=".55" stroke-width="1"/>
 </g>`).join('')}</g>`;
}
function monitor(color) {
 return `<g stroke="${color}" stroke-width="1.6" stroke-linejoin="round">
 <path d="M-37 10-5-5 39 16 8 32-37 11V15L8 36 39 20V16" fill="var(--panel)"/>
 <path d="m8 32 31-16v4L8 36Z" fill="${color}" fill-opacity=".14"/>
 <path d="M-37 10V-33l6-3L8-17V30Z" fill="var(--panel)"/>
 <path d="M-37 10V-33L3-14v43Z" fill="${color}" fill-opacity=".11"/>
 <path d="M-32 8v-34l30 15v34Z" fill="var(--panel)"/>
 <path d="m-28 1 7 3 4-9 5 15 6 2" fill="none" stroke-width="1.35"/>
 <path d="m10 13 12-6 11 5-12 6Z" fill="${color}" fill-opacity=".13"/>
 <path d="m7 23 7-4 6 3-7 4Z" fill="${color}" fill-opacity=".13"/>
 </g>`;
}
function appliance(color, filtering) {
 return `<g stroke="${color}" stroke-width="1.7" stroke-linejoin="round">
 <path d="m-43-4 43-21 43 21L0 17Z" fill="var(--panel)"/>
 <path d="M-43-4 0 17v20l-43-21Z" fill="var(--panel)"/>
 <path d="M0 17 43-4v20L0 37Z" fill="var(--panel)"/>
 <path d="M0 17 43-4v20L0 37Z" fill="${color}" fill-opacity=".13"/>
 <path d="m-37 5 9 4v6l-9-4Zm14 7 9 4v6l-9-4Z" fill="${color}" fill-opacity=".15"/>
 <path d="m11 22 22-11m-22 15 22-11" fill="none" stroke-opacity=".55"/>
 <path d="M-23-44 0-53 23-44v14Q23-14 0-2q-23-12-23-28Z" fill="var(--panel)" stroke-width="2"/>
 <path d="M0-49 19-42v12Q19-17 0-6Z" fill="${color}" fill-opacity=".12" stroke="none"/>
 <path d="${filtering?'M-10-29l7 7 13-16':'M-11-29h5l3-8 5 14 4-6h5'}" fill="none" stroke-width="2.6" stroke-linecap="round"/>
 </g>`;
}
function topology(l,m,t,playing,speed) {
 const blue='var(--blue)', red='var(--red)', green='var(--green)';
 const shield=m.filtering?green:blue;
 function node(x,y,graphic,label,tag,color) {
   return `<g transform="translate(${x} ${y})">
   <path d="m-47 23 48-24 55 27L8 50Z" fill="${color}" opacity=".10"/>
   <path d="m-48 17 48-24 48 24L0 41Z" fill="var(--panel)" stroke="${color}" stroke-opacity=".26"/>
   ${graphic}
   <text y="69" font-weight="bold" font-size="16">${label}</text>
   <text y="86" fill="var(--sub)" font-size="12">${tag}</text></g>`;
 }
 function wire(path,color,n) {
   return `<path d="${path}" fill="none" stroke="var(--panel)" stroke-width="10" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${color}" stroke-opacity=".48" stroke-width="1.8" stroke-dasharray="5 5" stroke-linejoin="round"/>
   ${Array.from({length:n},(_,i)=>`<g style="offset-path:path('${path}');offset-distance:${(i+.45)*100/n}%;animation:travel ${2.6/speed}s linear ${-2.6*(i+.45)/n/speed}s infinite ${playing?'running':'paused'}">
   <rect x="-9" y="-6" width="18" height="12" fill="${color}" stroke="white"/>
   <path d="M-6-4 0 1 6-4" stroke="white" fill="none"/></g>`).join('')}`;
 }
 const gateway=appliance(shield,m.filtering);
 return `<style>@keyframes travel{to{offset-distance:100%}from{offset-distance:0%}}@media(prefers-reduced-motion:reduce){g{animation:none!important}}</style>
 ${wire('M130 81 H230 Q250 81 264 96 L325 161 Q337 173 350 173',blue,3)}
 ${m.rate?wire('M130 267 H238 Q254 267 268 253 L327 199 Q337 190 350 190',red,m.rate/l.scale>40?8:4):''}
 ${wire('M436 173 H643',green,3)}
 ${m.passed?wire('M436 192 H643',red,m.filtering?1:5):''}
 ${node(82,65,clientUser(blue),t('正常用户|User'),'192.0.2.10',blue)}
 ${node(82,252,l.reflect?[-26,25,0].map((x,i)=>`<g transform="translate(${x} ${i===2?6:-16}) scale(.62)">${rack(red)}</g>`).join(''):botnet(red),l.reflect?t('反射服务器|Reflectors'):t('僵尸网络|Botnet'),'198.51.100.0/24',red)}
 ${node(393,160,gateway,l.edge?t(l.edge):'Anti-DDoS',m.filtering?t('清洗中|FILTERING'):t('观察中|OBSERVING'),shield)}
 ${node(676,160,rack(m.load>100?red:blue),t(l.origin||'业务服务器|Origin'),'203.0.113.8',m.load>100?red:blue)}
 <text x="534" y="151" font-size="14" font-weight="bold" fill="var(--green)">${t('业务流量|Service')}</text>
 <text x="202" y="300" font-size="13" fill="var(--red)">${m.rate?l.packet:t('待机|Idle')}</text>
 <text x="534" y="219" font-size="13" fill="var(--red)">${m.passed?m.passed.toLocaleString('en-US')+' '+l.unit:''}</text>`;
}
function sequence(rows, step, names, t) {
 const lane = index => 153 + 173 * index;
 const tags = ['192.0.2.10','198.51.100.0/24','—','203.0.113.8'];
 const phases = ['基线|BASELINE','上升|RAMP','峰值|PEAK','检测|DETECT','处置|MITIGATE','验证|VERIFY'];
 const actors = names.map((name, index) => {
   const x = lane(index);
   return `<text x="${x}" y="20" font-size="15" font-weight="bold">${name}</text>
   <text x="${x}" y="37" font-size="12" fill="var(--sub)">${tags[index]}</text>
   <path d="M${x} 48V352" stroke="var(--edge)" stroke-dasharray="5 5"/>`;
 }).join('');
 const messages = rows.map(([from, to, label], index) => {
   const x = lane(from), end = lane(to), y = 62 + index * 49;
   const angle = Math.atan2(23, end - x) * 180 / Math.PI;
   const active = index === step;
   const colors = ['var(--blue)','var(--red)','var(--red)','var(--blue)','#805bbd','var(--green)'];
   const color = colors[index];
   const middle = (x + end) / 2;
   return `<path d="M8 ${y-10}H752" stroke="var(--line)"/>
   <text x="12" y="${y+5}" text-anchor="start" font-size="11" fill="${active?color:'var(--sub)'}">${index+1} · ${t(phases[index])}</text>
   <g opacity="${index>step?.62:1}">
   <path d="M${x} ${y}L${end} ${y+23}" stroke="${color}" stroke-width="${active?2.5:1.7}"/>
   <path d="M${end} ${y+23}l-9 -4v8Z" fill="${color}" transform="rotate(${angle} ${end} ${y+23})"/>
   <circle cx="${x}" cy="${y}" r="2.8" fill="${color}"/>
   <text x="${middle}" y="${y+3}" font-size="13" font-weight="bold" fill="${color}" transform="rotate(${end>x?angle:angle-180} ${middle} ${y+3})">${label}</text></g>`;
 }).join('');
 return actors + messages;
}

// Selected exchanges. The last two rows branch on the policy switch.
function exchanges(l,enabled,t) {
 const normal=[0,3,l.normal], flood=[1,2,l.packet];
 const common=[normal,flood,[2,3,l.packet],[1,2,t('重复到达|Repeated arrivals')]];
 const trace={
  'GTP Flood (GTP-U)':[normal,flood,[2,3,'GTP-U · G-PDU'],[3,2,t('对端速率与隧道状态异常|Peer rate and tunnel anomalies')]],
  'TCP Connection Flood':[normal,[1,2,'SYN → SYN/ACK → ACK'],[2,3,'TCP · ESTABLISHED'],[3,2,t('已建立连接占用过高|Established sessions above budget')]],
  'SYN Flood':[[0,3,'SYN → SYN/ACK → ACK'],[1,2,'SYN'],[2,3,'SYN'],[3,1,'SYN/ACK · '+t('未收到 ACK|No final ACK')]],
  'ACK Flood':[normal,flood,[2,3,'ACK'],[1,2,t('无匹配连接|No matching flow')]],
  'DNS Reflection':[normal,flood,[2,3,'QR=1'],[1,2,t('未匹配查询|No matching query')]],
  'NTP Reflection':[normal,flood,[2,3,'NTP reply'],[1,2,t('未知授时源|Unknown peer')]]
 };
 const decision={
  'GTP Flood (GTP-U)':[1,2,t('校验对端与隧道 · 超额过滤|Validate tunnel · police excess')],
  'ARP Flood':[1,2,t('ARP 端口限速 ×|ARP policing ×')],
  'DHCP Flood':[1,2,t('DHCP 请求限速 ×|DHCP policing ×')],
  'HTTPS Flood':[2,1,'HTTP 429 · TLS'],
  'QUIC Flood':[1,2,t('握手超预算 ×|Handshake budget ×')],
  'TCP Connection Flood':[1,2,t('超出连接配额 ×|Over quota ×')],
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
