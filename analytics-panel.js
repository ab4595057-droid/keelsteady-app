(function(root){
"use strict";
const STR={futures:"AI Futures Trading",wallet:"Solana Smart Money",funding:"Funding Arbitrage",spread:"Cross-Exchange Spread Arbitrage",carry:"Cash & Carry"};
const GROUP={exchange:["futures","funding","spread","carry"],wallet:["wallet"]};
const AG=["SCOUT","ANALYST","DEBATE","WALLET AI","RISK","EXECUTOR","MONITOR","ARBITRAGE AI","LIQUIDITY AI","QUANT AI","KEEL CORE"];
const labels={
ru:{title:"Аналитика",exchange:"Биржевой контур",wallet:"Solana · кошельки",demo:"Предпросмотр · синтетические данные, не реальная прибыль",denied:"Сессия не подтверждена",unknown:"Подтверждённых данных нет",period:"Период",capital:"Капитал на конец периода",curve:"История капитала",change:"Изменение капитала без внешних потоков",flow:"Чистые внешние потоки",return:"Доходность без внешних потоков",drawdown:"Макс. просадка по наблюдаемым точкам",net:"Net PnL закрытых циклов",cycles:"Закрытые циклы",win:"Win rate",pf:"Profit factor",fees:"Комиссии",funding:"Funding (нетто)",wins:"Прибыльные",losses:"Убыточные",breakeven:"Безубыточные",strategies:"Эффективность стратегий",agents:"Активность AI-агентов",decisions:"История решений",count:"Решения",candidate:"Кандидаты на сделку",blocked:"Блокировки RISK",TRADE_CANDIDATE:"Кандидат на сделку",NO_TRADE:"Без сделки",RISK_BLOCKED:"Блокировка RISK",noDecisions:"Подтверждённых решений за период нет",noCycles:"Закрытых циклов нет — эффективность не доказана",flowsHint:"Есть внешние потоки: простая доходность и просадка не рассчитываются",scopeHint:"Капитал контуров не суммируется. Баланс UTA не считается капиталом Linear USDT.",decisionHint:"Решение агента не является фактом исполнения",at:"На",first:"Начало",last:"Конец",min:"Минимум",max:"Максимум",point:"Точка",time:"Время",agent:"Агент",outcome:"Решение",strategy:"Стратегия",profit:"Результат",notverified:"—"},
en:{title:"Analytics",exchange:"Exchange strategies",wallet:"Solana wallets",demo:"Preview · synthetic data, not real profit",denied:"Session not verified",unknown:"No verified data",period:"Period",capital:"Closing equity",curve:"Equity history",change:"Equity change excluding external flows",flow:"Net external flows",return:"Return without external flows",drawdown:"Maximum observed drawdown",net:"Net PnL of closed cycles",cycles:"Closed cycles",win:"Win rate",pf:"Profit factor",fees:"Fees",funding:"Net funding",wins:"Profitable",losses:"Losing",breakeven:"Break-even",strategies:"Strategy performance",agents:"AI agent activity",decisions:"Decision history",count:"Decisions",candidate:"Trade candidates",blocked:"Risk blocks",TRADE_CANDIDATE:"Trade candidate",NO_TRADE:"No trade",RISK_BLOCKED:"Risk blocked",noDecisions:"No verified decisions in period",noCycles:"No closed cycles — effectiveness not established",flowsHint:"External flows present: simple return and drawdown not calculated",scopeHint:"Capital scopes are not aggregated. UTA equity is not treated as Linear USDT capital.",decisionHint:"Agent decision is not evidence of execution",at:"As of",first:"Start",last:"End",min:"Minimum",max:"Maximum",point:"Point",time:"Time",agent:"Agent",outcome:"Decision",strategy:"Strategy",profit:"Result",notverified:"—"}
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const si=v=>Number.isSafeInteger(v),nn=v=>si(v)&&v>=0,ts=v=>nn(v)&&v<=253402300799;
const optionalInt=v=>v===null||si(v);
function basis(n,d){if(d<=0n)return null;const a=n<0n?-n:n;let x=a*10000n/d; if(2n*(a*10000n%d)>=d)x++;if(n<0n)x=-x;return x>BigInt(Number.MAX_SAFE_INTEGER)||x<BigInt(-Number.MAX_SAFE_INTEGER)?null:Number(x);}
function performance(x){
 if(x===null)return null;
 if(!x||!["closed_count","wins","losses","breakeven","fees_cents"].every(k=>nn(x[k]))||!si(x.net_cents)||!si(x.funding_cents)||BigInt(x.wins)+BigInt(x.losses)+BigInt(x.breakeven)!==BigInt(x.closed_count))return undefined;
 const wr=x.closed_count?basis(BigInt(x.wins),BigInt(x.closed_count)):null;
 if(x.win_rate_bps!==wr||!(x.profit_factor_milli===null||nn(x.profit_factor_milli))||x.losses===0&&x.profit_factor_milli!==null||x.losses>0&&x.profit_factor_milli===null)return undefined;
 if(!x.closed_count&&(x.net_cents!==0||x.fees_cents!==0||x.funding_cents!==0))return undefined;
 return Object.fromEntries(["closed_count","wins","losses","breakeven","net_cents","fees_cents","funding_cents","win_rate_bps","profit_factor_milli"].map(k=>[k,x[k]]));
}
function read(raw,now,authorized,scope){
 if(authorized!==true||!raw||!["exchange","wallet"].includes(scope)||raw.schema!==1||raw.scope!==scope||raw.currency!=="USD"||!ts(now)||!ts(raw.as_of)||raw.as_of>now+5||now-raw.as_of>90||!ts(raw.from)||!ts(raw.to)||!(raw.from<raw.to&&raw.to<=now&&raw.to<=raw.as_of))return null;
 const fields=["equity_change_ex_flows_cents","external_flows_cents","return_bps","drawdown_bps"];
 if(!fields.every(k=>optionalInt(raw[k]))||!(raw.flow_count===null||nn(raw.flow_count))||(raw.flow_count===null)!==(raw.external_flows_cents===null)||raw.flow_count===0&&raw.external_flows_cents!==0)return null;
 const eq=raw.equity;
 if(eq!==null&&(!Array.isArray(eq)||eq.length<2||eq.length>500||!eq.every((x,j)=>x&&ts(x.at)&&nn(x.cents)&&(!j||x.at>eq[j-1].at))||eq[0].at!==raw.from||eq.at(-1).at!==raw.to))return null;
 if(eq===null||raw.flow_count===null){if(raw.equity_change_ex_flows_cents!==null)return null;}else if(BigInt(eq.at(-1).cents)-BigInt(eq[0].cents)-BigInt(raw.external_flows_cents)!==BigInt(raw.equity_change_ex_flows_cents??Number.MIN_SAFE_INTEGER)||raw.equity_change_ex_flows_cents===null)return null;
 if(eq===null||raw.flow_count!==0||eq[0].cents===0){if(raw.return_bps!==null||raw.drawdown_bps!==null)return null;}
 else {
  let peak=BigInt(eq[0].cents),dn=0n,dd=1n;
  for(const p of eq){const x=BigInt(p.cents);if(x>peak)peak=x;const n=peak-x;if(n*dd>dn*peak){dn=n;dd=peak;}}
  if(raw.return_bps!==basis(BigInt(eq.at(-1).cents)-BigInt(eq[0].cents),BigInt(eq[0].cents))||raw.drawdown_bps!==basis(dn,dd))return null;
 }
 const performanceValue=performance(raw.performance);
 if(performanceValue===undefined||scope==="wallet"&&performanceValue?.funding_cents!==undefined&&performanceValue.funding_cents!==0)return null;
 if(!Array.isArray(raw.strategies)||raw.strategies.length!==GROUP[scope].length||!raw.strategies.every(x=>x&&GROUP[scope].includes(x.id))||new Set(raw.strategies.map(x=>x.id)).size!==GROUP[scope].length)return null;
 const strategies=raw.strategies.map(x=>({id:x.id,metrics:performance(x.metrics)}));
 if(strategies.some(x=>x.metrics===undefined)||strategies.some(x=>(x.metrics===null)!==(performanceValue===null)))return null;
 if(performanceValue&&!["closed_count","wins","losses","breakeven","net_cents","fees_cents","funding_cents"].every(k=>strategies.reduce((a,x)=>a+BigInt(x.metrics[k]),0n)===BigInt(performanceValue[k])))return null;
 const agents=raw.agents;
 if(agents!==null&&(!Array.isArray(agents)||agents.length!==AG.length||new Set(agents.map(x=>x?.id)).size!==AG.length||!agents.every(x=>x&&AG.includes(x.id)&&[x.count,x.candidates,x.blocked].every(nn)&&BigInt(x.candidates)+BigInt(x.blocked)<=BigInt(x.count))))return null;
 const decisions=raw.decisions;
 if((agents===null)!==(decisions===null))return null;
 if(decisions!==null&&(!Array.isArray(decisions)||decisions.length>30||!decisions.every(x=>x&&typeof x.id==="string"&&/^[A-Za-z0-9_-]{1,64}$/.test(x.id)&&AG.includes(x.agent)&&ts(x.at)&&x.at>raw.from&&x.at<=raw.to&&["TRADE_CANDIDATE","NO_TRADE","RISK_BLOCKED"].includes(x.outcome))||new Set(decisions.map(x=>x.id)).size!==decisions.length))return null;
 if(agents){
  const total=agents.reduce((sum,a)=>sum+BigInt(a.count),0n);
  if(BigInt(decisions.length)!==(total>30n?30n:total))return null;
  if(agents.some(a=>decisions.filter(x=>x.agent===a.id).length>a.count||decisions.filter(x=>x.agent===a.id&&x.outcome==="TRADE_CANDIDATE").length>a.candidates||decisions.filter(x=>x.agent===a.id&&x.outcome==="RISK_BLOCKED").length>a.blocked||decisions.filter(x=>x.agent===a.id&&x.outcome==="NO_TRADE").length>a.count-a.candidates-a.blocked))return null;
  if(decisions.some((x,i)=>i>0&&(x.at>decisions[i-1].at||x.at===decisions[i-1].at&&x.id>=decisions[i-1].id)))return null;
 }
 return {as_of:raw.as_of,from:raw.from,to:raw.to,equity:eq?.map(x=>({at:x.at,cents:x.cents}))??null,...Object.fromEntries(fields.map(k=>[k,raw[k]])),flow_count:raw.flow_count,performance:performanceValue,strategies,agents,decisions};
}
function render(raw,o={}){
 const lang=o.lang==="en"?"en":"ru",t=labels[lang],h=esc,now=o.now??Math.floor(Date.now()/1000),scope=o.scope==="wallet"?"wallet":"exchange";
 const html='<div class="ks-analytics" lang="'+lang+'">'+(o.demo===true?'<div class="kan-preview">'+h(t.demo)+'</div>':"");
 const note=x=>'<p class="muted kan-note">'+h(x)+'</p>';
 if(o.authorized!==true)return html+note(t.denied)+'</div>';
 const d=read(raw,now,true,scope),p=d?.performance;
 const date=v=>v==null?"—":new Intl.DateTimeFormat(lang==="en"?"en-GB":"ru-RU",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(v*1000))+" UTC";
 const scaled=(n,scale,digits,suffix)=>{if(n==null)return "—";const z=BigInt(n),v=z<0n?-z:z,base=BigInt(scale);return (z<0n?"−":"")+(v/base).toLocaleString(lang==="en"?"en-US":"ru-RU")+(lang==="en"?".":",")+String(v%base).padStart(digits,"0")+suffix;};
 const money=v=>scaled(v,100,2," USD"),pct=v=>scaled(v,100,2,"%"),factor=v=>scaled(v,1000,3,"");
 const card=(k,b)=>'<section class="card kan-card"><h2>'+h(k)+'</h2>'+b+'</section>';
 const kv=(k,v)=>'<div class="kan-kv"><span>'+h(k)+'</span><b>'+h(v??"—")+'</b></div>';
 const metric=(k,v)=>'<div class="card kan-metric"><span>'+h(k)+'</span><strong>'+h(v??"—")+'</strong></div>';
 const metrics='<div class="kan-metrics">'+metric(t.capital,money(d?.equity?.at(-1)?.cents))+metric(t.net,money(p?.net_cents))+metric(t.return,pct(d?.return_bps))+metric(t.drawdown,pct(d?.drawdown_bps))+'</div>';
 const chart=card(t.curve,d?.equity?'<div class="kan-chart"><canvas data-kan-chart role="img" aria-label="'+h(t.curve+" · "+t.first+": "+money(d.equity[0].cents)+" · "+t.last+": "+money(d.equity.at(-1).cents))+'"></canvas></div><div class="kan-ends"><span>'+h(date(d.from))+'</span><span>'+h(date(d.to))+'</span></div>'+kv(t.first,money(d.equity[0].cents))+kv(t.last,money(d.equity.at(-1).cents))+kv(t.min,money(Math.min(...d.equity.map(x=>x.cents))))+kv(t.max,money(Math.max(...d.equity.map(x=>x.cents))))+kv(t.change,money(d.equity_change_ex_flows_cents))+kv(t.flow,money(d.external_flows_cents))+(d.flow_count>0?note(t.flowsHint):""):note(t.unknown));
 const trade=card(t.net,kv(t.cycles,p?.closed_count)+kv(t.wins,p?.wins)+kv(t.losses,p?.losses)+kv(t.breakeven,p?.breakeven)+kv(t.win,pct(p?.win_rate_bps))+kv(t.pf,factor(p?.profit_factor_milli))+kv(t.fees,money(p?.fees_cents))+kv(t.funding,money(p?.funding_cents))+(p?.closed_count===0?note(t.noCycles):""));
 const st=card(t.strategies,GROUP[scope].map(k=>{const x=d?.strategies.find(x=>x.id===k)?.metrics;return '<div class="kan-strategy"><b>'+h(STR[k])+'</b>'+kv(t.cycles,x?.closed_count)+kv(t.profit,money(x?.net_cents))+kv(t.win,pct(x?.win_rate_bps))+(x?.closed_count===0?note(t.noCycles):"")+'</div>';}).join(""));
 const agent=card(t.agents,note(t.decisionHint)+(d?.agents?'<div class="kan-table-wrap"><table class="kan-table"><thead><tr>'+[t.agent,t.count,t.candidate,t.blocked].map(x=>'<th>'+h(x)+'</th>').join("")+'</tr></thead><tbody>'+d.agents.map(x=>'<tr><td>'+h(x.id)+'</td><td>'+x.count+'</td><td>'+x.candidates+'</td><td>'+x.blocked+'</td></tr>').join("")+'</tbody></table></div>':note(t.unknown)));
 const decisions=card(t.decisions,d?.decisions?d.decisions.length?d.decisions.map(x=>'<div class="kan-entry"><div><b>'+h(x.agent)+'</b><small>'+h(date(x.at))+'</small></div><b>'+h(t[x.outcome])+'</b></div>').join(""):note(t.noDecisions):note(t.unknown));
 return html+'<div class="kan-meta"><b>'+h(t[scope])+'</b><span>'+h(d?t.period+": "+date(d.from)+" — "+date(d.to):t.unknown)+'</span></div>'+note(t.scopeHint)+metrics+'<div class="kan-grid">'+chart+trade+st+agent+decisions+'</div></div>';
}
function draw(host,raw,o={}){
 const c=host?.querySelector?.("[data-kan-chart]"),d=read(raw,o.now??Math.floor(Date.now()/1000),o.authorized,o.scope);
 if(!c||!d?.equity)return false;
 const rect=c.getBoundingClientRect();const w=Math.max(260,Math.floor(rect.width)),height=200,ratio=Math.min(2,typeof devicePixelRatio==="number"?devicePixelRatio:1);
 c.width=w*ratio;c.height=height*ratio;const ctx=c.getContext("2d");if(!ctx)return false;ctx.scale(ratio,ratio);
 const points=d.equity,vals=points.map(x=>x.cents),lo=Math.min(...vals),hi=Math.max(...vals),span=Math.max(hi-lo,1),padding=14;
 const x=p=>padding+(p.at-d.from)/(d.to-d.from)*(w-2*padding),y=p=>height-padding-(p.cents-lo)/span*(height-2*padding);
 ctx.strokeStyle="#30343a";ctx.lineWidth=1;for(let j=0;j<4;j++){const v=padding+j*(height-2*padding)/3;ctx.beginPath();ctx.moveTo(padding,v);ctx.lineTo(w-padding,v);ctx.stroke();}
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(x(p),y(p)):ctx.moveTo(x(p),y(p)));ctx.strokeStyle="#10b981";ctx.lineWidth=2;ctx.stroke();
 return true;
}
const api=Object.freeze({read,render,draw,labels});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KeelAnalytics=api;
})(typeof globalThis!=="undefined"?globalThis:this);
