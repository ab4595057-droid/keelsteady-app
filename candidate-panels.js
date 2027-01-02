/* Projections only. A trusted host supplies the fresh signed overview for this launch.
   No requests, persistence, execution controls, or fallback to demo data. */
(function(root){
  "use strict";
  const sections=["overview","subscribers","finance","integrations","agents","system"];
  const analytics=["analytics-exchange","analytics-wallet"];
  const pages=["sub","ref","subscriber-read","notifications",...analytics,...sections.map(s=>"admin-read-"+s)];
  const button=(route,title)=>'<button class="candidate-tab" data-pv="'+route+'">'+title+'</button>';
  function render(route,overview,lang,now=Math.floor(Date.now()/1000)){
    if(!pages.includes(route))return null;
    const en=lang==="en", authorized=!!overview;
    if(!authorized)return '<p class="muted">'+(en?"Verified session required":"Нужна подтверждённая сессия")+'</p>';
    const opts={lang:en?"en":"ru",now,authorized};
    if(["subscriber-read","sub","ref"].includes(route)){
      return root.KeelSubscriber.render(overview.admin_authorized===true?null:overview.subscriber_v1,{...opts,section:route==="sub"?"subscription":route==="ref"?"referrals":"all",admin:overview.admin_authorized===true});
    }
    if(route==="notifications"){
      if(overview.admin_authorized!==true)return root.KeelNotices.render(overview.notifications_v1,opts);
      const feed=root.KeelNotices.render(null,opts);
      const log=root.KeelAdmin.read(overview.admin_v1,now,true)?.incidents;
      if(!log?.fresh)return feed;
      const title=(en?"Open incidents":"Открытые инциденты")+" · "+log.active.length;
      return '<div class="chips">'+button("admin-read-system",title)+'</div>'+feed;
    }
    if(analytics.includes(route)){
      const scope=route.split("-")[1], t=root.KeelAnalytics.labels[opts.lang];
      return '<div class="chips">'+button(analytics[0],t.exchange)+button(analytics[1],t.wallet)+'</div>'+
        root.KeelAnalytics.render(overview.admin_authorized===true?null:overview.analytics_v1,{...opts,scope});
    }
    if(overview.admin_authorized!==true)return root.KeelAdmin.render(null,{lang,authorized:false});
    const t=root.KeelAdmin.labels[opts.lang];
    return '<div class="chips">'+sections.map(k=>button("admin-read-"+k,t[k])).join("")+'</div>'+
      root.KeelAdmin.render(overview.admin_v1,{...opts,tab:route.slice("admin-read-".length)});
  }
  function draw(host,route,overview){
    if(!overview||overview.admin_authorized===true||!analytics.includes(route))return false;
    return root.KeelAnalytics.draw(host,overview.analytics_v1,{scope:route.split("-")[1],authorized:true});
  }
  root.KeelCandidate=Object.freeze({render,draw});
})(globalThis);
