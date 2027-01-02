(function(root){
"use strict";
const rules={
 SIGNAL_OBSERVED:["signals",["SCOUT","ANALYST","WALLET AI"],["venue","symbol","side"]],
 DECISION_RECORDED:["agents",["KEEL CORE","DEBATE"],["agent"]],
 RISK_BLOCKED:["agents",["RISK"],["venue","symbol"]],
 POSITION_OPENED:["positions",["EXECUTOR","MONITOR"],["venue","symbol","side","network"]],
 POSITION_CLOSED:["positions",["EXECUTOR","MONITOR"],["venue","symbol","side","network"]],
 DAILY_REPORT_READY:["reports",["REPORTER"],["day"]],
 AI_REPORT_READY:["reports",["REPORTER"],["day"]],
 TRIAL_ENDING_24H:["subscription",["BILLING"],["until"]],
 TRIAL_ENDING_1H:["subscription",["BILLING"],["until"]],
 SUB_EXPIRED:["subscription",["BILLING"],["until"]],
 PAYMENT_CONFIRMED:["subscription",["BILLING"],["plan"]],
 SYSTEM_HALTED:["system",["MONITOR","RISK","KEEL CORE"],[]],
 SOURCE_STALE:["system",["MONITOR"],["venue"]],
 SYSTEM_RECOVERED:["system",["MONITOR"],[]]
};
const venues=["Bybit","BingX","WEEX","Bitunix","BloFin","XT.COM","OKX"],agents=["SCOUT","ANALYST","DEBATE","WALLET AI","RISK","EXECUTOR","MONITOR","ARBITRAGE AI","LIQUIDITY AI","QUANT AI","KEEL CORE"],plans=["FOUNDERS","MONTHLY","QUARTERLY","ANNUAL"],mandatory=["SYSTEM_HALTED","SOURCE_STALE","RISK_BLOCKED"];
const categories=["all","signals","agents","positions","reports","subscription","system"];
const labels={
 ru:{title:"Уведомления",all:"Все",signals:"Сигналы",agents:"AI-агенты",positions:"Позиции",reports:"Отчёты",subscription:"Подписка",system:"Система",denied:"Сессия не подтверждена",unknown:"Данные уведомлений не подтверждены",empty:"Уведомлений пока нет",noMatch:"Нет уведомлений по фильтру",shown:"Показано",unread:"Непрочитанные",read:"Прочитано",asof:"Данные на",demo:"Предпросмотр · синтетические события, не реальные сделки",mark:"Прочитать",markAll:"Отметить все прочитанными",attention:"Важно",signalHint:"Наблюдение рынка, не ордер и не гарантия сделки",decisionHint:"Решение зафиксировано, не разрешение на исполнение",riskHint:"Операция заблокирована RISK",haltHint:"Торговый контур остановлен",recoverHint:"Восстановление источника не включает торговлю",staleHint:"Свежесть данных не подтверждена",trialHint:"Автоматического списания нет",source:"Источник",SIGNAL_OBSERVED:"Рыночный сигнал",DECISION_RECORDED:"Решение агента",RISK_BLOCKED:"RISK заблокировал операцию",POSITION_OPENED:"Открытие позиции подтверждено",POSITION_CLOSED:"Закрытие позиции подтверждено",DAILY_REPORT_READY:"Ежедневный отчёт готов",AI_REPORT_READY:"Отчёт AI готов",TRIAL_ENDING_24H:"До завершения пробного периода не более 24 часов",TRIAL_ENDING_1H:"До завершения пробного периода не более часа",SUB_EXPIRED:"Срок подписки истёк",PAYMENT_CONFIRMED:"Оплата подтверждена",SYSTEM_HALTED:"Система остановлена",SOURCE_STALE:"Данные источника устарели",SYSTEM_RECOVERED:"Источник восстановлен",until:"До",date:"Дата отчёта",plan:"Тариф"},
 en:{title:"Notifications",all:"All",signals:"Signals",agents:"AI agents",positions:"Positions",reports:"Reports",subscription:"Subscription",system:"System",denied:"Session not verified",unknown:"Notification data not verified",empty:"No notifications yet",noMatch:"No matching notifications",shown:"Shown",unread:"Unread",read:"Read",asof:"Data as of",demo:"Preview · synthetic events, not real trades",mark:"Mark as read",markAll:"Mark all as read",attention:"Important",signalHint:"Market observation, not an order or guaranteed trade",decisionHint:"Decision recorded, not authorization to execute",riskHint:"Operation blocked by RISK",haltHint:"Trading circuit halted",recoverHint:"Source recovery does not enable trading",staleHint:"Data freshness not verified",trialHint:"No automatic charge",source:"Source",SIGNAL_OBSERVED:"Market signal",DECISION_RECORDED:"Agent decision",RISK_BLOCKED:"RISK blocked operation",POSITION_OPENED:"Position opening confirmed",POSITION_CLOSED:"Position closing confirmed",DAILY_REPORT_READY:"Daily report ready",AI_REPORT_READY:"AI report ready",TRIAL_ENDING_24H:"Free trial ends within 24 hours",TRIAL_ENDING_1H:"Free trial ends within one hour",SUB_EXPIRED:"Subscription expired",PAYMENT_CONFIRMED:"Payment confirmed",SYSTEM_HALTED:"System halted",SOURCE_STALE:"Source data stale",SYSTEM_RECOVERED:"Source recovered",until:"Until",date:"Report date",plan:"Plan"}
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const int=v=>Number.isSafeInteger(v)&&v>=0, ts=v=>int(v)&&v<=253402300799;
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const check=(k,v)=>{
 if(k==="venue")return venues.includes(v);if(k==="agent")return agents.includes(v);if(k==="plan")return plans.includes(v);
 if(k==="symbol")return typeof v==="string"&&/^[A-Z0-9]{2,20}$/.test(v);
 if(k==="side")return ["LONG","SHORT"].includes(v);if(k==="network")return ["MAINNET","TESTNET"].includes(v);
 if(k==="until")return ts(v);
 if(k==="day"){if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return !Number.isNaN(+d)&&d.toISOString().slice(0,10)===v&&v.slice(0,4)!=="0000";}
 return false;
};
function read(raw,now,authorized){
 if(authorized!==true||!raw||raw.schema!==1||!ts(now)||!ts(raw.as_of)||raw.as_of>now+5||now-raw.as_of>90||!int(raw.total)||!int(raw.unread)||raw.unread>raw.total||!Array.isArray(raw.events)||raw.events.length>100||raw.events.length>raw.total)return null;
 const events=[],ids=new Set();
 for(const x of raw.events){
  if(!x||typeof x.id!=="string"||!/^[A-Za-z0-9_-]{1,64}$/.test(x.id)||ids.has(x.id)||typeof x.kind!=="string"||!own(rules,x.kind)||!ts(x.at)||x.at>now||x.at>raw.as_of||typeof x.read!=="boolean"||!x.meta||typeof x.meta!=="object"||Array.isArray(x.meta))return null;
  const [category,sources,keys]=rules[x.kind];
  if(!sources.includes(x.source)||Object.keys(x.meta).length!==keys.length||!keys.every(k=>own(x.meta,k)&&check(k,x.meta[k])))return null;
  if(x.kind.startsWith("TRIAL_ENDING_")){
   const delta=x.meta.until-x.at,window=x.kind.endsWith("24H")?86400:3600;
   if(delta<=0||delta>window||window===86400&&delta<=3600)return null;
  }
  if(x.kind==="SUB_EXPIRED"&&x.meta.until>x.at)return null;
  const readAt=x.read_at??null;
  if(readAt!==null&&(!x.read||!ts(readAt)||readAt<x.at||readAt>now||readAt>raw.as_of))return null;
  if(own(x,"read_at")&&x.read!==(readAt!==null))return null;
  const body=x.report_body??null;
  if(body!==null&&(category!=="reports"||typeof body!=="string"||!body.trim()))return null;
  ids.add(x.id);events.push({id:x.id,kind:x.kind,source:x.source,at:x.at,read:x.read,read_at:readAt,report_body:body,category,meta:Object.fromEntries(keys.map(k=>[k,x.meta[k]]))});
 }
 const pageUnread=events.filter(x=>!x.read).length;
 if(pageUnread>raw.unread||events.length-pageUnread>raw.total-raw.unread)return null;
 return {as_of:raw.as_of,total:raw.total,unread:raw.unread,events:events.sort((a,b)=>b.at-a.at||(a.id<b.id?1:a.id>b.id?-1:0))};
}
function render(raw,o={}){
 const lang=o.lang==="en"?"en":"ru",t=labels[lang],h=esc,now=o.now??Math.floor(Date.now()/1000);
 const notice=x=>'<p class="muted kn-note">'+h(x)+'</p>';
 const head='<div class="keel-notices" lang="'+lang+'">'+(o.demo===true?'<div class="kn-preview">'+h(t.demo)+'</div>':"");
 if(o.authorized!==true)return head+notice(t.denied)+'</div>';
 const d=read(raw,now,true);
 if(!d)return head+notice(t.unknown)+'</div>';
 const date=v=>new Intl.DateTimeFormat(lang==="en"?"en-GB":"ru-RU",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(v*1000))+" UTC";
 const category=categories.includes(o.category)?o.category:"all";
 const rows=d.events.filter(x=>(category==="all"||x.category===category)&&(!o.unreadOnly||!x.read));
 const hint={SIGNAL_OBSERVED:"signalHint",DECISION_RECORDED:"decisionHint",RISK_BLOCKED:"riskHint",SYSTEM_HALTED:"haltHint",SYSTEM_RECOVERED:"recoverHint",SOURCE_STALE:"staleHint",TRIAL_ENDING_24H:"trialHint",TRIAL_ENDING_1H:"trialHint"};
 const entries=rows.map(x=>{
  const m=x.meta,details=[m.venue,m.symbol,m.side,m.network,m.agent,m.plan,m.day?t.date+": "+m.day:null,m.until!==undefined?t.until+": "+date(m.until):null].filter(Boolean).join(" · ");
  const critical=mandatory.includes(x.kind),title=h(t[x.kind]),button=o.demo===true&&!x.read?'<button type="button" class="ghost kn-mark" data-kn-read="'+h(x.id)+'">'+h(t.mark)+'</button>':"";
  return '<article class="card kn-event '+(critical?"kn-critical":"")+'"><div class="kn-entry-head"><span class="kn-category">'+h(t[x.category])+'</span><span class="kn-time">'+h(date(x.at))+'</span></div><div class="kn-title"><b>'+title+'</b>'+(!x.read?'<span class="kn-dot" aria-label="'+h(t.unread)+'"></span>':'<small>'+h(t.read)+(x.read_at!==null?' · '+h(date(x.read_at)):'')+'</small>')+'</div>'+(details?'<p class="kn-detail">'+h(details)+'</p>':"")+(x.report_body!==null?'<p class="kn-detail kn-report-body">'+h(x.report_body)+'</p>':"")+(hint[x.kind]?notice(t[hint[x.kind]]):"")+'<div class="kn-bottom"><span>'+h(t.source)+": "+h(x.source)+'</span>'+(critical?'<span class="kn-important">'+h(t.attention)+'</span>':"")+button+'</div></article>';
 }).join("");
 return head+'<div class="kn-summary"><strong>'+h(t.unread)+": "+d.unread+'</strong><span>'+h(t.asof)+": "+h(date(d.as_of))+'</span></div>'+(o.demo===true&&d.events.some(x=>!x.read)?'<button type="button" class="ghost kn-mark" data-kn-all="1">'+h(t.markAll)+'</button>':"")+'<p class="kn-count">'+h(t.shown)+": "+rows.length+" / "+d.total+'</p>'+(entries||notice(d.total===0?t.empty:d.events.length===0?t.unknown:t.noMatch))+'</div>';
}
const api=Object.freeze({read,render,labels,categories});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KeelNotices=api;
})(typeof globalThis!=="undefined"?globalThis:this);
