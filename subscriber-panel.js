/* KeelSteady subscriber readback UI. No fetch, payment, storage or trading. */
(function(root){
"use strict";
const PLANS=Object.freeze({FOUNDERS:[20,30],MONTHLY:[40,30],QUARTERLY:[100,90],ANNUAL:[400,365]});
Object.values(PLANS).forEach(Object.freeze);
const S={ru:{
 title:"Личный кабинет", subscription:"Подписка", referrals:"Реферальная программа", history:"История оплат", notAvailable:"Данные пока не подтверждены", noData:"Подтверждённых данных нет", noPayments:"Оплат пока нет", noInvites:"Приглашений пока нет", status:"Статус подписки", active:"Активна", trial:"Бесплатный период", suspended:"Пробный доступ приостановлен", expired:"Срок истёк", none:"Нет подписки", admin:"Администратор", until:"Действует до", remaining:"Осталось", days:"дн.", hours:"ч.", minutes:"мин.", rate:"20% с первой успешной оплаты", noRenew:"С продлений начислений нет", invited:"Приглашено", paid:"Оплатили", earned:"Начислено", sent:"Выплачено", due:"К выплате", link:"Персональная ссылка", copy:"Скопировать", share:"Поделиться", noLink:"Ссылка ещё не подтверждена", copyOk:"Ссылка скопирована", copyFail:"Не удалось скопировать ссылку", free:"3 дня бесплатно", freeDesc:"За подписку на официальный Telegram-канал. Один раз на аккаунт.", options:"Тарифы", FOUNDERS:"Первый месяц", MONTHLY:"Месяц", QUARTERLY:"Квартал", ANNUAL:"Год", duration:"дней", plan:"Тариф", blocked:"Подключение оплаты и активации ожидает подтверждения", expiredTrial:"Подпишитесь на канал снова, чтобы вернуть оставшееся время.", demo:"Образец интерфейса · тестовые данные, не реальные суммы", paidAccess:"Оплата не включает торговлю", invites:"Приглашённые пользователи", firstOnly:"Только первая оплата", confirmed:"Оплачено", unknown:"—", available:"Доступ к функциям определяется отдельно", firstUnavailable:"Скидка только для первой оплаты", firstUnknown:"Право на скидку не подтверждено", firstEligible:"Для новых подписчиков", details:"Сведения", total:"Сумма"},
 en:{title:"Subscriber account",subscription:"Subscription",referrals:"Referral program",history:"Payment history",notAvailable:"Data not yet verified",noData:"No verified data available",noPayments:"No payments yet",noInvites:"No invitations yet",status:"Subscription status",active:"Active",trial:"Free trial",suspended:"Trial suspended",expired:"Expired",none:"No subscription",admin:"Administrator",until:"Valid until",remaining:"Remaining",days:"d",hours:"h",minutes:"min",rate:"20% of the first successful payment",noRenew:"No rewards on renewals",invited:"Invited",paid:"Paid subscribers",earned:"Accrued",sent:"Paid out",due:"Pending payout",link:"Personal referral link",copy:"Copy",share:"Share",noLink:"Referral link not verified yet",copyOk:"Link copied",copyFail:"Could not copy the link",free:"3 days free",freeDesc:"Join the official Telegram channel. Once per account.",options:"Plans",FOUNDERS:"First month",MONTHLY:"Monthly",QUARTERLY:"Quarterly",ANNUAL:"Annual",duration:"days",plan:"Plan",blocked:"Payment and activation integration awaiting approval",expiredTrial:"Rejoin the channel to restore the remaining time.",demo:"Interface preview · synthetic data, not real amounts",paidAccess:"Payment does not enable trading",invites:"Invited users",firstOnly:"First payment only",confirmed:"Paid",unknown:"—",available:"Feature access is determined separately",firstUnavailable:"Discount applies only to first payment",firstUnknown:"Discount eligibility not verified",firstEligible:"For new subscribers",details:"Details",total:"Amount"}};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const int=v=>Number.isSafeInteger(v)&&v>=0;
const epoch=v=>int(v)&&v<=253402300799;
const plan=v=>Object.prototype.hasOwnProperty.call(PLANS,v);
const states=["active","trial","suspended","expired","none"];
const urlOK=(v,bot)=>typeof bot==="string"&&/^[A-Za-z0-9_]{5,32}$/.test(bot)&&typeof v==="string"&&new RegExp("^https://t\\.me/"+bot+"\\?start=ref_[0-9]{1,20}$","i").test(v);
function read(raw,now,bot){
  if(!raw||raw.schema!==1||!epoch(raw.as_of)||!epoch(now)||raw.as_of>now+5||now-raw.as_of>90) return null;
  let a=null,r=null,p=null,i=null;
  const x=raw.subscription;
  if(x&&states.includes(x.status)&&[true,false,null].includes(x.first_eligible)){
    if(x.status==="active"&&plan(x.plan)&&epoch(x.until)&&x.until>now) a={...x};
    else if(["trial","suspended"].includes(x.status)&&x.plan===null&&epoch(x.until)&&x.until>now&&x.until-raw.as_of<=259200) a={...x};
    else if(x.status==="expired"&&epoch(x.until)&&x.until<=now) a={...x,plan:plan(x.plan)?x.plan:null};
    else if(x.status==="none"&&x.plan===null&&x.until===null) a={...x};
  }
  const y=raw.referrals;
  if(y&&[y.invited,y.paid,y.earned_cents,y.sent_cents,y.due_cents].every(v=>v===null||int(v))&&(y.invited===null||y.paid===null||y.paid<=y.invited)&&([y.earned_cents,y.sent_cents,y.due_cents].includes(null)||y.earned_cents===y.sent_cents+y.due_cents)) r={invited:y.invited,paid:y.paid,earned_cents:y.earned_cents,sent_cents:y.sent_cents,due_cents:y.due_cents,link:urlOK(y.link,bot)?y.link:null,scope:y.scope==="local_ledger"?"local_ledger":null};
  // History may contain earlier prices: never recalculate or replace historical receipts.
  if(Array.isArray(raw.payments)&&raw.payments.length<=100&&raw.payments.every(q=>q&&epoch(q.paid_at)&&q.paid_at<=now&&int(q.amount_cents)&&q.amount_cents>0&&q.asset==="USDT"&&plan(q.plan)&&q.status==="paid")) p=raw.payments.slice().sort((a,b)=>b.paid_at-a.paid_at);
  // Only masked server-issued display labels, no invitee UID, username or account details.
  if(Array.isArray(raw.invites)&&raw.invites.length<=100&&raw.invites.every(q=>q&&typeof q.label==="string"&&/^#[A-Z0-9]{4,8}$/.test(q.label)&&[true,false].includes(q.first_paid))) i=raw.invites.slice();
  return {a,r,p,i};
}
function formatAmount(v,l){const n=BigInt(v);return (n/100n).toLocaleString(l==="en"?"en-US":"ru-RU")+(l==="en"?".":",")+String(n%100n).padStart(2,"0")+" USDT";}
function render(raw,options={}){
  const l=options.lang==="en"?"en":"ru", t=S[l], now=options.now??Math.floor(Date.now()/1000), demo=options.demo===true, admin=options.admin===true;
  const d=read(raw,now,options.bot)||{}, a=d.a,r=d.r,p=d.p,i=d.i;
  const section=options.section||"all", show=k=>section==="all"||section===k;
  const h=v=>esc(v), amount=v=>formatAmount(v,l);
  const date=v=>new Intl.DateTimeFormat(l==="en"?"en-GB":"ru-RU",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(v*1000))+" UTC";
  const item=(k,v)=>'<div class="ks-kv"><span>'+h(k)+'</span><b>'+h(v??t.unknown)+'</b></div>';
  const card=(k,b)=>'<section class="card ks-card"><h2>'+h(k)+'</h2>'+b+'</section>';
  const status=admin?t.admin:a?t[a.status]:t.notAvailable;
  const rem=a&&a.until>now?Math.floor((a.until-now)/60):null;
  const remText=rem===null?null:Math.floor(rem/1440)+" "+t.days+" "+Math.floor(rem%1440/60)+" "+t.hours+" "+rem%60+" "+t.minutes;
  const state='<div class="ks-status'+(admin||a?.status==="active"||a?.status==="trial"?" ks-good":"")+'">'+h(status)+'</div>';
  const subscription=card(t.status,state+(admin?"":item(t.plan,a?.plan?t[a.plan]:a?.status==="trial"||a?.status==="suspended"?t.free:null)+item(t.until,a?.until!==null&&a?.until!==undefined?date(a.until):null)+item(t.remaining,remText))+(a?.status==="suspended"?'<p class="muted">'+h(t.expiredTrial)+'</p>':"")+'<p class="muted">'+h(t.paidAccess)+'</p>');
  const offers=admin?"":card(t.options,'<div class="ks-free"><strong>'+h(t.free)+'</strong><span>0 USDT</span><p>'+h(t.freeDesc)+'</p></div><div class="ks-plans">'+Object.entries(PLANS).map(([k,v])=>'<div class="ks-plan"><span>'+h(t[k])+'</span><strong>'+v[0]+' <small>USDT</small></strong><span>'+v[1]+' '+h(t.duration)+'</span>'+(k==="FOUNDERS"?'<small>'+h(a?.first_eligible===true?t.firstEligible:a?.first_eligible===false?t.firstUnavailable:t.firstUnknown)+'</small>':"")+'</div>').join("")+'</div><p class="muted">'+h(t.blocked)+'</p>');
  const ref=card(t.referrals,'<div class="ks-rate">20%</div><p>'+h(t.rate)+'</p><p class="muted">'+h(t.noRenew)+'</p>'+item(t.invited,r?.invited)+item(r?.scope==="local_ledger"?(l==="en"?"Confirmed in local ledger":"Подтверждено журналом"):t.paid,r?.paid)+item(r?.scope==="local_ledger"?(l==="en"?"Accrued in local ledger":"Начислено по журналу"):t.earned,int(r?.earned_cents)?amount(r.earned_cents):null)+item(t.sent,int(r?.sent_cents)?amount(r.sent_cents):null)+item(t.due,int(r?.due_cents)?amount(r.due_cents):null))+card(t.link,r?.link&&!demo?'<div class="ks-link">'+h(r.link)+'</div><button type="button" class="ghost" data-ks-copy="'+h(r.link)+'">'+h(t.copy)+'</button><output class="ks-copy-status" aria-live="polite"></output>':'<p class="muted">'+h(t.noLink)+'</p>')+card(t.invites,i===null||i===undefined?'<p class="muted">'+h(t.noData)+'</p>':i.length?i.map(q=>item(q.label,q.first_paid?t.confirmed:t.unknown)).join(""):'<p class="muted">'+h(t.noInvites)+'</p>');
  const hist=card(t.history,p===null||p===undefined?'<p class="muted">'+h(t.noData)+'</p>':p.length?p.map(q=>'<div class="ks-payment"><div><b>'+h(t[q.plan])+'</b><small>'+h(date(q.paid_at))+'</small></div><div><b>'+h(amount(q.amount_cents))+'</b><small class="ks-good">'+h(t.confirmed)+'</small></div></div>').join(""):'<p class="muted">'+h(t.noPayments)+'</p>');
  return '<div class="ks-subscriber" lang="'+l+'">'+(demo?'<div class="ks-preview">'+h(t.demo)+'</div>':"")+'<div class="ks-grid">'+(show("subscription")?subscription+offers:"")+(show("referrals")?ref:"")+(show("history")?hist:"")+'</div></div>';
}
async function copyAction(e){
  const b=e.target.closest?.("[data-ks-copy]");
  if(!b) return;
  const container=b.closest(".ks-subscriber"), out=b.parentElement.querySelector(".ks-copy-status");
  if(!container||!out||container.querySelector(".ks-preview")) return;
  const t=S[container.lang==="en"?"en":"ru"];
  try{await navigator.clipboard.writeText(b.dataset.ksCopy);out.textContent=t.copyOk;}catch{out.textContent=t.copyFail;}
}
if(typeof document!=="undefined")document.addEventListener("click",copyAction);
const api=Object.freeze({render,read,PLANS,formatAmount});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KeelSubscriber=api;
})(typeof globalThis!=="undefined"?globalThis:this);
