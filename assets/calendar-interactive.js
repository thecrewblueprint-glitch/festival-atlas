(function(){
  if(!document.body || document.body.dataset.page !== 'calendar') return;

  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var SHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var state={view:'month',cursor:null};
  var MOBILE_BREAK=700;

  function $(selector){return document.querySelector(selector)}
  function esc(value){return String(value==null?'':value).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function parseDate(value){if(!value)return null;var d=new Date(String(value)+'T00:00:00');return isNaN(d.getTime())?null:d}
  function dateKey(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
  function addDays(date,days){var d=new Date(date.getTime());d.setDate(d.getDate()+days);return d}
  function startOfWeek(date){var d=new Date(date.getFullYear(),date.getMonth(),date.getDate());d.setDate(d.getDate()-d.getDay());return d}
  function monthStart(date){return new Date(date.getFullYear(),date.getMonth(),1)}
  function fmt(date,year){return date?SHORT[date.getMonth()]+' '+date.getDate()+(year?', '+date.getFullYear():''):''}
  function branchName(id){var match=(window.branches||[]).find(function(b){return b.id===id});return match?match.name:id}
  function isMobile(){return window.innerWidth<MOBILE_BREAK}
  function filterValues(){return {
    q:(($('#q')||{}).value||'').trim().toLowerCase(),
    branch:(($('#branchFilter')||{}).value||''),
    region:(($('#regionFilter')||{}).value||''),
    month:(($('#monthFilter')||{}).value||''),
    year:(($('#yearFilter')||{}).value||''),
    state:(($('#stateFilter')||{}).value||'')
  }}
  function matchesFilter(opportunity){
    var f=filterValues();
    var start=parseDate(opportunity.startDate);
    var end=parseDate(opportunity.endDate)||start;
    if(!start||!end)return false;
    var now=new Date();
    var todayStart=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    var hay=JSON.stringify(opportunity||{}).toLowerCase()+' '+(opportunity.departments||[]).map(branchName).join(' ').toLowerCase();
    return end>=todayStart
      &&(!f.q||hay.indexOf(f.q)>-1)
      &&(!f.branch||(opportunity.departments||[]).indexOf(f.branch)>-1)
      &&(!f.region||opportunity.region===f.region)
      &&(!f.month||String(opportunity.month)===f.month)
      &&(!f.year||String(start.getFullYear())===f.year)
      &&(!f.state||opportunity.state===f.state);
  }
  function allEvents(){
    return (window.scopedOpportunities||[]).filter(function(item){return parseDate(item.startDate)&&matchesFilter(item)}).sort(function(a,b){
      return parseDate(a.startDate)-parseDate(b.startDate) || String(a.name).localeCompare(String(b.name));
    });
  }
  function showRange(event){
    var start=parseDate(event.startDate);
    var end=parseDate(event.endDate)||start;
    if(end<start)end=start;
    return {start:start,end:end};
  }
  function workRange(event){
    var r=showRange(event);
    var big=(event.departments||[]).length>=9;
    var lead=big?9:4;
    var tail=big?3:2;
    return {start:addDays(r.start,-lead),end:addDays(r.end,tail)};
  }
  function rangeLabel(r){return r.start.getTime()===r.end.getTime()?fmt(r.start,true):fmt(r.start,false)+' – '+fmt(r.end,true)}
  function intersects(range,start,end){return range.end>=start&&range.start<=end}
  function clipped(range,start,end){return {start:range.start<start?start:range.start,end:range.end>end?end:range.end}}
  function eventsOnDay(events,day,rangeFn){
    rangeFn=rangeFn||showRange;
    return events.filter(function(event){var r=rangeFn(event);return r.start<=day&&r.end>=day})
  }
  function eventsInRange(events,start,end,rangeFn){
    rangeFn=rangeFn||showRange;
    return events.filter(function(event){return intersects(rangeFn(event),start,end)})
  }
  function ensureCursor(events){
    if(state.cursor)return;
    var picked=filterValues();
    if(picked.month&&picked.year&&!events.length){state.cursor=new Date(Number(picked.year),Number(picked.month)-1,1);return}
    var today=new Date();
    var todayStart=new Date(today.getFullYear(),today.getMonth(),today.getDate());
    var upcoming=events.find(function(event){return showRange(event).end>=todayStart;});
    state.cursor=parseDate((upcoming||events[0]||{}).startDate)||new Date(today.getFullYear(),today.getMonth(),1);
  }
  function monthWeeks(date){
    var first=monthStart(date);
    var start=startOfWeek(first);
    var weeks=[];
    for(var w=0;w<6;w++){
      var weekStart=addDays(start,w*7);
      var days=[];
      for(var d=0;d<7;d++)days.push(addDays(weekStart,d));
      weeks.push({start:weekStart,end:addDays(weekStart,6),days:days});
    }
    return weeks;
  }
  function dayModal(day,events){
    var showItems=eventsOnDay(events,day,showRange);
    var workItems=eventsOnDay(events,day,workRange).filter(function(event){return showItems.indexOf(event)<0});
    var body='<h2>'+fmt(day,true)+'</h2><p class="sub">Work windows are estimates around the public show dates and can change.</p>';
    if(!showItems.length&&!workItems.length){body+='<p class="sub">No shows or estimated work windows on this day under the current filters.</p>';}
    if(showItems.length){
      body+='<h3>Show days</h3>'+showItems.map(function(event){
        var sr=showRange(event), wr=workRange(event);
        return '<button type="button" class="detail cal-day-detail cal-show-detail" onclick="openOpportunity(\''+esc(event.id)+'\')">'+
          '<b>'+esc(event.name)+'</b>'+
          '<span class="sub">'+esc(event.city||'')+(event.state?', '+esc(event.state):'')+'</span>'+
          '<span class="sub">Show: '+esc(rangeLabel(sr))+'</span>'+
          '<span class="sub">Approx. work window: '+esc(rangeLabel(wr))+'</span>'+
        '</button>';
      }).join('');
    }
    if(workItems.length){
      body+='<h3>Estimated build or strike</h3>'+workItems.map(function(event){
        var wr=workRange(event), sr=showRange(event);
        return '<button type="button" class="detail cal-day-detail cal-work-detail" onclick="openOpportunity(\''+esc(event.id)+'\')">'+
          '<b>'+esc(event.name)+'</b>'+
          '<span class="sub">Approx. work window: '+esc(rangeLabel(wr))+'</span>'+
          '<span class="sub">Show: '+esc(rangeLabel(sr))+'</span>'+
        '</button>';
      }).join('');
    }
    if(typeof window.openModal==='function')window.openModal(body);
  }
  window.openCalendarDay=function(key){var day=parseDate(key);if(day)dayModal(day,allEvents());};
  window.setCalendarView=function(view){state.view=view==='week'?'week':'month';render();};
  window.shiftCalendar=function(direction){
    var delta=Number(direction)||0;
    if(state.view==='week')state.cursor=addDays(state.cursor,delta*7);
    else state.cursor=new Date(state.cursor.getFullYear(),state.cursor.getMonth()+delta,1);
    render();
  };
  window.calendarToday=function(){state.cursor=new Date();render();};

  function combinedBar(event,weekStart,weekEnd,row){
    var wr=workRange(event), sr=showRange(event);
    var outer=clipped(wr,weekStart,weekEnd);
    var colStart=Math.floor((outer.start-weekStart)/86400000)+1;
    var colEnd=Math.floor((outer.end-weekStart)/86400000)+2;
    var cls='cal-combined-bar';
    if(wr.start<weekStart)cls+=' continues-in';
    if(wr.end>weekEnd)cls+=' continues-out';
    var showHtml='';
    if(intersects(sr,outer.start,outer.end)){
      var inner=clipped(sr,outer.start,outer.end);
      var total=Math.max(1,Math.round((outer.end-outer.start)/86400000)+1);
      var left=Math.max(0,Math.round((inner.start-outer.start)/86400000))/total*100;
      var width=Math.max(1,Math.round((inner.end-inner.start)/86400000)+1)/total*100;
      showHtml='<i class="cal-show-overlay" style="left:'+left+'%;width:'+width+'%"><span class="cal-show-name">'+esc(event.name)+'</span></i>';
    }
    return '<button class="'+cls+'" type="button" style="grid-column:'+colStart+' / '+colEnd+';grid-row:'+row+'" onclick="event.stopPropagation();openOpportunity(\''+esc(event.id)+'\')" title="'+esc(event.name)+'"><span class="cal-work-label cal-work-label-start">Approx.</span><span class="cal-work-label cal-work-label-end">Approx.</span>'+showHtml+'</button>';
  }
  function renderMonth(events){
    var month=state.cursor.getMonth();
    var todayKey=dateKey(new Date());
    return '<div class="calendar-app-frame">'+
      '<div class="cal-weekdays app-weekdays">'+DAYS.map(function(day){return '<div>'+day+'</div>';}).join('')+'</div>'+
      '<div class="cal-month-weeks">'+monthWeeks(state.cursor).map(function(week){
        return '<section class="cal-week-row">'+
          '<div class="cal-week-day-grid">'+week.days.map(function(day){
            var showCount=eventsOnDay(events,day,showRange).length;
            var workCount=eventsOnDay(events,day,workRange).length;
            var workOnly=workCount-showCount;
            var dots='<div class="cal-ev-dots">'+Array(Math.min(showCount,4)+1).join('<i class="cal-ev-dot cal-ev-dot-show"></i>')+Array(Math.min(workOnly,Math.max(0,4-showCount))+1).join('<i class="cal-ev-dot cal-ev-dot-work"></i>')+'</div>';
            return '<div class="cal-date-cell '+(day.getMonth()===month?'':'muted-month')+' '+(dateKey(day)===todayKey?'today':'')+'" role="button" tabindex="0" data-keyclick aria-label="'+esc(fmt(day,true)+': '+showCount+' show'+(showCount===1?'':'s')+', '+workOnly+' estimated work window'+(workOnly===1?'':'s'))+'" onclick="openCalendarDay(\''+dateKey(day)+'\')">'+
              '<span class="cal-day-num">'+day.getDate()+'</span>'+dots+'</div>';
          }).join('')+'</div>'+
        '</section>';
      }).join('')+'</div>'+
    '</div>';
  }
  // The same month as a plain list: show name, place, dates, and the estimated work window, one tap from the event.
  function monthList(events){
    var first=monthStart(state.cursor),last=new Date(first.getFullYear(),first.getMonth()+1,0);
    var rows=eventsInRange(events,first,last,workRange);
    var next=events.find(function(event){return showRange(event).start>last});
    var name=MONTHS[first.getMonth()]+' '+first.getFullYear();
    return '<h3>Events in '+esc(name)+'</h3>'+(rows.length?'<div class="rowlist">'+rows.map(function(event){return '<a class="rowlink cardlink" href="opportunities.html?event='+encodeURIComponent(event.id)+'" onclick="openOpportunity(\''+esc(event.id)+'\')"><b>'+esc(event.name)+'</b><span>'+esc(event.city+', '+event.state)+' · '+esc(rangeLabel(showRange(event)))+'</span><span>Approx. work window: '+esc(rangeLabel(workRange(event)))+'</span></a>'}).join('')+'</div>':'<div class="empty-state"><p><b>No events on record touch '+esc(name)+'.</b></p>'+(next?'<p><button class="btn primary" type="button" onclick="showCalendarMonth(\''+esc(next.startDate)+'\')">Go to '+esc(MONTHS[showRange(next).start.getMonth()]+' '+showRange(next).start.getFullYear())+'</button></p>':events.length?'':'<p><button class="btn primary" type="button" onclick="resetAtlasFilters()">Clear filters</button></p>')+'</div>');
  }
  window.showCalendarMonth=function(key){state.cursor=monthStart(parseDate(key));render()};
  function renderWeek(events){
    var start=startOfWeek(state.cursor);
    var days=[];
    for(var i=0;i<7;i++)days.push(addDays(start,i));
    var end=addDays(start,6);
    var rows=eventsInRange(events,start,end,workRange).slice(0,18);
    return '<div class="calendar-app-frame cal-week-app">'+
      '<div class="cal-weekdays app-weekdays">'+days.map(function(day){return '<button type="button" onclick="openCalendarDay(\''+dateKey(day)+'\')"><b>'+DAYS[day.getDay()]+'</b><span>'+fmt(day,false)+'</span></button>';}).join('')+'</div>'+
      '<div class="cal-week-track">'+(rows.length?rows.map(function(event,index){return combinedBar(event,start,end,index+1)}).join(''):'<p class="sub">No festivals or approximate work windows in this week under current filters.</p>')+'</div>'+
      '</div>';
  }
  function renderWeekMobile(events){
    var start=startOfWeek(state.cursor);
    var todayKey=dateKey(new Date());
    var days=[];
    for(var i=0;i<7;i++)days.push(addDays(start,i));
    return '<div class="cal-week-mobile">'+
      days.map(function(day){
        var showItems=eventsOnDay(events,day,showRange);
        var workItems=eventsOnDay(events,day,workRange).filter(function(e){return showItems.indexOf(e)<0;});
        var total=showItems.length+workItems.length;
        var isToday=dateKey(day)===todayKey;
        return '<div class="cal-wm-day'+(isToday?' today':'')+(total===0?' cal-wm-empty':'')+'">'+
          '<div class="cal-wm-header" role="button" tabindex="0" data-keyclick aria-label="'+esc(fmt(day,true))+'" onclick="openCalendarDay(\''+dateKey(day)+'\')">'+
            '<span class="cal-wm-dayname">'+DAYS[day.getDay()]+'</span>'+
            '<span class="cal-wm-date">'+fmt(day,false)+'</span>'+
            (total?'<span class="cal-wm-count">'+total+'</span>':'')+
          '</div>'+
          (showItems.length||workItems.length?
            '<div class="cal-wm-events">'+
              showItems.map(function(e){
                var sr=showRange(e);
                return '<button class="cal-wm-pill cal-wm-show" onclick="openOpportunity(\''+esc(e.id)+'\')">'+
                  '<b>'+esc(e.name)+'</b>'+
                  '<span>'+fmt(sr.start,false)+' – '+fmt(sr.end,false)+'</span>'+
                '</button>';
              }).join('')+
              workItems.map(function(e){
                return '<button class="cal-wm-pill cal-wm-work" onclick="openOpportunity(\''+esc(e.id)+'\')">'+
                  '<b>'+esc(e.name)+'</b>'+
                  '<span>Approx. work window</span>'+
                '</button>';
              }).join('')+
            '</div>':'')+
        '</div>';
      }).join('')+
    '</div>';
  }
  function addSwipe(el){
    var sx=null,sy=null;
    el.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
    el.addEventListener('touchend',function(e){
      if(sx===null)return;
      var dx=e.changedTouches[0].clientX-sx;
      var dy=e.changedTouches[0].clientY-sy;
      sx=null;sy=null;
      if(Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.2)return;
      shiftCalendar(dx>0?-1:1);
    },{passive:true});
  }
  function render(){
    var app=$('#app');
    if(!app)return;
    var events=allEvents();
    ensureCursor(events);
    var mobile=isMobile();
    var label=state.view==='week'?'Week of '+fmt(startOfWeek(state.cursor),true):MONTHS[state.cursor.getMonth()]+' '+state.cursor.getFullYear();
    var calHtml;
    if(state.view==='week'){calHtml=mobile?renderWeekMobile(events):renderWeek(events);}
    else{calHtml=renderMonth(events);}
    app.innerHTML='<section class="interactive-calendar">'+
      '<div class="cal-app-toolbar">'+
        '<div class="cal-title-block"><h2 aria-live="polite">'+esc(label)+'</h2><p class="sub">'+events.length+' upcoming event'+(events.length===1?'':'s')+' under current filters</p></div>'+
        '<div class="cal-control-stack">'+
          '<div class="cal-nav-controls"><button class="btn cal-nav-arrow" type="button" onclick="shiftCalendar(-1)" aria-label="Previous '+state.view+'">‹</button><button class="btn" type="button" onclick="calendarToday()">Today</button><button class="btn cal-nav-arrow" type="button" onclick="shiftCalendar(1)" aria-label="Next '+state.view+'">›</button></div>'+
          '<div class="cal-segment"><button class="'+(state.view==='month'?'active':'')+'" aria-pressed="'+(state.view==='month')+'" type="button" onclick="setCalendarView(\'month\')">Month</button><button class="'+(state.view==='week'?'active':'')+'" aria-pressed="'+(state.view==='week')+'" type="button" onclick="setCalendarView(\'week\')">Week</button></div>'+
        '</div>'+
      '</div>'+
      '<div class="cal-legend"><span><i class="cal-ev-dot cal-ev-dot-show"></i>Show day</span><span><i class="cal-ev-dot cal-ev-dot-work"></i>Estimated build or strike</span></div>'+
      '<div class="cal-scroll">'+calHtml+'</div>'+
      (state.view==='month'?monthList(events):'')+
      '<div class="notice"><b>Check before you travel:</b> show dates come from public sources and can change. Work windows are estimates, not call times.</div>'+
      '</section>';
    var swipeEl=app.querySelector('.calendar-app-frame,.cal-week-mobile');
    if(swipeEl)addSwipe(swipeEl);
  }
  function installStyles(){
    if(document.getElementById('interactive-calendar-style'))return;
    var style=document.createElement('style');
    style.id='interactive-calendar-style';
    style.textContent=''+
      '.interactive-calendar{display:block}'+
      '.cal-app-toolbar{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;margin:0 0 14px}'+
      '.cal-title-block h2{margin:0 0 6px;font-size:clamp(1.8rem,4vw,2.55rem)}.cal-title-block .lead{margin:0}'+
      '.cal-control-stack{display:grid;gap:8px;justify-items:end;flex-shrink:0}.cal-nav-controls{display:flex;gap:8px}.cal-nav-controls .btn{min-width:46px}'+
      '.cal-segment{display:flex;border:1px solid var(--line2);background:var(--paper);border-radius:999px;padding:4px}.cal-segment button{border:0;background:transparent;color:var(--muted);padding:9px 15px;min-height:40px;border-radius:999px;font-weight:900;cursor:pointer}.cal-segment button.active{background:var(--gold2);color:var(--atlas-on-accent)}'+
      '.cal-legend{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 10px;color:var(--muted);font-size:.86rem}.cal-legend span{display:inline-flex;align-items:center;gap:7px}'+
      '.cal-scroll{overflow:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:20px;background:var(--paper);box-shadow:var(--shadow2)}'+
      '.calendar-app-frame{min-width:0}.cal-week-app{min-width:920px}'+
      '.cal-weekdays{display:grid;grid-template-columns:repeat(7,1fr);gap:0}.cal-weekdays>div,.cal-weekdays>button{border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--paper2);color:var(--muted);padding:10px;text-align:center;font-size:.75rem;font-weight:900;text-transform:uppercase;letter-spacing:.06em}.cal-weekdays>*:last-child{border-right:0}.cal-weekdays button span{display:block;color:var(--muted);font-weight:700;text-transform:none;letter-spacing:0;margin-top:2px}'+
      '.cal-month-weeks{display:grid}.cal-week-row{border-bottom:1px solid var(--line)}.cal-week-row:last-child{border-bottom:0}'+
      '.cal-week-day-grid{display:grid;grid-template-columns:repeat(7,1fr)}.cal-date-cell{display:flex;flex-direction:column;align-items:center;min-height:56px;border-right:1px solid var(--line);padding:8px 3px 9px;cursor:pointer}.cal-date-cell:last-child{border-right:0}.cal-date-cell:hover{background:rgba(99,199,194,.08)}.cal-date-cell.muted-month{opacity:.62}.cal-date-cell.today{box-shadow:inset 0 0 0 2px rgba(99,199,194,.55)}'+
      '.cal-day-num{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:999px;color:var(--ink);font-weight:900}.cal-date-cell.today .cal-day-num{background:var(--gold2);color:var(--atlas-on-accent)}'+
      '.cal-ev-dots{display:flex;min-height:7px;justify-content:center;flex-wrap:wrap;gap:3px;margin-top:5px}.cal-ev-dot{display:inline-block;width:7px;height:7px;border-radius:999px;flex-shrink:0}.cal-ev-dot-show{background:var(--gold2)}.cal-ev-dot-work{border:1.5px solid var(--blue)}'+
      '.cal-combined-bar{pointer-events:auto;position:relative;display:block;min-width:0;border:1px dashed rgba(127,183,255,.78);background:rgba(127,183,255,.12);color:#d9ebff;border-radius:8px;padding:3px 8px;font-size:.7rem;font-weight:850;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.16);overflow:hidden}.cal-combined-bar:hover{filter:brightness(1.16)}.cal-combined-bar.continues-in{border-top-left-radius:0;border-bottom-left-radius:0}.cal-combined-bar.continues-out{border-top-right-radius:0;border-bottom-right-radius:0}'+
      '.cal-work-label{position:absolute;z-index:1;top:50%;transform:translateY(-50%);color:#9dc8ff;font-size:.62rem;text-transform:uppercase;letter-spacing:.06em;opacity:.82;line-height:1;pointer-events:none;text-shadow:0 1px 2px #07101a}.cal-work-label-start{left:8px}.cal-work-label-end{right:8px}'+
      '.cal-show-overlay{position:absolute;z-index:3;top:4px;bottom:4px;border-radius:999px;border:1px solid rgba(99,199,194,.86);background:linear-gradient(90deg,rgba(99,199,194,.92),rgba(99,199,194,.86));box-shadow:0 0 0 1px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;padding:0 8px;min-width:26px;overflow:hidden}'+
      '.cal-show-name{display:block;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center;color:var(--atlas-on-accent);font-weight:950;font-size:.68rem;line-height:1;text-shadow:0 1px 0 rgba(255,255,255,.28)}'+
      '.cal-week-app{padding-bottom:10px}.cal-week-track{display:grid;grid-template-columns:repeat(7,1fr);grid-auto-rows:minmax(26px,auto);gap:6px;min-height:380px;padding:12px;background:var(--paper)}.cal-week-track .cal-combined-bar{min-height:26px}'+
      '.cal-day-detail{display:grid;gap:2px;width:100%;margin:10px 0;text-align:left;font:inherit;color:inherit;cursor:pointer}.cal-day-detail:hover{border-color:rgba(99,199,194,.58)}.cal-show-detail{border-color:rgba(99,199,194,.42)}.cal-work-detail{border-color:rgba(127,183,255,.42)}'+
      '.cal-date-cell:focus-visible,.cal-wm-header:focus-visible{outline:3px solid rgba(99,199,194,.6);outline-offset:-3px}'+
      '.cal-week-mobile{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--paper)}'+
      '.cal-wm-day{border-bottom:1px solid var(--line)}.cal-wm-day:last-child{border-bottom:0}'+
      '.cal-wm-day.today .cal-wm-header{box-shadow:inset 0 0 0 2px rgba(99,199,194,.45)}'+
      '.cal-wm-header{display:flex;align-items:center;gap:10px;padding:12px 14px;cursor:pointer;background:var(--paper)}'+
      '.cal-wm-header:hover{background:rgba(99,199,194,.06)}'+
      '.cal-wm-dayname{color:var(--muted);font-size:.72rem;font-weight:900;text-transform:uppercase;letter-spacing:.06em;min-width:28px}'+
      '.cal-wm-date{color:var(--ink);font-weight:700;flex:1;font-size:.9rem}'+
      '.cal-wm-count{background:rgba(127,183,255,.18);color:#9dc8ff;font-size:.7rem;font-weight:900;padding:3px 8px;border-radius:999px}'+
      '.cal-wm-events{padding:0 12px 10px}'+
      '.cal-wm-pill{display:block;width:100%;text-align:left;border-radius:8px;padding:8px 10px;margin:4px 0;cursor:pointer;font-size:.82rem;line-height:1.4;font-family:inherit;background:transparent}'+
      '.cal-wm-pill b{display:block;font-weight:900;margin-bottom:2px}'+
      '.cal-wm-pill span{display:block;font-size:.74rem;opacity:.8}'+
      '.cal-wm-show{border:1px solid rgba(99,199,194,.6);background:rgba(99,199,194,.1);color:var(--atlas-accent-strong)}'+
      '.cal-wm-work{border:1px dashed rgba(127,183,255,.5);background:rgba(127,183,255,.08);color:#9dc8ff}'+
      '.cal-wm-empty{opacity:.5}'+
      '@media(max-width:900px){.cal-app-toolbar{display:block}.cal-control-stack{justify-items:start;margin-top:12px}.cal-week-app{min-width:860px}}'+
      '@media(max-width:700px){'+
        '.cal-scroll{overflow:visible;border:none;border-radius:0;background:transparent;box-shadow:none}'+
        '.cal-weekdays>div,.cal-weekdays>button{padding:8px 2px;font-size:.68rem;letter-spacing:0}'+
      '}'+
      '@media(max-width:700px){.cal-nav-arrow{flex:0!important;min-width:0;width:44px;height:44px;padding:0;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06)!important;color:var(--muted)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:50%!important;font-size:1.1rem;box-shadow:none!important}}'+
      '@media(max-width:560px){.cal-nav-controls{width:100%;display:flex;align-items:center;gap:8px}.cal-nav-controls .btn:not(.cal-nav-arrow){flex:1}.cal-segment{width:100%}.cal-segment button{flex:1}}';
    document.head.appendChild(style);
  }
  var resizeTimer;
  function onResize(){clearTimeout(resizeTimer);resizeTimer=setTimeout(render,120);}
  function init(){
    installStyles();
    render();
    window.addEventListener('resize',onResize);
    ['input','change'].forEach(function(type){document.addEventListener(type,function(event){if(event.target&&event.target.closest&&event.target.closest('#filters')){state.cursor=null;window.syncFilterUrl();render();}},true);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
