/* KeelSteady read-only admin panel. Rendering is not authorization. */
(function(root){
"use strict";
const EX=["Bybit","BingX","WEEX","Bitunix","BloFin","XT.COM","OKX"];
const WA=["Phantom","Solflare","Backpack","Jupiter Wallet","OKX Web3 Wallet","Trust Wallet"];
const AG=["SCOUT","ANALYST","DEBATE","WALLET AI","RISK","EXECUTOR","MONITOR","ARBITRAGE AI","LIQUIDITY AI","QUANT AI"];
const STATES=["paid","trial","suspended","expired","none"];
const STATUS=["healthy","degraded","offline","halted","disabled","planned","unknown"];
const T={
ru:{title:"Панель администратора",overview:"Обзор",subscribers:"Подписчики",finance:"Финансы",integrations:"Биржи и кошельки",agents:"AI-агенты",system:"Система",denied:"Доступ администратора не подтверждён",unknown:"Не подтверждено",empty:"Нет подтверждённых записей",noMatch:"Нет записей по фильтру",sample:"Предпросмотр · только тестовые данные",readonly:"Только чтение",asof:"Данные на",total:"Всего аккаунтов",paid:"Платные",trial:"Пробные",suspended:"Trial приостановлен",expired:"Истёкшие",none:"Без подписки",account:"Аккаунт",status:"Статус",plan:"Тариф",until:"Действует до",period:"Период",gross:"Подтверждённые оплаты",refund:"Подтверждённые возвраты",invoices:"Оплаченные счета",referral:"Реферальные начисления",earned:"Начислено",sent:"Выплачено",pending:"К выплате",scope:"По всем подтверждённым начислениям",exchange:"Биржи",wallet:"Кошельки",bindings:"Подтверждённые привязки",healthy:"Работает",degraded:"Ограничено",offline:"Недоступно",halted:"Остановлено",disabled:"Выключено",planned:"Запланировано",production:"Production",closed:"Закрыт",open:"Открыт",mode:"Режим",HALTED:"HALTED",TESTNET:"TESTNET",LIVE:"LIVE",orders:"Отправка ордеров",on:"Включена",off:"Выключена",executor:"EXECUTOR",first:"Первый месяц",monthly:"Месяц",quarterly:"Квартал",annual:"Год",sampleCount:"Показаны записи",noActions:"Изменение подписок, выплаты и торговые операции недоступны в этой версии",core:"KEEL CORE",knownTime:"Последнее подтверждение",all:"Все",unknownLabel:"—"},
en:{title:"Administration",overview:"Overview",subscribers:"Subscribers",finance:"Finance",integrations:"Exchanges & wallets",agents:"AI agents",system:"System",denied:"Administrator access not verified",unknown:"Not verified",empty:"No verified records",noMatch:"No matching records",sample:"Preview · synthetic data only",readonly:"Read only",asof:"Data as of",total:"Total accounts",paid:"Paid",trial:"Trial",suspended:"Trial suspended",expired:"Expired",none:"No subscription",account:"Account",status:"Status",plan:"Plan",until:"Valid until",period:"Period",gross:"Confirmed payments",refund:"Confirmed refunds",invoices:"Paid invoices",referral:"Referral rewards",earned:"Accrued",sent:"Paid out",pending:"Pending payout",scope:"All verified accruals",exchange:"Exchanges",wallet:"Wallets",bindings:"Verified bindings",healthy:"Healthy",degraded:"Degraded",offline:"Offline",halted:"Halted",disabled:"Disabled",planned:"Planned",production:"Production",closed:"Closed",open:"Open",mode:"Mode",HALTED:"HALTED",TESTNET:"TESTNET",LIVE:"LIVE",orders:"Order submission",on:"Enabled",off:"Disabled",executor:"EXECUTOR",first:"First month",monthly:"Monthly",quarterly:"Quarterly",annual:"Annual",sampleCount:"Records shown",noActions:"Subscription changes, payouts and trading operations are unavailable in this version",core:"KEEL CORE",knownTime:"Last verified",all:"All",unknownLabel:"—"}
};
const BILLING_LABELS={
ru:{title:"Сверка платежей",scope:"Только локальный журнал · не полный отчёт Crypto Pay",total:"Получено записей",applied:"Применены",pending:"Ожидают обработки",review:"Требуют сверки",conflicts:"Счета с конфликтами",gross:"Учтённые оплаты",accrued:"Реферальные начисления"},
en:{title:"Payment reconciliation",scope:"Local ledger only · not a full Crypto Pay report",total:"Received records",applied:"Applied",pending:"Pending processing",review:"Require reconciliation",conflicts:"Invoices with conflicts",gross:"Accounted payments",accrued:"Referral accruals"}
};
const DIAG={
ru:{title:"Диагностика агентов",heartbeat:"Возраст подтверждения",progress:"Без прогресса",seconds:"с",NO_EVIDENCE:"Нет подтверждения",NOT_PROVISIONED:"Запланирован",HEARTBEAT_STALE:"Подтверждение устарело",UNEXPECTED_ACTIVITY:"Неожиданная активность",CONFIRMED_HALTED:"Остановка подтверждена",CONFIRMED_DISABLED:"Отключение подтверждено",UNEXPECTED_STOP:"Неожиданная остановка",DEPENDENCY:"Ошибка зависимости",TIMEOUT:"Таймаут",DATA_INVALID:"Некорректные данные",INTERNAL:"Внутренняя ошибка",PROGRESS_STALLED:"Нет прогресса задачи",WORKING:"Выполняет задачу",IDLE:"Ожидает задачу"},
en:{title:"Agent diagnostics",heartbeat:"Heartbeat age",progress:"Time without progress",seconds:"s",NO_EVIDENCE:"No evidence",NOT_PROVISIONED:"Planned",HEARTBEAT_STALE:"Stale heartbeat",UNEXPECTED_ACTIVITY:"Unexpected activity",CONFIRMED_HALTED:"Stop verified",CONFIRMED_DISABLED:"Disabled state verified",UNEXPECTED_STOP:"Unexpected stop",DEPENDENCY:"Dependency error",TIMEOUT:"Timeout",DATA_INVALID:"Invalid data",INTERNAL:"Internal error",PROGRESS_STALLED:"Task progress stalled",WORKING:"Working",IDLE:"Idle"}
};
const INCIDENT={
ru:{title:"Журнал инцидентов",observed:"Последняя проверка",active:"Открытые инциденты",stale:"Текущее состояние не подтверждено",empty:"Нет открытых инцидентов",history:"Последние события",OPEN:"Обнаружен сбой",ESCALATE:"Повышена критичность",RECOVER:"Восстановление подтверждено",WARNING:"Предупреждение",CRITICAL:"Критично",PENDING:"В очереди",CLAIMED:"В обработке",CONFIRMED:"Доставка подтверждена",REVIEW:"Требует сверки доставки"},
en:{title:"Incident journal",observed:"Last observation",active:"Open incidents",stale:"Current status not verified",empty:"No open incidents",history:"Recent events",OPEN:"Incident detected",ESCALATE:"Severity increased",RECOVER:"Recovery verified",WARNING:"Warning",CRITICAL:"Critical",PENDING:"Queued",CLAIMED:"Processing",CONFIRMED:"Delivery confirmed",REVIEW:"Delivery review"}
};
const QUALITY={
ru:{title:"Качество решений",scope:"Область",exchange:"Биржи",wallet:"Кошельки Solana",note:"Офлайн-кандидат: совпадение с независимой проверкой, не доходность. Горизонт прогноза 5 мин, нейтральная зона ±0,1%, минимум 30 оценённых случаев.",direction:"Совпадение прогнозов",audit:"Соответствие проверке",insufficient:"Недостаточно данных",evaluated:"Оценено",correct:"Совпало",abstained:"Воздержание",missing:"Пропущено",pending:"Ожидает",unresolved:"Нет исхода",not_due:"Срок не наступил",evidence:"Доказательства",false_allow:"Ошибочно разрешено",false_reject:"Ошибочно отклонено"},
en:{title:"Decision quality",scope:"Scope",exchange:"Exchanges",wallet:"Solana wallets",note:"Offline candidate: agreement with independent evidence, not returns. Forecast horizon 5 min, neutral band ±0.1%, at least 30 evaluated cases.",direction:"Forecast agreement",audit:"Audit agreement",insufficient:"Insufficient evidence",evaluated:"Evaluated",correct:"Agreed",abstained:"Abstained",missing:"Missing",pending:"Pending",unresolved:"No outcome",not_due:"Not due",evidence:"Evidence",false_allow:"False allow",false_reject:"False reject"}
};
const IMPROVE={
ru:{title:"Сравнение кандидата",note:"Офлайн-проверка на отдельной выборке. Результат не разрешает внедрение или торговлю.",INSUFFICIENT_EVIDENCE:"Недостаточно данных",EVIDENCE_CONFLICT:"Противоречивые исходы",SAFETY_BLOCKED:"Блокировка безопасности",REGRESSION:"Ухудшение",NO_CLEAR_IMPROVEMENT:"Преимущество не подтверждено",REVIEW_CANDIDATE:"Кандидат на ручную проверку",paired:"Парных наблюдений",base:"Совпадения текущей версии",candidate:"Совпадения кандидата",wins:"Исправленные ошибки",losses:"Новые ошибки",unsafe:"Ошибочные разрешения кандидата",newUnsafe:"Новые ошибочные разрешения"},
en:{title:"Candidate comparison",note:"Offline check on a separate holdout. Result does not authorize deployment or trading.",INSUFFICIENT_EVIDENCE:"Insufficient evidence",EVIDENCE_CONFLICT:"Conflicting outcomes",SAFETY_BLOCKED:"Safety blocked",REGRESSION:"Regression",NO_CLEAR_IMPROVEMENT:"No clear improvement",REVIEW_CANDIDATE:"Candidate for manual review",paired:"Paired observations",base:"Baseline agreement",candidate:"Candidate agreement",wins:"Corrected errors",losses:"New errors",unsafe:"Candidate false allows",newUnsafe:"New false allows"}
};
const LAB={
ru:{title:"AI Strategy Lab",note:"Синтетическая симуляция. Не реальная торговля или прогноз доходности. Просадка измерена по закрытым интервалам.",INCOMPLETE:"Недостаточно данных",RISK_BLOCKED:"Блокировка риска",INSUFFICIENT_ACTIVITY:"Недостаточно наблюдений или сделок",REVIEW_CANDIDATE:"Кандидат на ручную проверку",NO_IMPROVEMENT:"Улучшение не подтверждено",NO_CLEAR_IMPROVEMENT:"Нет явного улучшения",BASE:"Текущая версия",CANDIDATE:"Кандидат",net:"Итог после затрат",gross:"До затрат",fees:"Комиссии",spread:"Спред",slippage:"Проскальзывание",funding:"Funding (модель)",drawdown:"Просадка закрытых интервалов",trades:"Симулированные сделки",flats:"Без входа",skipped:"Заблокировано",coverage:"Данные"},
en:{title:"AI Strategy Lab",note:"Synthetic replay. Not real trades or a return forecast. Drawdown measured at closed intervals.",INCOMPLETE:"Insufficient evidence",RISK_BLOCKED:"Risk blocked",INSUFFICIENT_ACTIVITY:"Insufficient observations or trades",REVIEW_CANDIDATE:"Candidate for manual review",NO_IMPROVEMENT:"Improvement not confirmed",NO_CLEAR_IMPROVEMENT:"No clear improvement",BASE:"Baseline",CANDIDATE:"Candidate",net:"Net after costs",gross:"Before costs",fees:"Fees",spread:"Spread",slippage:"Slippage",funding:"Funding (model)",drawdown:"Closed-interval drawdown",trades:"Simulated trades",flats:"No entry",skipped:"Blocked",coverage:"Evidence"}
};
const REGIME_UI={
ru:{title:"Режим рынка",note:"Синтетическая оценка одного инструмента по закрытым минутным свечам. Не сигнал к сделке.",TREND_UP:"Восходящий тренд",TREND_DOWN:"Нисходящий тренд",RANGE:"Боковое движение",VOLATILE:"Высокая волатильность",UNKNOWN:"Неопределённость",HIGH_RANGE:"Высокий диапазон свечей",CONFLICTING_HORIZONS:"Горизонты противоречат",ALIGNED_TREND:"Согласованное направление",LOW_DIRECTIONAL_EFFICIENCY:"Низкая направленность",NO_CLEAR_REGIME:"Нет ясного режима",UNVERIFIED:"Источник не подтверждён",INVALID_SCOPE:"Недопустимый источник",INVALID_CHRONOLOGY:"Неверная хронология",INSUFFICIENT_WINDOW:"Недостаточно свечей",INVALID_CANDLE:"Некорректная свеча",NONCONTIGUOUS:"Непрерывность нарушена",STALE:"Свечи устарели",METRIC_OUT_OF_RANGE:"Метрики вне допустимого диапазона",long_bps:"Изменение за 20 минут",short_bps:"Изменение за 5 минут",efficiency_bps:"Направленность пути",atr_bps:"Средний истинный диапазон",max_range_bps:"Максимальный истинный диапазон"},
en:{title:"Market regime",note:"Synthetic single-instrument assessment of closed minute candles. Not a trade signal.",TREND_UP:"Uptrend",TREND_DOWN:"Downtrend",RANGE:"Range",VOLATILE:"High volatility",UNKNOWN:"Uncertain",HIGH_RANGE:"High candle range",CONFLICTING_HORIZONS:"Conflicting horizons",ALIGNED_TREND:"Aligned direction",LOW_DIRECTIONAL_EFFICIENCY:"Low directional efficiency",NO_CLEAR_REGIME:"No clear regime",UNVERIFIED:"Unverified source",INVALID_SCOPE:"Invalid source",INVALID_CHRONOLOGY:"Invalid chronology",INSUFFICIENT_WINDOW:"Insufficient candles",INVALID_CANDLE:"Invalid candle",NONCONTIGUOUS:"Discontinuous candles",STALE:"Stale candles",METRIC_OUT_OF_RANGE:"Metric out of range",long_bps:"20-minute change",short_bps:"5-minute change",efficiency_bps:"Path efficiency",atr_bps:"Mean true range",max_range_bps:"Maximum true range"}
};
const SELECTOR_UI={
ru:{title:"Выбор стратегии",note:"Синтетический предварительный отбор. RISK ещё не проверял кандидата. Сделки запрещены.",RISK_REVIEW_ONLY:"Только на проверку RISK",ABSTAIN:"Воздержание",TREND_FOLLOWING:"Следование тренду",MEAN_REVERSION:"Возврат к среднему",considered:"Сопоставлено версий",eligible:"Прошли сравнение",SCOPE_MISMATCH:"Несовпадение области",UNKNOWN_REGIME:"Режим не подтверждён",VOLATILITY_UNQUALIFIED:"Волатильность не квалифицирована",UNVERIFIED_EVIDENCE:"Данные не подтверждены",INVALID_EVIDENCE:"Некорректные данные",INSUFFICIENT_SAMPLE:"Малая выборка",OVERLAPPING_EVIDENCE:"Пересечение периодов",STALE_EVIDENCE:"Данные устарели",REGIME_MISMATCH:"Исторический режим не совпал",CONFLICTING_HISTORY:"Противоречивая история",NO_MATCHING_FAMILY:"Нет подходящего семейства",INCOMPLETE_EVIDENCE:"Неполные результаты",BASELINE_RISK_BLOCKED:"Базовая версия заблокирована по риску",NO_ELIGIBLE_CANDIDATE:"Нет прошедших кандидатов",AMBIGUOUS_CANDIDATES:"Нет однозначного кандидата",QUALIFIED_FOR_RISK_REVIEW:"Кандидат прошёл офлайн-сравнение",EXPIRED:"Срок оценки истёк"},
en:{title:"Strategy selector",note:"Synthetic preliminary screening. RISK has not reviewed the candidate. Orders prohibited.",RISK_REVIEW_ONLY:"For RISK review only",ABSTAIN:"Abstain",TREND_FOLLOWING:"Trend following",MEAN_REVERSION:"Mean reversion",considered:"Versions considered",eligible:"Passed comparison",SCOPE_MISMATCH:"Scope mismatch",UNKNOWN_REGIME:"Unconfirmed regime",VOLATILITY_UNQUALIFIED:"Volatility not qualified",UNVERIFIED_EVIDENCE:"Unverified evidence",INVALID_EVIDENCE:"Invalid evidence",INSUFFICIENT_SAMPLE:"Small sample",OVERLAPPING_EVIDENCE:"Overlapping periods",STALE_EVIDENCE:"Stale evidence",REGIME_MISMATCH:"Historical regime mismatch",CONFLICTING_HISTORY:"Conflicting history",NO_MATCHING_FAMILY:"No matching family",INCOMPLETE_EVIDENCE:"Incomplete results",BASELINE_RISK_BLOCKED:"Baseline risk blocked",NO_ELIGIBLE_CANDIDATE:"No eligible candidates",AMBIGUOUS_CANDIDATES:"No unique candidate",QUALIFIED_FOR_RISK_REVIEW:"Candidate passed offline comparison",EXPIRED:"Assessment expired"}
};
const RISK_UI={
ru:{title:"AI Risk Intelligence",note:"Синтетическая проверка нового входа. Не разрешает исполнение.",mandatory:"Обязательные предохранители активны",optionalOn:"Дополнительные лимиты активны",optionalOff:"Дополнительные лимиты отключены",RISK_REVIEW_PASS:"Офлайн-проверка пройдена",BLOCKED:"Заблокировано",SYNTHETIC_CHECKS_PASSED:"Контрольные проверки пройдены",INVALID_SCOPE:"Недопустимый контур",ACCOUNT_UNVERIFIED:"Счёт не подтверждён",SIGNAL_INVALID:"Некорректный сигнал",DUPLICATE_REQUEST:"Повторный запрос",EXISTING_EXPOSURE:"Уже есть позиция или заявка",EXPOSURE_CAPACITY:"Лимит ёмкости",RULES_UNVERIFIED:"Правила инструмента не подтверждены",VENUE_LEVERAGE:"Плечо вне правил",ORDER_INCREMENT:"Неверный шаг цены или количества",STOP_DIRECTION:"Неверное направление стопа",ORDER_NOTIONAL:"Недопустимый номинал",SELECTOR_BLOCKED:"Кандидат не прошёл отбор",REGIME_DIRECTION:"Направление противоречит режиму",PRICE_DEVIATION:"Цена вне контрольного диапазона",INSUFFICIENT_MARGIN:"Недостаточно модельной маржи",MODELED_LOSS_CAPITAL:"Модельный убыток превышает капитал",OPTIONAL_LEVERAGE:"Дополнительный предел плеча",OPTIONAL_GROSS:"Дополнительный предел нагрузки",OPTIONAL_MODELED_LOSS:"Дополнительный предел модельного убытка",OPTIONAL_EXPOSURES:"Дополнительный предел позиций и заявок",EXPIRED:"Срок проверки истёк"},
en:{title:"AI Risk Intelligence",note:"Synthetic new-entry review. Does not authorize execution.",mandatory:"Mandatory safeguards active",optionalOn:"Optional limits active",optionalOff:"Optional limits disabled",RISK_REVIEW_PASS:"Offline checks passed",BLOCKED:"Blocked",SYNTHETIC_CHECKS_PASSED:"Control checks passed",INVALID_SCOPE:"Invalid scope",ACCOUNT_UNVERIFIED:"Account unverified",SIGNAL_INVALID:"Invalid signal",DUPLICATE_REQUEST:"Duplicate request",EXISTING_EXPOSURE:"Existing position or order",EXPOSURE_CAPACITY:"Exposure capacity",RULES_UNVERIFIED:"Instrument rules unverified",VENUE_LEVERAGE:"Leverage outside rules",ORDER_INCREMENT:"Invalid price or size increment",STOP_DIRECTION:"Invalid stop direction",ORDER_NOTIONAL:"Invalid notional",SELECTOR_BLOCKED:"Candidate selection blocked",REGIME_DIRECTION:"Direction conflicts with regime",PRICE_DEVIATION:"Price outside control range",INSUFFICIENT_MARGIN:"Insufficient modeled margin",MODELED_LOSS_CAPITAL:"Modeled loss exceeds equity",OPTIONAL_LEVERAGE:"Optional leverage limit",OPTIONAL_GROSS:"Optional gross exposure limit",OPTIONAL_MODELED_LOSS:"Optional modeled loss limit",OPTIONAL_EXPOSURES:"Optional position and order limit",EXPIRED:"Review expired"}
};
const QROLE=Object.freeze({"KEEL CORE":"DECISION_TRACE",SCOUT:"DIRECTION",ANALYST:"DIRECTION",DEBATE:"DIRECTION","WALLET AI":"WALLET_PROVENANCE",RISK:"RISK_POLICY",EXECUTOR:"PLAN_PREFLIGHT",MONITOR:"INCIDENT_DETECTION","ARBITRAGE AI":"COST_COVERAGE","LIQUIDITY AI":"BOOK_INTEGRITY","QUANT AI":"DIRECTION"});
const QC=["not_due","missing","abstained","pending","unresolved","evaluated"];
const planNames={FOUNDERS:"first",MONTHLY:"monthly",QUARTERLY:"quarterly",ANNUAL:"annual"};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const int=v=>Number.isSafeInteger(v)&&v>=0;
const ts=v=>int(v)&&v<=8640000000000;
const plan=v=>Object.prototype.hasOwnProperty.call(planNames,v);
const flag=v=>typeof v==="boolean";
const safeSum=a=>a.every(int)&&Number.isSafeInteger(a.reduce((x,y)=>x+y,0));
const unique=(a,k)=>new Set(a.map(x=>x[k])).size===a.length;
const validStatus=x=>STATUS.includes(x);
function read(raw,now,authorized){
 if(authorized!==true||!raw||raw.schema!==1||!ts(now)||!ts(raw.as_of)||raw.as_of>now||now-raw.as_of>90)return null;
 const x=raw.subscribers,y=raw.finance,z=raw.referrals,s=raw.system,b=raw.billing_control;
 let counts=null,rows=null,finance=null,referrals=null,system=null,billing=null;
 if(b&&b.scope==="local_ledger"&&b.asset==="USDT"&&[b.inbox_total,b.applied,b.pending,b.review,b.conflict_invoices,b.applied_cents,b.accrued_cents].every(int)&&
 safeSum([b.applied,b.pending,b.review])&&b.applied+b.pending+b.review===b.inbox_total&&b.conflict_invoices<=b.inbox_total&&b.accrued_cents<=b.applied_cents&&
 (b.applied>0?b.applied_cents>0:b.applied_cents===0))
 billing={total:b.inbox_total,applied:b.applied,pending:b.pending,review:b.review,conflicts:b.conflict_invoices,gross:b.applied_cents,accrued:b.accrued_cents};
 if(x&&int(x.total)&&safeSum(STATES.map(k=>x[k]))&&STATES.reduce((a,k)=>a+x[k],0)===x.total)counts=Object.fromEntries(["total",...STATES].map(k=>[k,x[k]]));
 if(counts&&Array.isArray(x.rows)&&x.rows.length<=100&&int(x.row_count)&&x.row_count===x.rows.length&&x.row_count<=counts.total&&x.rows.every(q=>q&&typeof q.id==="string"&&/^#[A-Z0-9]{6,12}$/.test(q.id)&&STATES.includes(q.status)&&(
  q.status==="paid"?plan(q.plan)&&ts(q.until)&&q.until>now:
  q.status==="trial"||q.status==="suspended"?q.plan===null&&ts(q.until)&&q.until>now:
  q.status==="expired"?(q.plan===null||plan(q.plan))&&ts(q.until)&&q.until<=now:q.plan===null&&q.until===null
 ))&&unique(x.rows,"id")&&STATES.every(k=>x.rows.filter(q=>q.status===k).length<=counts[k]))rows=x.rows.map(q=>({id:q.id,status:q.status,plan:q.plan,until:q.until}));
 if(y&&y.asset==="USDT"&&ts(y.from)&&ts(y.to)&&y.from<y.to&&y.to<=raw.as_of&&[y.gross_cents,y.refund_cents,y.invoice_count].every(int))finance={from:y.from,to:y.to,gross:y.gross_cents,refund:y.refund_cents,count:y.invoice_count};
 if(z&&z.asset==="USDT"&&[z.earned_cents,z.paid_cents,z.pending_cents].every(int)&&safeSum([z.paid_cents,z.pending_cents])&&z.earned_cents===z.paid_cents+z.pending_cents)referrals={earned:z.earned_cents,sent:z.paid_cents,pending:z.pending_cents};
 if(s&&["HALTED","TESTNET","LIVE"].includes(s.mode)&&flag(s.production_open)&&flag(s.orders_enabled)&&flag(s.executor_enabled)){
  // Treat inconsistent reports as unknown rather than presenting a safe state.
  if(!(s.mode==="HALTED"&&(s.orders_enabled||s.executor_enabled))&&!(s.mode==="LIVE"&&!s.production_open)&&!(!s.production_open&&s.orders_enabled))system={mode:s.mode,production_open:s.production_open,orders_enabled:s.orders_enabled,executor_enabled:s.executor_enabled};
 }
 function list(items,allow,kind){
  if(!Array.isArray(items)||items.length>allow.length||!items.every(q=>q&&allow.includes(q.name)&&validStatus(q.status))||!unique(items,"name"))return null;
  if(kind==="bindings"&&!items.every(q=>q.count===null||int(q.count)))return null;
  if(kind==="agents"&&!items.every(q=>q.at===null||ts(q.at)&&q.at<=raw.as_of&&raw.as_of-q.at<90))return null;
  return items.map(q=>kind==="bindings"?{name:q.name,status:q.status,count:q.count}:
   {name:q.name,status:(q.at===null&&["healthy","halted","disabled","degraded"].includes(q.status)||q.at!==null&&now-q.at>=90)?"unknown":q.status,at:q.at!==null&&now-q.at>=90?null:q.at});
 }
 const agents=list(raw.agents,AG,"agents"),core=list(raw.core,["KEEL CORE"],"agents");
 let diagnostics=null;
 const g=raw.agent_diagnostics, names=["KEEL CORE",...AG];
 function diagValid(q){
  if(!q||!names.includes(q.name)||!["RUN","HALT","DISABLE","PLANNED"].includes(q.intent)||!validStatus(q.status)||
     !Object.prototype.hasOwnProperty.call(DIAG.en,q.reason)||!["NO_EVIDENCE","NOT_PROVISIONED","HEARTBEAT_STALE","UNEXPECTED_ACTIVITY","CONFIRMED_HALTED","CONFIRMED_DISABLED","UNEXPECTED_STOP","DEPENDENCY","TIMEOUT","DATA_INVALID","INTERNAL","PROGRESS_STALLED","WORKING","IDLE"].includes(q.reason)||
     !(q.heartbeat_age_s===null||int(q.heartbeat_age_s)&&q.heartbeat_age_s<=raw.as_of)||
     !(q.progress_age_s===null||int(q.progress_age_s)&&q.progress_age_s<=raw.as_of)||
     q.name==="EXECUTOR"&&q.intent!=="DISABLE")return false;
  const age=q.heartbeat_age_s,fresh=age!==null&&age<90;
  if(q.at!==(fresh?raw.as_of-age:null)||q.progress_age_s!==null&&(age===null||q.progress_age_s<age))return false;
  const reason=q.reason,i=q.intent,status=q.status,p=q.progress_age_s;
  if(!fresh){
   if(age===null)return p===null&&(i==="PLANNED"?reason==="NOT_PROVISIONED"&&status==="planned":reason==="NO_EVIDENCE"&&status==="unknown");
   return reason==="HEARTBEAT_STALE"&&status===(i==="RUN"?"offline":"unknown");
  }
  if(i!=="RUN"){
   if(reason==="UNEXPECTED_ACTIVITY")return status==="degraded";
   return p===null&&(i==="HALT"?reason==="CONFIRMED_HALTED"&&status==="halted":i==="DISABLE"?reason==="CONFIRMED_DISABLED"&&status==="disabled":reason==="NOT_PROVISIONED"&&status==="planned");
  }
  if(reason==="WORKING"||reason==="PROGRESS_STALLED")return p!==null&&(p>120?reason==="PROGRESS_STALLED"&&status==="degraded":reason==="WORKING"&&status==="healthy");
  if(p!==null)return false;
  if(reason==="IDLE")return status==="healthy";
  if(reason==="UNEXPECTED_STOP")return status==="offline";
  return ["DEPENDENCY","TIMEOUT","DATA_INVALID","INTERNAL"].includes(reason)&&status==="degraded";
 }
 if(agents&&core&&g&&g.scope==="local_monitor"&&Array.isArray(g.rows)&&g.rows.length===names.length&&g.rows.every(diagValid)&&unique(g.rows,"name")&&
 g.rows.every(q=>[...raw.agents,...raw.core].some(r=>r.name===q.name&&r.status===q.status&&r.at===q.at))){
  const delta=Math.max(0,now-raw.as_of);
  diagnostics=names.map(name=>{
   const q=g.rows.find(r=>r.name===name),age=q.heartbeat_age_s===null?null:q.heartbeat_age_s+delta;
   const progress=q.progress_age_s===null?null:q.progress_age_s+delta;
   let {status,reason}=q;
   if(age!==null&&age>=90){status=q.intent==="RUN"?"offline":"unknown";reason="HEARTBEAT_STALE";}
   else if(reason==="WORKING"&&progress>120){status="degraded";reason="PROGRESS_STALLED";}
   return {name,status,reason,heartbeat_age_s:age,progress_age_s:progress};
  });
 }
 const il=raw.incident_log,validReason=r=>["NO_EVIDENCE","NOT_PROVISIONED","HEARTBEAT_STALE","UNEXPECTED_ACTIVITY","CONFIRMED_HALTED","CONFIRMED_DISABLED","UNEXPECTED_STOP","DEPENDENCY","TIMEOUT","DATA_INVALID","INTERNAL","PROGRESS_STALLED","WORKING","IDLE"].includes(r);
 const deliveries=["PENDING","CLAIMED","CONFIRMED","REVIEW"],severity=s=>["WARNING","CRITICAL"].includes(s);
 const positive=v=>int(v)&&v>0;
 let incidents=null;
 const observationStatus=(at,asOf)=>asOf===at?"CURRENT":asOf-at>=90?"STALE":"HISTORICAL";
 if(il&&il.scope==="local_monitor"&&il.origin==="synthetic"&&il.source==="agent_monitor"&&
 il.actual_delivery_confirmed===false&&il.delivery_mode==="SYNTHETIC_ONLY"&&
 ts(il.observed_at)&&il.observed_at<=raw.as_of&&il.active_as_of===il.observed_at&&
 il.observation_status===observationStatus(il.observed_at,raw.as_of)&&
 Array.isArray(il.active)&&il.active.length<=names.length&&il.active.every(q=>q&&positive(q.id)&&names.includes(q.name)&&ts(q.opened)&&q.opened<=il.observed_at&&validReason(q.reason)&&severity(q.severity))&&unique(il.active,"id")&&unique(il.active,"name")&&
 Array.isArray(il.events)&&il.events.length<=50&&il.events.every(q=>q&&positive(q.id)&&positive(q.incident)&&names.includes(q.name)&&["OPEN","ESCALATE","RECOVER"].includes(q.kind)&&ts(q.at)&&q.at<=il.observed_at&&validReason(q.reason)&&severity(q.severity)&&deliveries.includes(q.delivery))&&unique(il.events,"id")&&unique(il.events,"event_key")&&
 il.events.every(q=>q.origin==="synthetic"&&q.actual_delivery_confirmed===false&&typeof q.event_key==="string"&&/^[a-f0-9]{64}$/.test(q.event_key))&&
 il.delivery&&safeSum(deliveries.map(k=>il.delivery[k]))&&deliveries.every(k=>il.events.filter(e=>e.delivery===k).length<=il.delivery[k])){
  incidents={observed:il.observed_at,fresh:now===il.observed_at,active:il.active.map(q=>({id:q.id,name:q.name,opened:q.opened,reason:q.reason,severity:q.severity})),events:il.events.map(q=>({id:q.id,incident:q.incident,name:q.name,kind:q.kind,at:q.at,reason:q.reason,severity:q.severity,delivery:q.delivery})),delivery:Object.fromEntries(deliveries.map(k=>[k,il.delivery[k]]))};
 }
 const atMs=raw.as_of*1000,nowMs=now*1000;
 const millis=v=>int(v)&&v<=atMs;
 const w=raw.worker_heartbeat;
 let worker=null;
 if(w){
  const at=w.heartbeat_at_ms;
  const status=at===null?"UNKNOWN":millis(at)?atMs-at<90000?"FRESH":"STALE":null;
  if(status&&w.status===status)worker={at,status:at===null?"UNKNOWN":nowMs-at<90000?"FRESH":"STALE"};
 }
 const runtime=raw.core_confirmation,coreRow=diagnostics?g.rows.find(q=>q.name==="KEEL CORE"):null;
 let coreConfirmation=null;
 if(diagnostics&&coreRow&&runtime&&runtime.execution_mode==="HALTED"&&runtime.intent===coreRow.intent&&
    runtime.observed_at_ms===(coreRow.at===null?null:coreRow.at*1000)&&
    runtime.process_status===(coreRow.at===null?"unknown":coreRow.status)&&
    runtime.halted_confirmed===(coreRow.status==="halted")){
  const current=diagnostics.find(q=>q.name==="KEEL CORE");
  coreConfirmation={mode:runtime.execution_mode,intent:runtime.intent,
    confirmed:runtime.halted_confirmed&&current.status==="halted"};
 }
 const p=raw.p1_analysis;
 const hash=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
 let archive=null;
 if(p&&p.source==="FROZEN_P1_ARCHIVE"&&p.acceptance==="LAB_GO"&&p.evidence_status==="ARCHIVED"&&
    p.independent_status==="INSUFFICIENT_DATA"&&p.trade_authorized===false&&p.runtime_freshness==="UNKNOWN"&&p.data_freshness==="UNKNOWN"&&
    hash(p.report_sha256)&&hash(p.acceptance_sha256)&&hash(p.source_report_sha256)&&millis(p.as_of_ms)&&millis(p.quality_as_of_ms)&&p.quality_as_of_ms<=p.as_of_ms){
  archive={acceptance:p.acceptance,independent:p.independent_status,asOf:p.as_of_ms,qualityAsOf:p.quality_as_of_ms,
    source:p.source,report:p.report_sha256,acceptanceHash:p.acceptance_sha256,sourceReport:p.source_report_sha256};
 }
 const analyticalInput=raw.analytical_data;
 let analytical=null;
 if(analyticalInput&&analyticalInput.source==="SYNTHETIC_CLOSED_OHLCV"&&analyticalInput.trade_authorized===false&&analyticalInput.as_of_ms===atMs&&
    ["FRESH","STALE","UNKNOWN"].includes(analyticalInput.freshness)){
  analytical={status:"UNKNOWN",closed:null};
  if(analyticalInput.freshness==="FRESH"&&millis(analyticalInput.last_closed_ms)&&hash(analyticalInput.evidence_sha256)){
   analytical={status:nowMs-analyticalInput.last_closed_ms<=90000?"FRESH":"STALE",closed:analyticalInput.last_closed_ms};
  }else if(analyticalInput.freshness==="STALE"&&millis(analyticalInput.last_closed_ms)){
   analytical={status:"STALE",closed:analyticalInput.last_closed_ms};
  }
 }
 const a=raw.agent_quality; let quality=null;
 function qualityRow(q){
  if(!q||!names.includes(q.name)||q.metric!==QROLE[q.name]||!flag(q.complete)||
    !["expected","correct","incorrect","evidence_count",...QC].every(k=>int(q[k])&&q[k]<=2000)||
    QC.reduce((sum,k)=>sum+q[k],0)!==q.expected||q.correct+q.incorrect!==q.evaluated||
    q.evidence_count<q.evaluated||q.evidence_count>q.expected)return false;
  if(q.complete&&(!q.expected||raw.as_of<a.to||q.evidence_count!==q.expected||["not_due","missing","pending","unresolved"].some(k=>q[k]!==0)))return false;
  const score=q.complete&&q.evaluated>=30?Math.floor((q.correct*10000+Math.floor(q.evaluated/2))/q.evaluated):null;
  if(q.accuracy_bps!==score)return false;
  return q.metric==="DIRECTION"?q.false_allow===null&&q.false_reject===null:int(q.false_allow)&&int(q.false_reject)&&q.false_allow+q.false_reject===q.incorrect;
 }
 if(a&&["exchange","wallet"].includes(a.scope)&&ts(a.from)&&ts(a.to)&&a.from<a.to&&a.horizon_s===300&&a.flat_bps===10&&a.min_sample===30&&Array.isArray(a.rows)&&a.rows.length===names.length&&a.rows.every(qualityRow)&&unique(a.rows,"name")&&a.rows.reduce((sum,q)=>sum+q.expected,0)<=2000){
  quality={scope:a.scope,from:a.from,to:a.to,rows:names.map(name=>{const q=a.rows.find(x=>x.name===name);return Object.fromEntries(["name","metric","expected","correct","incorrect","evidence_count","accuracy_bps","complete","false_allow","false_reject",...QC].map(k=>[k,q[k]]));})};
 }
 const m=raw.agent_improvement;let improvement=null;
 if(m&&names.includes(m.agent)&&m.metric===QROLE[m.agent]&&["exchange","wallet"].includes(m.scope)&&int(m.expected)&&m.expected>=30&&m.expected<=2000&&m.deployment_allowed===false){
  const keys=["baseline_correct","candidate_correct","wins","losses","both_correct","both_wrong","new_false_allow","baseline_false_allow","candidate_false_allow","delta_bps"];
  if(["INSUFFICIENT_EVIDENCE","EVIDENCE_CONFLICT"].includes(m.status)&&m.paired===0&&keys.every(k=>m[k]===null))improvement={agent:m.agent,scope:m.scope,status:m.status,expected:m.expected,paired:0};
  else if(m.paired===m.expected&&keys.slice(0,6).every(k=>int(m[k])&&m[k]<=m.expected)&&m.wins+m.losses+m.both_correct+m.both_wrong===m.expected&&m.baseline_correct===m.both_correct+m.losses&&m.candidate_correct===m.both_correct+m.wins){
   const net=m.wins-m.losses,delta=Math.sign(net)*Math.floor((Math.abs(net)*10000+Math.floor(m.expected/2))/m.expected);
   const audit=m.metric!=="DIRECTION",errors=audit?["new_false_allow","baseline_false_allow","candidate_false_allow"].every(k=>int(m[k])&&m[k]<=m.expected)&&m.new_false_allow<=m.candidate_false_allow&&m.new_false_allow<=m.losses&&m.baseline_false_allow<=m.expected-m.baseline_correct&&m.candidate_false_allow<=m.expected-m.candidate_correct:["new_false_allow","baseline_false_allow","candidate_false_allow"].every(k=>m[k]===null);
   const status=audit&&(m.new_false_allow||m.candidate_false_allow)?"SAFETY_BLOCKED":net<0?"REGRESSION":net>=3&&net*10000>=500*m.expected?"REVIEW_CANDIDATE":"NO_CLEAR_IMPROVEMENT";
   if(errors&&m.delta_bps===delta&&m.status===status)improvement=Object.fromEntries(["agent","scope","status","expected","paired",...keys].map(k=>[k,m[k]]));
  }
 }
 const lab=raw.strategy_lab;let strategyLab=null;
 const moneyKeys=["gross_micro","spread_micro","slippage_micro","fees_micro","funding_micro","net_micro","final_micro","peak_micro","return_bps","drawdown_bps"];
 const signed=Number.isSafeInteger;
 function labRow(q){
  if(!q||!int(q.expected)||q.expected<1||q.expected>1000||!int(q.decision_count)||q.decision_count>q.expected||!int(q.evidence_count)||q.evidence_count>q.expected||!int(q.initial_micro)||q.initial_micro<1||q.initial_micro>1e12||!int(q.drawdown_limit_bps)||q.drawdown_limit_bps>10000||q.deployment_allowed!==false)return null;
  const core={expected:q.expected,decision_count:q.decision_count,evidence_count:q.evidence_count,status:q.status,initial_micro:q.initial_micro,drawdown_limit_bps:q.drawdown_limit_bps};
  if(q.status==="INCOMPLETE")return [...moneyKeys,"trades","flats","skipped","regimes","risk_blocked"].every(k=>q[k]===null)?core:null;
  if(!["EVALUATED","RISK_BLOCKED"].includes(q.status)||q.decision_count!==q.expected||q.evidence_count!==q.expected||!moneyKeys.every(k=>signed(q[k]))||
   !["spread_micro","slippage_micro","fees_micro","peak_micro","drawdown_bps","trades","flats","skipped"].every(k=>int(q[k]))||
   q.trades+q.flats+q.skipped!==q.expected||typeof q.risk_blocked!=="boolean"||q.risk_blocked!==(q.status==="RISK_BLOCKED")||
   (!q.risk_blocked&&(q.skipped!==0||q.final_micro<=0||q.drawdown_bps>q.drawdown_limit_bps))||q.peak_micro<Math.max(q.initial_micro,q.final_micro))return null;
  const g=k=>BigInt(q[k]);const ret=g("net_micro")*10000n, den=g("initial_micro"), quotient=ret/den-(ret<0n&&ret%den!==0n?1n:0n);
  if(g("gross_micro")-g("spread_micro")-g("slippage_micro")-g("fees_micro")-g("funding_micro")!==g("net_micro")||
   g("initial_micro")+g("net_micro")!==g("final_micro")||quotient!==g("return_bps")||
   (g("peak_micro")-g("final_micro"))*10000n>g("drawdown_bps")*g("peak_micro"))return null;
  const regimes=["TREND_UP","TREND_DOWN","RANGE","VOLATILE","UNKNOWN"],r=q.regimes;
  if(!r||!regimes.every(k=>r[k]&&int(r[k].windows)&&r[k].windows<=q.expected&&int(r[k].trades)&&r[k].trades<=r[k].windows&&signed(r[k].net_micro))||
   regimes.reduce((v,k)=>v+r[k].windows,0)!==q.expected||regimes.reduce((v,k)=>v+r[k].trades,0)!==q.trades||regimes.reduce((v,k)=>v+BigInt(r[k].net_micro),0n)!==g("net_micro"))return null;
  return {...core,...Object.fromEntries([...moneyKeys,"trades","flats","skipped","risk_blocked"].map(k=>[k,q[k]]))};
 }
 if(lab&&lab.scope==="synthetic_replay"&&["bybit","bingx","weex","bitunix","blofin","xt","okx"].includes(lab.venue)&&lab.deployment_allowed===false){
  const a=labRow(lab.baseline),b=labRow(lab.candidate);
  if(a&&b&&a.expected===b.expected&&a.initial_micro===b.initial_micro&&a.drawdown_limit_bps===b.drawdown_limit_bps&&a.evidence_count===b.evidence_count){
   let status="INCOMPLETE",delta=null;
   if(a.status!=="INCOMPLETE"&&b.status!=="INCOMPLETE"){
    delta=b.net_micro-a.net_micro;
    status=a.risk_blocked||b.risk_blocked?"RISK_BLOCKED":a.expected<30||Math.min(a.trades,b.trades)<10?"INSUFFICIENT_ACTIVITY":delta>0&&b.net_micro>0&&b.drawdown_bps<=a.drawdown_bps?"REVIEW_CANDIDATE":delta<0||b.net_micro<=0||b.drawdown_bps>a.drawdown_bps?"NO_IMPROVEMENT":"NO_CLEAR_IMPROVEMENT";
   }
   if((delta===null||signed(delta))&&lab.delta_micro===delta&&lab.status===status)strategyLab={venue:lab.venue,status,baseline:a,candidate:b};
  }
 }
 const mr=raw.market_regime;let marketRegime=null;
 const validVenue=v=>["bybit","bingx","weex","bitunix","blofin","xt","okx"].includes(v);
 const metricKeys=["long_bps","short_bps","efficiency_bps","atr_bps","max_range_bps"];
 if(mr&&mr.scope==="synthetic_regime"&&mr.as_of===raw.as_of&&mr.as_of<=now&&mr.interval_s===60&&mr.deployment_allowed===false){
  const validLast=int(mr.last_closed)&&mr.last_closed%60===0&&mr.last_closed<=mr.as_of;
  const bad=["UNVERIFIED","INVALID_SCOPE","INVALID_CHRONOLOGY","INSUFFICIENT_WINDOW","INVALID_CANDLE","NONCONTIGUOUS","STALE","METRIC_OUT_OF_RANGE"];
  if(mr.metrics===null&&mr.regime==="UNKNOWN"&&bad.includes(mr.reason)){
   const ok=mr.reason==="UNVERIFIED"||mr.reason==="INVALID_SCOPE"?mr.venue===null&&mr.last_closed===null:
    validVenue(mr.venue)&&(mr.reason==="STALE"?validLast&&mr.as_of-mr.last_closed>90:
     mr.reason==="METRIC_OUT_OF_RANGE"?validLast&&mr.as_of-mr.last_closed<=90:mr.last_closed===null);
   if(ok)marketRegime={regime:"UNKNOWN",reason:mr.reason,venue:mr.venue,metrics:null};
  }else if(validVenue(mr.venue)&&validLast&&mr.as_of-mr.last_closed<=90&&mr.metrics&&metricKeys.every(k=>Number.isSafeInteger(mr.metrics[k])&&Math.abs(mr.metrics[k])<=1e9)){
   const m=mr.metrics,{long_bps:l,short_bps:s,efficiency_bps:e,atr_bps:a,max_range_bps:x}=m;
   if(e>=0&&e<=10000&&a>=0&&x>=a&&l>=-10000&&s>=-10000){
    let regime="UNKNOWN",reason="NO_CLEAR_REGIME";
    if(a>=100||x>=250){regime="VOLATILE";reason="HIGH_RANGE";}
    else if(l>=60&&s<=-40||l<=-60&&s>=40)reason="CONFLICTING_HORIZONS";
    else if(l>=150&&s>=40&&e>=6000){regime="TREND_UP";reason="ALIGNED_TREND";}
    else if(l<=-150&&s<=-40&&e>=6000){regime="TREND_DOWN";reason="ALIGNED_TREND";}
    else if(Math.abs(l)<=60&&Math.abs(s)<=40&&e<=3500){regime="RANGE";reason="LOW_DIRECTIONAL_EFFICIENCY";}
    if(mr.regime===regime&&mr.reason===reason){
     marketRegime=now-mr.last_closed>90?{regime:"UNKNOWN",reason:"STALE",venue:mr.venue,metrics:null}:{regime,reason,venue:mr.venue,metrics:Object.fromEntries(metricKeys.map(k=>[k,m[k]]))};
    }
   }
  }
 }
 const sl=raw.strategy_selector;let strategySelector=null;
 if(sl&&sl.scope==="synthetic_selector"&&sl.orders_allowed===false&&sl.deployment_allowed===false&&["TREND_UP","TREND_DOWN","RANGE","VOLATILE","UNKNOWN"].includes(sl.regime)&&int(sl.considered)&&sl.considered<=12&&int(sl.eligible)&&sl.eligible<=sl.considered){
  const family=sl.regime==="RANGE"?"MEAN_REVERSION":["TREND_UP","TREND_DOWN"].includes(sl.regime)?"TREND_FOLLOWING":null;
  if(sl.family===family){
   if(sl.status==="RISK_REVIEW_ONLY"&&sl.reason==="QUALIFIED_FOR_RISK_REVIEW"&&family&&sl.eligible>0&&ts(sl.valid_until)&&sl.valid_until>=raw.as_of&&sl.valid_until-raw.as_of<=90){
    strategySelector={regime:sl.regime,family,status:now<=sl.valid_until?sl.status:"ABSTAIN",reason:now<=sl.valid_until?sl.reason:"EXPIRED",considered:sl.considered,eligible:now<=sl.valid_until?sl.eligible:0};
   }else if(sl.status==="ABSTAIN"&&sl.valid_until===null){
    const pre=["UNVERIFIED_EVIDENCE","INSUFFICIENT_SAMPLE","OVERLAPPING_EVIDENCE","STALE_EVIDENCE","REGIME_MISMATCH","CONFLICTING_HISTORY","NO_MATCHING_FAMILY","SCOPE_MISMATCH"];
    const zero=sl.eligible===0&&sl.considered===0;
    const valid=sl.regime==="UNKNOWN"?zero&&["SCOPE_MISMATCH","UNKNOWN_REGIME"].includes(sl.reason):
     sl.regime==="VOLATILE"?zero&&sl.reason==="VOLATILITY_UNQUALIFIED":
     sl.reason==="AMBIGUOUS_CANDIDATES"?sl.eligible>=2:
     pre.includes(sl.reason)?zero:
     sl.reason==="INVALID_EVIDENCE"?sl.eligible===0:
     ["INCOMPLETE_EVIDENCE","BASELINE_RISK_BLOCKED","NO_ELIGIBLE_CANDIDATE"].includes(sl.reason)&&sl.eligible===0&&sl.considered>0;
    if(valid)strategySelector={regime:sl.regime,family,status:sl.status,reason:sl.reason,considered:sl.considered,eligible:sl.eligible};
   }
  }
 }
 const ri=raw.risk_intelligence;let riskIntelligence=null;
 const riskMandatory=["INVALID_SCOPE","ACCOUNT_UNVERIFIED","SIGNAL_INVALID","DUPLICATE_REQUEST","EXISTING_EXPOSURE","EXPOSURE_CAPACITY","RULES_UNVERIFIED","VENUE_LEVERAGE","ORDER_INCREMENT","STOP_DIRECTION","ORDER_NOTIONAL","SELECTOR_BLOCKED","REGIME_DIRECTION","PRICE_DEVIATION","INSUFFICIENT_MARGIN","MODELED_LOSS_CAPITAL"];
 const riskOptional=["OPTIONAL_LEVERAGE","OPTIONAL_GROSS","OPTIONAL_MODELED_LOSS","OPTIONAL_EXPOSURES"];
 if(ri&&ri.scope==="synthetic_risk"&&["OFF","BASIC","ADVANCED","CUSTOM"].includes(ri.mode)&&ri.mandatory_guards===true&&ri.optional_limits===(ri.mode!=="OFF")&&ri.orders_allowed===false&&ri.deployment_allowed===false){
  const basic={mode:ri.mode,optional_limits:ri.optional_limits};
  if(ri.status==="RISK_REVIEW_PASS"&&ri.reason==="SYNTHETIC_CHECKS_PASSED"&&ts(ri.valid_until)&&ri.valid_until>=raw.as_of&&ri.valid_until-raw.as_of<=15&&raw.as_of<=now)
   riskIntelligence={...basic,status:now<=ri.valid_until?ri.status:"BLOCKED",reason:now<=ri.valid_until?ri.reason:"EXPIRED"};
  else if(ri.status==="BLOCKED"&&ri.valid_until===null&&(riskMandatory.includes(ri.reason)||ri.optional_limits&&riskOptional.includes(ri.reason)))
   riskIntelligence={...basic,status:ri.status,reason:ri.reason};
 }
 return {at:raw.as_of,counts,rows,finance,referrals,system,billing,diagnostics,incidents,worker,coreConfirmation,archive,analytical,quality,improvement,strategyLab,marketRegime,strategySelector,riskIntelligence,ex:list(raw.exchanges,EX,"bindings"),wa:list(raw.wallets,WA,"bindings"),agents,core};
}
function render(raw,o={}){
 const lang=o.lang==="en"?"en":"ru",t=T[lang],h=esc,now=o.now??Math.floor(Date.now()/1000);
 // demo is synthetic only; caller still explicitly grants rendering authorization.
 if(o.authorized!==true)return '<section class="card ks-admin-denied" lang="'+lang+'"><h2>'+h(t.denied)+'</h2></section>';
 const d=read(raw,now,true)||{},c=d.counts;
 const tab=["overview","subscribers","finance","integrations","agents","system"].includes(o.tab)?o.tab:"overview";
 const date=v=>v==null?t.unknownLabel:new Intl.DateTimeFormat(lang==="en"?"en-GB":"ru-RU",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(v*1000))+" UTC";
 const money=v=>v==null?t.unknownLabel:(BigInt(v)/100n).toLocaleString(lang==="en"?"en-US":"ru-RU")+(lang==="en"?".":",")+String(BigInt(v)%100n).padStart(2,"0")+" USDT";
 const val=v=>v==null?t.unknownLabel:h(v);
 const kv=(k,v)=>'<div class="ka-kv"><span>'+h(k)+'</span><b>'+val(v)+'</b></div>';
 const card=(k,b)=>'<section class="card ka-card"><h2>'+h(k)+'</h2>'+b+'</section>';
 const badge=(s,label)=>'<span class="ka-badge '+(["healthy","paid","trial"].includes(s)?"ka-good":["degraded","expired","suspended","offline"].includes(s)?"ka-warn":"")+'">'+h(label||t[s]||t.unknown)+'</span>';
 const notice=x=>'<p class="muted">'+h(x)+'</p>';
 const counts='<div class="ka-counts">'+["total","paid","trial","suspended","expired","none"].map(k=>'<div class="card ka-metric"><span>'+h(t[k])+'</span><strong>'+val(c?.[k])+'</strong></div>').join("")+'</div>';
 const summary=card(t.subscribers,c?'<div class="ka-bar" role="img" aria-label="'+h(STATES.map(k=>t[k]+": "+c[k]).join(", "))+'">'+STATES.map((k,j)=>'<span class="ka-seg s'+j+'" style="width:'+(c.total?100*c[k]/c.total:0)+'%"></span>').join("")+'</div>'+STATES.map(k=>kv(t[k],c[k])).join(""):notice(t.unknown));
 const f=d.finance,r=d.referrals;
 const finances=card(t.finance,(f?notice(t.period+": "+date(f.from)+" – "+date(f.to)):notice(t.unknown))+kv(t.gross,money(f?.gross))+kv(t.refund,money(f?.refund))+kv(t.invoices,f?.count));
 const refs=card(t.referral,notice(t.scope)+kv(t.earned,money(r?.earned))+kv(t.sent,money(r?.sent))+kv(t.pending,money(r?.pending)));
 const b=d.billing,bt=BILLING_LABELS[lang];
 const billingCard=card(bt.title,notice(bt.scope)+(b?["total","applied","pending","review","conflicts"].map(k=>kv(bt[k],b[k])).join("")+kv(bt.gross,money(b.gross))+kv(bt.accrued,money(b.accrued)):notice(t.unknown)));
 const s=d.system;
 const ph=lang==="en"?{worker:"Worker heartbeat",last:"Last heartbeat",mode:"CORE execution policy",halt:"CORE stop verified",
  intent:"CORE intent",analytical:"Analytical data",closed:"Last closed candle",FRESH:"Fresh",STALE:"Stale",UNKNOWN:"Not verified",
  archive:"P1 archive",source:"Provenance",report:"P1 report SHA-256",acceptance:"Acceptance SHA-256",input:"Research SHA-256",
  cutoff:"Archive cutoff",quality:"Quality cutoff",note:"Read-only recommendations · INSUFFICIENT_DATA · runtime/data freshness unknown · no order authority",
  synthetic:"Synthetic delivery outcome; external delivery not confirmed"}:
 {worker:"Heartbeat worker",last:"Последнее подтверждение",mode:"Политика исполнения CORE",halt:"Остановка CORE подтверждена",
  intent:"Намерение CORE",analytical:"Актуальность аналитики",closed:"Последняя закрытая свеча",FRESH:"Актуально",STALE:"Устарело",UNKNOWN:"Нет подтверждения",
  archive:"Архив P1",source:"Происхождение",report:"SHA-256 отчёта P1",acceptance:"SHA-256 приёмки",input:"SHA-256 исследования",
  cutoff:"Граница архива",quality:"Граница оценки качества",note:"Рекомендации · INSUFFICIENT_DATA · актуальность runtime/данных неизвестна · исполнение запрещено",
  synthetic:"Синтетический исход; внешняя доставка не подтверждена"};
 const corePolicy=d.coreConfirmation,worker=d.worker,analytical=d.analytical;
 const sys=card(t.system,kv(t.production,s?t[s.production_open?"open":"closed"]:null)+kv(t.mode,corePolicy?.mode??s?.mode??null)+kv(t.orders,s?t[s.orders_enabled?"on":"off"]:null)+kv(t.executor,s?t[s.executor_enabled?"on":"off"]:null)+
  kv(ph.worker,ph[worker?.status??"UNKNOWN"])+kv(ph.last,worker?.at!=null?date(worker.at/1000):null)+
  kv(ph.intent,corePolicy?.intent)+kv(ph.halt,corePolicy?.confirmed?"HALTED":ph.UNKNOWN)+
  kv(ph.analytical,ph[analytical?.status??"UNKNOWN"])+kv(ph.closed,analytical?.closed!=null?date(analytical.closed/1000):null));
 const archive=d.archive;
 const archiveDetails=notice(ph.archive+" · "+(archive?.acceptance??"UNKNOWN"))+notice(ph.note)+
  (archive?kv(ph.source,archive.source)+kv(ph.cutoff,date(archive.asOf/1000))+kv(ph.quality,date(archive.qualityAsOf/1000))+
   kv(ph.report,archive.report)+kv(ph.acceptance,archive.acceptanceHash)+kv(ph.input,archive.sourceReport):"");
 const list=(title,names,items,kind)=>card(title,names.map(name=>{const q=items?.find(x=>x.name===name);return '<div class="ka-entry"><div><b>'+h(name)+'</b><small>'+h(kind==="bindings"?t.bindings+": "+(q?.count??t.unknownLabel):t.knownTime+": "+date(q?.at))+'</small></div>'+badge(q?.status||"unknown")+'</div>';}).join(""));
 const agentCard=list(t.agents,AG,d.agents,"agents"),coreCard=list(t.core,["KEEL CORE"],d.core,"agents");
 const dt=DIAG[lang],diagCard=d.diagnostics?card(dt.title,d.diagnostics.map(q=>'<div class="ka-entry"><div><b>'+h(q.name)+'</b><small>'+h(dt[q.reason])+' · '+h(dt.heartbeat)+': '+h(q.heartbeat_age_s===null?t.unknownLabel:q.heartbeat_age_s+" "+dt.seconds)+(q.progress_age_s===null?"":" · "+h(dt.progress)+": "+h(q.progress_age_s+" "+dt.seconds))+'</small></div>'+badge(q.status)+'</div>').join("")):null;
 let content="";
 if(tab==="overview") content=counts+'<div class="ka-grid">'+summary+finances+refs+billingCard+sys+'</div>';
 if(tab==="subscribers"){
  const filter=STATES.includes(o.filter)?o.filter:"all",search=typeof o.search==="string"?o.search.trim().toUpperCase().slice(0,32):"";
  const rows=d.rows?.filter(q=>(filter==="all"||q.status===filter)&&q.id.includes(search));
  content=counts+card(t.subscribers,(d.rows?notice(t.sampleCount+": "+rows.length+" / "+d.rows.length+" · "+t.total+": "+(c?.total??t.unknownLabel)):notice(t.unknown))+
   (rows?.length?'<div class="ka-table-wrap"><table class="ka-table"><thead><tr>'+[t.account,t.status,t.plan,t.until].map(v=>"<th>"+h(v)+"</th>").join("")+'</tr></thead><tbody>'+rows.map(q=>'<tr><td>'+h(q.id)+'</td><td>'+badge(q.status)+'</td><td>'+h(q.plan?t[planNames[q.plan]]:t.unknownLabel)+'</td><td>'+h(date(q.until))+'</td></tr>').join("")+'</tbody></table></div>':d.rows?notice(d.rows.length?t.noMatch:t.empty):""));
 }
 if(tab==="finance")content='<div class="ka-grid">'+finances+refs+billingCard+'</div>';
 if(tab==="integrations")content='<div class="ka-grid">'+list(t.exchange,EX,d.ex,"bindings")+list(t.wallet,WA,d.wa,"bindings")+'</div>';
 if(tab==="agents"){
  const q=d.quality,qt=QUALITY[lang];
  const qualityCard=card(qt.title,archiveDetails+notice(qt.note)+(q?notice(qt.scope+": "+qt[q.scope]+" · "+date(q.from)+" – "+date(q.to))+q.rows.map(r=>'<div class="ka-entry"><div><b>'+h(r.name)+'</b><small>'+h(qt[r.metric==="DIRECTION"?"direction":"audit"])+ " · "+h(r.accuracy_bps===null?qt.insufficient:(r.accuracy_bps/100).toFixed(2)+"%")+'</small><small>'+h(qt.evaluated+": "+r.evaluated+"/"+r.expected+" · "+qt.correct+": "+r.correct+" · "+qt.evidence+": "+r.evidence_count+"/"+r.expected)+'</small><small>'+h(["abstained","missing","pending","unresolved","not_due"].map(k=>qt[k]+": "+r[k]).join(" · "))+'</small>'+(r.metric==="DIRECTION"?"":'<small>'+h(qt.false_allow+": "+r.false_allow+" · "+qt.false_reject+": "+r.false_reject)+'</small>')+'</div></div>').join(""):notice(t.unknown)));
  const m=d.improvement,mt=IMPROVE[lang];
  const comparison=card(mt.title,notice(mt.note)+(m?notice(m.agent+" · "+mt[m.status])+kv(mt.paired,m.paired+"/"+m.expected)+(m.paired?kv(mt.base,m.baseline_correct)+kv(mt.candidate,m.candidate_correct)+kv(mt.wins,m.wins)+kv(mt.losses,m.losses)+(m.candidate_false_allow===null?"":kv(mt.unsafe,m.candidate_false_allow)+kv(mt.newUnsafe,m.new_false_allow)):""):notice(t.unknown)));
  const lab=d.strategyLab,lt=LAB[lang],micro=v=>(v/1e6).toFixed(6)+" USDT";
  const labSide=(q,label)=>notice(label)+kv(lt.coverage,q.evidence_count+"/"+q.expected)+(q.status==="INCOMPLETE"?"":kv(lt.net,micro(q.net_micro))+kv(lt.gross,micro(q.gross_micro))+kv(lt.fees,micro(q.fees_micro))+kv(lt.spread,micro(q.spread_micro))+kv(lt.slippage,micro(q.slippage_micro))+kv(lt.funding,micro(q.funding_micro))+kv(lt.drawdown,(q.drawdown_bps/100).toFixed(2)+"%")+kv(lt.trades,q.trades)+kv(lt.flats,q.flats)+kv(lt.skipped,q.skipped));
  const labCard=card(lt.title,notice(lt.note)+(lab?notice(lt[lab.status])+labSide(lab.baseline,lt.BASE)+labSide(lab.candidate,lt.CANDIDATE):notice(t.unknown)));
  const mr=d.marketRegime,mtx=REGIME_UI[lang];
  const regimeCard=card(mtx.title,notice(mtx.note)+(mr?notice(mtx[mr.regime]+" · "+mtx[mr.reason])+(mr.metrics?Object.keys(mr.metrics).map(k=>kv(mtx[k],(mr.metrics[k]/100).toFixed(2)+"%")).join(""):""):notice(t.unknown)));
  const sl=d.strategySelector,stx=SELECTOR_UI[lang];
  const selectorCard=card(stx.title,notice(stx.note)+(sl?notice(stx[sl.status]+" · "+stx[sl.reason])+(sl.family?notice(stx[sl.family]):"")+kv(stx.considered,sl.considered)+kv(stx.eligible,sl.eligible):notice(t.unknown)));
  const ri=d.riskIntelligence,rtx=RISK_UI[lang];
  const riskCard=card(rtx.title,notice(rtx.note)+(ri?notice(ri.mode+" · "+rtx[ri.status]+" · "+rtx[ri.reason])+notice(rtx.mandatory)+notice(rtx[ri.optional_limits?"optionalOn":"optionalOff"]):notice(t.unknown)));
  content=(diagCard??('<div class="ka-grid">'+coreCard+agentCard+'</div>'))+qualityCard+comparison+labCard+regimeCard+selectorCard+riskCard;
 }
 if(tab==="system"){
  const i=d.incidents,it=INCIDENT[lang];
  const entry=(name,detail,b)=>'<div class="ka-entry"><div><b>'+h(name)+'</b><small>'+h(detail)+'</small></div>'+b+'</div>';
  const journal=card(it.title,!i?notice(t.unknown):notice(ph.synthetic)+notice(it.observed+": "+date(i.observed))+
   (i.fresh?notice(it.active+": "+i.active.length)+(i.active.length?i.active.map(q=>entry(q.name,dt[q.reason]+" · "+date(q.opened),badge("degraded",it[q.severity]))).join(""):notice(it.empty)):notice(it.stale))+
   ["PENDING","CLAIMED","CONFIRMED","REVIEW"].map(k=>kv(k==="CONFIRMED"?(lang==="en"?"Synthetic confirmation":"Синтетическое подтверждение"):it[k],i.delivery[k])).join("")+
   notice(it.history)+(i.events.length?i.events.map(q=>entry(q.name,it[q.kind]+" · "+dt[q.reason]+" · "+date(q.at),badge(q.delivery==="REVIEW"?"degraded":"unknown",q.delivery==="CONFIRMED"?(lang==="en"?"Synthetic confirmation":"Синтетическое подтверждение"):it[q.delivery]))).join(""):notice(t.empty)));
  content='<div class="ka-grid">'+sys+coreCard+journal+'</div>';
 }
 return '<div class="keel-admin" lang="'+lang+'">'+(o.demo===true?'<div class="ka-preview">'+h(t.sample)+'</div>':"")+'<div class="ka-meta"><span>'+h(t.readonly)+'</span><span>'+h(t.asof)+": "+h(date(d.at))+'</span></div>'+content+'<p class="ka-note">'+h(t.noActions)+'</p></div>';
}
const api=Object.freeze({render,read,EX:Object.freeze(EX),WA:Object.freeze(WA),AG:Object.freeze(AG),labels:T});
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.KeelAdmin=api;
})(typeof globalThis!=="undefined"?globalThis:this);
