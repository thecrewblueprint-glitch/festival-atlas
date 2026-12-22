(function(){
  if(!document.body || document.body.dataset.page!=='map')return;

  var PER_PAGE=12;
  var mapPage=0;
  var mapSig='__init';

  function esc(value){return String(value==null?'':value).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function $(selector){return document.querySelector(selector)}
  function branchName(id){var match=(window.branches||[]).find(function(branch){return branch.id===id});return match?match.name:id}
  function text(obj){return JSON.stringify(obj||{}).toLowerCase()}
  function parseDate(value){if(!value)return null;var d=new Date(String(value)+'T00:00:00');return isNaN(d.getTime())?null:d}
  function fmt(date,year){var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return date?m[date.getMonth()]+' '+date.getDate()+(year?', '+date.getFullYear():''):''}
  function dateLabel(opportunity){var s=parseDate(opportunity.startDate),e=parseDate(opportunity.endDate)||s;if(!s)return '';return e&&e.getTime()!==s.getTime()?fmt(s,false)+' – '+fmt(e,true):fmt(s,true)}
  function filterValues(){return {
    q:(($('#q')||{}).value||'').trim().toLowerCase(),
    branch:(($('#branchFilter')||{}).value||''),
    state:(($('#stateFilter')||{}).value||''),
    month:(($('#monthFilter')||{}).value||''),
    year:(($('#yearFilter')||{}).value||'')
  }}
  function matches(opportunity){
    var f=filterValues();
    var hay=text(opportunity)+' '+(opportunity.departments||[]).map(branchName).join(' ').toLowerCase();
    var monthMatch=!f.month||String(opportunity.month)===f.month;
    if(!monthMatch)return false;
    var oppYear=String(opportunity.eventYear||opportunity.publicCycleYear||2026);
    var yearMatch=!f.year||String(oppYear)===f.year;
    if(!yearMatch)return false;
    var now=new Date();
    var todayMs=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    var endDate=parseDate(opportunity.endDate)||parseDate(opportunity.startDate);
    var isFuture=endDate&&endDate.getTime()>=todayMs;
    return isFuture&&(!f.q||hay.indexOf(f.q)>-1)&&(!f.branch||(opportunity.departments||[]).indexOf(f.branch)>-1)&&(!f.state||opportunity.state===f.state);
  }
  function projected(coords){
    var lat=coords[0], lon=coords[1];
    var minLon=-125,maxLon=-66,minLat=24,maxLat=50;
    var x=(lon-minLon)/(maxLon-minLon)*100;
    var y=(maxLat-lat)/(maxLat-minLat)*100;
    return {x:Math.max(1,Math.min(99,x)),y:Math.max(1,Math.min(99,y))};
  }
  function rows(){
    var coords=window.RESOURCE_OPP_COORDS||{};
    return (window.scopedOpportunities||[]).filter(matches).map(function(opportunity){
      return {opportunity:opportunity,coords:coords[opportunity.id]};
    }).sort(function(a,b){return (parseDate(a.opportunity.startDate)||new Date(9999,0,1))-(parseDate(b.opportunity.startDate)||new Date(9999,0,1));});
  }
  function pageList(page,pages){var c=page+1,a=[],i;for(i=1;i<=pages;i++){if(i===1||i===pages||(i>=c-1&&i<=c+1))a.push(i);else if(a[a.length-1]!=='…')a.push('…')}return a}
  function pager(page,pages,total){
    if(pages<=1)return '';
    var start=page*PER_PAGE,end=Math.min(total,start+PER_PAGE);
    var nums=pageList(page,pages).map(function(p){
      if(p==='…')return '<span class="map-pager-gap">…</span>';
      var idx=p-1;
      return '<button class="btn map-pager-num'+(idx===page?' active':'')+'" type="button"'+(idx===page?' aria-current="page"':'')+' onclick="mapPageSet('+idx+')" aria-label="Map list page '+p+'">'+p+'</button>';
    }).join('');
    return '<div class="map-pager"><div class="map-pager-row"><button class="btn" type="button"'+(page<=0?' disabled':'')+' onclick="mapPageSet('+(page-1)+')" aria-label="Previous map results">‹ Prev</button><div class="map-pager-nums">'+nums+'</div><button class="btn" type="button"'+(page>=pages-1?' disabled':'')+' onclick="mapPageSet('+(page+1)+')" aria-label="Next map results">Next ›</button></div><span class="map-pager-info">Showing '+(start+1)+'–'+end+' of '+total+' · Page '+(page+1)+' of '+pages+'</span></div>';
  }
  window.mapPageSet=function(n){mapPage=Number(n)||0;render();var el=document.querySelector('.map-results-heading');if(el&&el.scrollIntoView)try{el.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}};
  // Shows at the same spot share one marker, so none hides under another.
  function markers(mapped){
    var groups=[],byKey={};
    mapped.forEach(function(row){var p=projected(row.coords);var key=p.x.toFixed(1)+','+p.y.toFixed(1);if(!byKey[key]){byKey[key]={p:p,rows:[]};groups.push(byKey[key])}byKey[key].rows.push(row.opportunity)});
    return groups.map(function(g){
      var n=g.rows.length,first=g.rows[0],place=[first.city,first.state].filter(Boolean).join(', ');
      var label=(n>1?n+' events':first.name)+' — '+place;
      var action=n>1?"openMapPlace('"+esc(g.rows.map(function(o){return o.id}).join(','))+"')":"openOpportunity('"+esc(first.id)+"')";
      return '<button class="static-map-marker'+(n>1?' many':'')+'" type="button" style="left:'+g.p.x.toFixed(2)+'%;top:'+g.p.y.toFixed(2)+'%" onclick="'+action+'" aria-label="'+esc(label)+'">'+(n>1?n:'')+'<span aria-hidden="true">'+esc(label)+'</span></button>';
    }).join('');
  }
  window.openMapPlace=function(ids){
    var list=ids.split(',').map(function(id){return (window.scopedOpportunities||[]).find(function(o){return o.id===id})}).filter(Boolean);
    window.openModal('<h2>'+esc(list[0].city+', '+list[0].state)+'</h2><p class="sub">'+list.length+' upcoming events at this location</p><div class="rowlist">'+list.map(function(o){return '<a class="rowlink cardlink" href="opportunities.html?event='+encodeURIComponent(o.id)+'" onclick="openOpportunity(\''+esc(o.id)+'\')"><b>'+esc(o.name)+'</b><span>'+esc(dateLabel(o))+'</span></a>'}).join('')+'</div>');
  };
  function card(row){
    var opportunity=row.opportunity;
    var mapped=Array.isArray(row.coords)&&row.coords.length===2;
    return '<article class="card click" onclick="openOpportunity(\''+esc(opportunity.id)+'\')">'+
      '<h3><a class="cardlink" href="opportunities.html?event='+encodeURIComponent(opportunity.id)+'">'+esc(opportunity.name)+'</a></h3>'+
      '<p class="sub">'+esc([opportunity.city,opportunity.state].filter(Boolean).join(', '))+'</p>'+ 
      (dateLabel(opportunity)?'<p class="oppline"><b>Show dates:</b> '+esc(dateLabel(opportunity))+'</p>':'')+
      (!mapped?'<p class="oppline"><b>Map status:</b> No map point on record</p>':'')+
      '<p class="cardcta" aria-hidden="true">Hiring routes and union locals →</p>'+ 
    '</article>';
  }
  function usSvg(){
    return '<svg class="us-map-outline" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">'+
      '<path class="us-land" d="M5.1 38.2 L23.7 85.8 L13.6 143.1 L15.3 190.8 L20.3 224.2 L39.0 274.2 L55.9 317.2 L88.1 352.9 L111.9 381.5 L133.9 414.9 L172.9 412.5 L237.3 445.9 L284.7 443.5 L313.6 434.0 L345.8 484.1 L413.6 507.9 L471.2 577.1 L525.4 500.8 L593.2 498.4 L635.6 469.8 L678.0 481.7 L720.3 527.0 L745.8 591.4 L759.3 558.0 L762.7 500.8 L740.7 453.1 L766.1 414.9 L796.6 381.5 L830.5 321.9 L847.5 276.6 L864.4 224.2 L915.3 197.9 L927.1 162.2 L947.5 133.5 L979.7 119.2 L952.5 85.8 L910.2 112.1 L871.2 124.0 L816.9 152.6 L774.6 162.2 L728.8 181.2 L700.0 145.5 L654.2 119.2 L601.7 90.6 L550.8 71.5 L505.1 23.8 L423.7 23.8 L355.9 23.8 L237.3 23.8 L135.6 23.8 L72.9 26.2 L5.1 38.2 Z" />'+
      '<path class="us-border" d="M5.1 38.2 L23.7 85.8 L13.6 143.1 L15.3 190.8 L20.3 224.2 L39.0 274.2 L55.9 317.2 L88.1 352.9 L111.9 381.5 L133.9 414.9 L172.9 412.5 L237.3 445.9 L284.7 443.5 L313.6 434.0 L345.8 484.1 L413.6 507.9 L471.2 577.1 L525.4 500.8 L593.2 498.4 L635.6 469.8 L678.0 481.7 L720.3 527.0 L745.8 591.4 L759.3 558.0 L762.7 500.8 L740.7 453.1 L766.1 414.9 L796.6 381.5 L830.5 321.9 L847.5 276.6 L864.4 224.2 L915.3 197.9 L927.1 162.2 L947.5 133.5 L979.7 119.2 L952.5 85.8 L910.2 112.1 L871.2 124.0 L816.9 152.6 L774.6 162.2 L728.8 181.2 L700.0 145.5 L654.2 119.2 L601.7 90.6 L550.8 71.5 L505.1 23.8 L423.7 23.8 L355.9 23.8 L237.3 23.8 L135.6 23.8 L72.9 26.2 L5.1 38.2 Z" />'+
      '<path class="state-lines" d="M172 25 L172 413 M237 24 L237 446 M314 60 L314 434 M414 24 L414 508 M505 24 L505 501 M593 95 L593 498 M678 170 L678 482 M759 210 L759 558 M847 224 L847 277 M39 274 L864 274 M56 317 L831 322 M112 382 L797 382 M134 415 L766 415 M24 86 L953 86 M20 224 L864 224" />'+
      '<path class="coast-accent" d="M5 38 C20 120 8 188 39 274 C58 333 95 390 173 413 M914 198 C950 185 982 139 980 119 M745 591 C755 560 766 524 741 453" />'+
    '</svg>';
  }
  function render(){
    var app=$('#app');
    if(!app)return;
    var all=rows();
    var sig=JSON.stringify(filterValues())+'::'+all.length;
    if(sig!==mapSig){mapSig=sig;mapPage=0;}
    var mapped=all.filter(function(row){return Array.isArray(row.coords)&&row.coords.length===2});
    var unmapped=all.filter(function(row){return !Array.isArray(row.coords)||row.coords.length!==2});
    var pages=Math.max(1,Math.ceil(all.length/PER_PAGE));
    if(mapPage>=pages)mapPage=pages-1;
    if(mapPage<0)mapPage=0;
    var pageRows=all.slice(mapPage*PER_PAGE,mapPage*PER_PAGE+PER_PAGE);
    var controls=pager(mapPage,pages,all.length);
    app.innerHTML='<section class="map-static-page">'+
      '<div class="result-summary" role="status"><span><strong>'+all.length+'</strong> upcoming event'+(all.length===1?'':'s')+(filterValues().state?' in '+esc(window.AtlasLinks.stateName(filterValues().state)):'')+'</span><span>Tap a marker or a card to open the event.</span></div>'+
      '<div class="static-map-shell">'+
        usSvg()+
        markers(mapped)+
      '</div>'+ 
      (unmapped.length?'<p class="sub">'+unmapped.length+' event'+(unmapped.length===1?' has':'s have')+' no map point on record and appear only in the list.</p>':'')+
      '<h2 class="map-results-heading">Event list</h2>'+
      '<div class="grid map-card-grid">'+pageRows.map(card).join('')+'</div>'+
      (all.length?'':'<div class="empty-state"><p><b>No upcoming events match these filters.</b></p><p><button class="btn primary" type="button" onclick="resetAtlasFilters()">Clear filters</button></p></div>')+ 
      controls+
    '</section>';
  }
  function installStyles(){
    if(document.getElementById('static-map-page-style'))return;
    var style=document.createElement('style');
    style.id='static-map-page-style';
    style.textContent=''+
      '.static-map-shell{position:relative;height:520px;border:1px solid var(--line);border-radius:22px;overflow:hidden;background:radial-gradient(circle at 18% 55%,rgba(127,183,255,.16),transparent 22%),radial-gradient(circle at 76% 42%,rgba(242,183,5,.14),transparent 24%),linear-gradient(135deg,var(--paper),var(--paper2));box-shadow:var(--shadow2);margin:14px 0 8px}'+
      '.us-map-outline{position:absolute;inset:3% 2% 5%;width:96%;height:92%;z-index:1;filter:drop-shadow(0 18px 25px rgba(0,0,0,.28))}.us-land{fill:rgba(127,183,255,.085);stroke:none}.us-border{fill:none;stroke:var(--muted);stroke-width:3;stroke-linejoin:round}.state-lines{fill:none;stroke:rgba(224,234,245,.14);stroke-width:1.1}.coast-accent{fill:none;stroke:rgba(242,183,5,.25);stroke-width:2;stroke-linecap:round}'+
      '.static-map-marker{position:absolute;transform:translate(-50%,-50%);width:17px;height:17px;border-radius:999px;border:2px solid #071018;background:var(--gold2);box-shadow:0 0 0 4px rgba(242,183,5,.18),0 8px 18px rgba(0,0,0,.35);cursor:pointer;z-index:3}'+
      '.static-map-marker.many{z-index:4;width:24px;height:24px;padding:0;font-size:.78rem;font-weight:900;line-height:1;color:#111827}'+
      '.static-map-marker:focus-visible{outline:3px solid var(--atlas-accent);outline-offset:3px;z-index:11}.static-map-marker:focus-visible span{display:block}'+
      '.static-map-marker::after{content:"";position:absolute;inset:-14px;border-radius:50%}'+
      '.static-map-marker:hover{transform:translate(-50%,-50%) scale(1.25);z-index:10}.static-map-marker span{display:none;position:absolute;left:20px;top:-10px;min-width:140px;max-width:240px;background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:7px 9px;color:var(--ink);font-size:.74rem;text-align:left}.static-map-marker:hover span{display:block}'+
      '.map-pager{display:grid;gap:7px;margin:12px 0 14px;padding:10px 12px;border:1px solid rgba(255,255,255,.1);border-radius:16px;background:rgba(255,255,255,.035)}'+
      '.map-pager-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.map-pager-nums{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}.map-pager-num.active{background:rgba(245,180,0,.18);border-color:rgba(245,180,0,.62);color:#ffd66b}.map-pager-gap{color:var(--muted);font-weight:900;padding:0 2px}.map-pager-info{display:block;color:var(--muted);font-size:.78rem;text-align:center}.map-card-grid{margin-top:8px}'+
      '@media(max-width:760px){.static-map-shell{height:300px}.us-map-outline{inset:4% 0 6%;width:100%;height:90%}.static-map-marker span{display:none!important}}';
    document.head.appendChild(style);
  }
  function install(){
    installStyles();
    render();
    ['input','change'].forEach(function(type){document.addEventListener(type,function(event){if(event.target&&event.target.closest&&event.target.closest('#filters')){window.syncFilterUrl();setTimeout(render,0)}},true);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
