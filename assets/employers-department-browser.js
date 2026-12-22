(function(){
  if(!document.body || document.body.dataset.page!=='employers')return;

  var OTHER_ID='__other_unknown__';
  var OTHER_LABEL='Other / Unknown';
  var APP_KEY='production-atlas-employer-applications-v1';
  var STATUS_LABELS={
    'researching':'Researching',
    'ready':'Ready to apply',
    'applied':'Applied',
    'follow-up':'Follow-up',
    'closed':'Closed'
  };
  var VACANCY_LEVEL_LABELS={
    'entry':'Entry level',
    'mixed':'Mixed / multiple levels',
    'experienced':'Experienced',
    'unknown':'Experience not stated'
  };
  // Shared with every page by atlas-core-v2.js, which loads first.
  var L=window.AtlasLinks;
  function stateName(code){return L.stateName(code)}

  function $(selector){return document.querySelector(selector)}
  function esc(value){return String(value==null?'':value).replace(/[&<>'"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]})}
  function uniq(items){return Array.from(new Set(items)).filter(Boolean)}
  function branches(){return window.branches||window.RESOURCE_BRANCHES||[]}
  function employers(){return window.employers||window.RESOURCE_EMPLOYERS||[]}
  function jobOpenings(){return Array.isArray(window.RESOURCE_JOB_OPENINGS)?window.RESOURCE_JOB_OPENINGS:[]}
  function branchById(id){return branches().find(function(branch){return branch.id===id})}
  function branchName(id){var branch=branchById(id);return branch?branch.name:(id===OTHER_ID?OTHER_LABEL:String(id||OTHER_LABEL))}
  function branchExperience(id){var branch=branchById(id);return branch&&branch.experienceBand?branch.experienceBand:''}
  function branchExperienceLabel(id){var branch=branchById(id);return branch&&branch.experienceLabel?branch.experienceLabel:'Verify current opening requirements'}
  function bestLink(employer){var links=employer.links||{};return links.apply||links.careers||links.contact||links.directory||links.homepage||''}
  function linkLabel(employer){var links=employer.links||{};return (links.apply||links.careers)?'Apply / careers':'Website / contact'}
  function employerDepartments(employer){var depts=(employer.departments||[]).filter(Boolean);return depts.length?depts:[OTHER_ID]}
  function departmentIdsFromEmployers(){
    var ids=[];
    employers().forEach(function(employer){employerDepartments(employer).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id)})});
    return ids.sort(function(a,b){
      if(a===OTHER_ID)return 1;
      if(b===OTHER_ID)return -1;
      return branchName(a).localeCompare(branchName(b));
    });
  }
  function openingsForEmployer(id){
    return jobOpenings().filter(function(opening){return opening&&opening.employerId===id&&opening.openingStatus==='open'});
  }
  function vacancyLevelLabel(level){return VACANCY_LEVEL_LABELS[level]||VACANCY_LEVEL_LABELS.unknown}
  function vacancyChip(opening){
    var level=VACANCY_LEVEL_LABELS[opening.experienceLevel]?opening.experienceLevel:'unknown';
    return '<span class="experience-chip '+esc(level)+'">'+esc(vacancyLevelLabel(level))+'</span>';
  }
  function openingRows(employer){
    var rows=openingsForEmployer(employer.id);
    if(!rows.length)return '<div class="application-empty">Atlas has no current posting on record for this company. That does not mean it has no jobs: check its careers page above.</div>';
    return '<div class="application-list">'+rows.map(function(opening){
      var source=(opening.source||{}).url||'';
      var checked=(opening.source||{}).checkedDate||'';
      var evidence=(opening.experienceEvidence||{}).summary||'Experience requirement not stated clearly in the normalized source record.';
      var quals=Array.isArray(opening.qualificationRequirements)?opening.qualificationRequirements.filter(Boolean):[];
      return '<div class="application-row vacancy-row">'+
        '<div><strong>'+esc(opening.title||'Current opening')+'</strong><div class="sub">'+esc(branchName(opening.department)||opening.department||'Department not classified')+(opening.location?' • '+esc(opening.location):'')+'</div></div>'+
        '<div>'+vacancyChip(opening)+'<div class="sub">'+esc(evidence)+'</div></div>'+
        '<div class="sub">'+(quals.length?'<b>Requirements:</b> '+esc(quals.join(' · ')):'No additional qualification requirement normalized.')+(checked?'<br><b>Checked:</b> '+esc(checked):'')+'</div>'+
        (source?'<a class="btn primary" href="'+esc(source)+'" target="_blank" rel="noopener">View posting ↗</a>':'<span class="status-chip">Source unavailable</span>')+
      '</div>';
    }).join('')+'</div>';
  }

  function getApplications(){
    try{
      var parsed=JSON.parse(localStorage.getItem(APP_KEY)||'{}');
      return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
    }catch(e){return {}}
  }
  function saveApplications(records){try{localStorage.setItem(APP_KEY,JSON.stringify(records||{}))}catch(e){}}
  function applicationRecord(id){return getApplications()[id]||null}
  function currentTargetDepartment(employer){
    var selected=(($('#branchFilter')||{}).value||'');
    var depts=employerDepartments(employer);
    if(selected&&depts.indexOf(selected)>-1)return selected;
    return depts[0]===OTHER_ID?'':depts[0];
  }
  window.toggleEmployerApplication=function(id,evt){
    if(evt&&evt.stopPropagation)evt.stopPropagation();
    var records=getApplications();
    if(records[id])delete records[id];
    else{
      var employer=employers().find(function(item){return item.id===id});
      records[id]={status:'researching',department:employer?currentTargetDepartment(employer):'',updatedAt:new Date().toISOString()};
    }
    saveApplications(records);render();
  };
  window.setEmployerApplicationStatus=function(id,status){
    var records=getApplications();
    if(!records[id])records[id]={status:'researching',department:'',updatedAt:new Date().toISOString()};
    records[id].status=STATUS_LABELS[status]?status:'researching';
    records[id].updatedAt=new Date().toISOString();
    saveApplications(records);render();
  };
  window.setEmployerApplicationDepartment=function(id,department){
    var records=getApplications();
    if(!records[id])records[id]={status:'researching',department:'',updatedAt:new Date().toISOString()};
    records[id].department=department||'';
    records[id].updatedAt=new Date().toISOString();
    saveApplications(records);render();
  };
  window.removeEmployerApplication=function(id){var records=getApplications();delete records[id];saveApplications(records);render();};

  function filters(){return {
    q:(($('#q')||{}).value||'').trim().toLowerCase(),
    department:(($('#branchFilter')||{}).value||''),
    experience:(($('#experienceFilter')||{}).value||''),
    state:(($('#stateFilter')||{}).value||''),
    type:(($('#employerTypeFilter')||{}).value||''),
    application:(($('#applicationFilter')||{}).value||'')
  }}
  function matchesState(employer,stateCode){
    if(!stateCode)return true;
    if(employer.national)return true;
    return (employer.states||[]).indexOf(stateCode)>-1;
  }
  function empHay(e){return String([e.name,e.type,e.region,(e.states||[]).map(function(s){return s+' '+stateName(s)}).join(' '),employerDepartments(e).map(branchName).join(' '),e.bestUse].join(' ')).toLowerCase()}
  function matchesExperience(employer,band,department){
    if(!band)return true;
    var depts=employerDepartments(employer);
    if(department)return depts.indexOf(department)>-1&&branchExperience(department)===band;
    return depts.some(function(id){return branchExperience(id)===band});
  }
  function matchesApplication(employer,status){
    if(!status)return true;
    var record=applicationRecord(employer.id);
    return !!record&&record.status===status;
  }
  function matches(employer){
    var f=filters();
    var depts=employerDepartments(employer);
    return (!f.q||empHay(employer).indexOf(f.q)>-1)
      &&(!f.department||depts.indexOf(f.department)>-1)
      &&matchesExperience(employer,f.experience,f.department)
      &&matchesState(employer,f.state)
      &&(!f.type||employer.type===f.type)
      &&matchesApplication(employer,f.application);
  }
  function stateLabel(employer){return employer.national?'National / multi-market':((employer.states||[]).map(function(s){return stateName(s)}).join(', '))}
  function typeLabel(employer){return String(employer.type||'Employer').replace(/^U\.S\.\s*/,'').replace(/^./,function(c){return c.toUpperCase()})}
  function companyOverview(employer){
    var type=typeLabel(employer);
    var coverage=stateLabel(employer)||employer.region||'publicly listed markets';
    return type+' serving '+coverage+'.';
  }
  function employmentAngle(employer){
    return L.publicUse(employer)||'Check the official website, careers page, and public contact page.';
  }
  function linkButton(label,url){return url?'<a class="btn" href="'+esc(url)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+esc(label)+' ↗</a>':''}
  function publicLinks(employer){
    var links=employer.links||{};
    var rows=[];
    if(links.homepage)rows.push(linkButton('Website',links.homepage));
    if(links.careers)rows.push(linkButton('Careers',links.careers));
    if(links.apply&&links.apply!==links.careers)rows.push(linkButton('Apply',links.apply));
    if(links.contact)rows.push(linkButton('Contact',links.contact));
    if(links.directory)rows.push(linkButton('Directory',links.directory));
    return rows.filter(Boolean).join(' ');
  }
  function socialLinks(employer){
    var links=employer.links||{};
    var defs=[['LinkedIn','linkedin'],['Instagram','instagram'],['Facebook','facebook'],['YouTube','youtube'],['TikTok','tiktok'],['X / Twitter','x'],['X / Twitter','twitter']];
    return defs.map(function(pair){return links[pair[1]]?linkButton(pair[0],links[pair[1]]):''}).filter(Boolean).join(' ');
  }
  function experienceChip(id){
    var band=branchExperience(id);
    if(!band)return '<span class="experience-chip">'+esc(branchName(id))+': verify requirements</span>';
    return '<span class="experience-chip '+esc(band)+'">'+esc(branchName(id))+': '+esc(branchExperienceLabel(id))+'</span>';
  }
  function experienceChips(employer,contextId){
    var ids=contextId?[contextId]:employerDepartments(employer);
    return '<div class="experience-row">'+ids.map(experienceChip).join('')+'</div>';
  }
  function applicationStatusChip(employer){
    var record=applicationRecord(employer.id);
    return record?'<span class="status-chip">'+esc(STATUS_LABELS[record.status]||'Researching')+'</span>':'';
  }
  function employerCard(employer,contextDepartmentId){
    var depts=employerDepartments(employer).map(branchName).join(', ');
    var url=bestLink(employer);
    var tag=stateLabel(employer);
    var record=applicationRecord(employer.id);
    var currentOpeningCount=openingsForEmployer(employer.id).length;
    var use=L.publicUse(employer);
    return '<article class="card click" onclick="openEmployer(\''+esc(employer.id)+'\')">'+
      '<h3><a class="cardlink" href="employers.html?company='+esc(employer.id)+'">'+esc(employer.name)+'</a></h3>'+
      '<div class="sub">'+esc(typeLabel(employer))+(tag?' • '+esc(tag):'')+'</div>'+
      '<p><b>Departments:</b> '+esc(contextDepartmentId?branchName(contextDepartmentId):(depts||OTHER_LABEL))+'</p>'+
      (contextDepartmentId?experienceChips(employer,contextDepartmentId):'')+
      (currentOpeningCount?'<p><span class="status-chip">'+currentOpeningCount+' source-backed current opening'+(currentOpeningCount===1?'':'s')+'</span></p>':'')+
      (use?'<p>'+esc(use)+'</p>':'')+
      '<div class="employer-actions">'+
        (url?'<a class="btn primary" href="'+esc(url)+'" onclick="event.stopPropagation()" target="_blank" rel="noopener" aria-label="'+esc(linkLabel(employer)+' at '+employer.name)+' (opens a new tab)">'+esc(linkLabel(employer))+' ↗</a>':'')+
        '<button class="btn '+(record?'shortlisted':'')+'" type="button" aria-pressed="'+!!record+'" aria-label="'+esc(employer.name)+' in my application list" onclick="toggleEmployerApplication(\''+esc(employer.id)+'\',event)">'+(record?'✓ On my list':'+ My list')+'</button>'+
        applicationStatusChip(employer)+
      '</div>'+
      '</article>';
  }

  function departmentOptions(employer,selected){
    var depts=employerDepartments(employer).filter(function(id){return id!==OTHER_ID});
    return '<option value="">Choose target department</option>'+depts.map(function(id){return '<option value="'+esc(id)+'"'+(id===selected?' selected':'')+'>'+esc(branchName(id))+'</option>'}).join('');
  }
  function statusOptions(selected){
    return Object.keys(STATUS_LABELS).map(function(key){return '<option value="'+key+'"'+(key===selected?' selected':'')+'>'+esc(STATUS_LABELS[key])+'</option>'}).join('');
  }
  var workspaceOpen=null;
  window.employerListToggled=function(open){workspaceOpen=open};
  function applicationWorkspace(){
    var records=getApplications();
    var ids=Object.keys(records);
    var rows=ids.map(function(id){
      var employer=employers().find(function(item){return item.id===id});
      if(!employer)return '';
      var record=records[id]||{};
      return '<div class="application-row">'+
        '<div><strong>'+esc(employer.name)+'</strong><div class="sub">'+esc(employer.type||'Employer')+'</div></div>'+
        '<select class="status-select" aria-label="Target department for '+esc(employer.name)+'" onchange="setEmployerApplicationDepartment(\''+esc(id)+'\',this.value)">'+departmentOptions(employer,record.department||'')+'</select>'+
        '<select class="status-select" aria-label="Application status for '+esc(employer.name)+'" onchange="setEmployerApplicationStatus(\''+esc(id)+'\',this.value)">'+statusOptions(record.status||'researching')+'</select>'+
        '<button class="btn application-remove" type="button" onclick="removeEmployerApplication(\''+esc(id)+'\')">Remove</button>'+
      '</div>';
    }).filter(Boolean).join('');
    return '<details class="application-workspace"'+(workspaceOpen===null?(ids.length?' open':''):(workspaceOpen?' open':''))+' ontoggle="employerListToggled(this.open)">'+
      '<summary class="application-workspace-head"><h3>My application list</h3><span class="application-count">'+ids.length+'</span></summary>'+
      '<p class="sub application-note">Track who you plan to apply to. This list stays in this browser and is never sent anywhere.</p>'+
      '<div class="application-list">'+(rows||'<div class="application-empty">No employers saved yet. Use “+ My list” on any company below.</div>')+'</div>'+
    '</details>';
  }

  // Links back to events, the map, and union locals. Producer matches come from the event record; the rest is geography only.
  function profileConnections(employer){
    var made=L.producedBy(employer);
    var states=(employer.national?[]:(employer.states||[])).map(function(code){return {code:code,n:L.eventsInState(code).length}}).filter(function(x){return x.n});
    return (made.length?'<h3>Upcoming events listing this company as producer / promoter</h3><div class="rowlist">'+made.map(L.eventLink).join('')+'</div>':'')+
      '<h3>Upcoming events by area</h3>'+
      (employer.national?'<p>National coverage. <a href="opportunities.html">Browse all upcoming events →</a></p>':states.length?'<p class="linkrow">'+states.map(function(x){return '<a class="btn" href="opportunities.html?state='+x.code+'">'+esc(stateName(x.code))+' ('+x.n+')</a>'}).join('')+'</p>':'<p class="sub">No upcoming events on record in the states this company lists.</p>')+
      '<p class="sub">Area matches only show what is nearby. They do not mean this company works these events.</p>';
  }

  window.openEmployer=function(id){
    var employer=employers().find(function(item){return item.id===id});
    if(!employer)return;
    var publicLinkHtml=publicLinks(employer);
    var socialHtml=socialLinks(employer);
    var record=applicationRecord(employer.id);
    var html='<h2 style="margin:0 0 6px">'+esc(employer.name)+'</h2>'+
      '<p class="sub">'+esc(typeLabel(employer))+' • '+esc(stateLabel(employer)||employer.region||'Coverage not listed')+'</p>'+
      '<h3>How to apply</h3>'+
      (publicLinkHtml?'<p class="home-links">'+publicLinkHtml+'</p>':'<p class="sub">No public website, careers, or contact link is on record yet.</p>')+
      '<div class="modalgrid">'+
        '<div class="detail"><b>Company snapshot</b><br>'+esc(companyOverview(employer))+'</div>'+
        '<div class="detail"><b>Roles</b><br>'+esc(employmentAngle(employer))+'</div>'+
      '</div>'+
      '<h3>Departments and usual experience level</h3>'+experienceChips(employer,'')+
      '<p class="kb-caution">Experience labels describe the normal access pattern of the department, not the requirements of a current vacancy. Verify the actual posting before applying.</p>'+
      '<h3>Current openings</h3>'+openingRows(employer)+
      profileConnections(employer)+
      '<div class="application-actions"><button class="btn '+(record?'shortlisted':'')+'" type="button" onclick="toggleEmployerApplication(\''+esc(employer.id)+'\',event);closeModal()">'+(record?'Remove from my application list':'Add to my application list')+'</button></div>'+
      (socialHtml?'<h3>Social / public channels</h3><p class="home-links">'+socialHtml+'</p>':'')+
      '<p class="sub">Verify current openings directly with the company.</p>';
    if(typeof window.openModal==='function')window.openModal(html,'company',employer.id);
  };

  function populateFilters(){
    var deptSelect=$('#branchFilter');
    if(deptSelect){
      var current=deptSelect.value;
      var ids=departmentIdsFromEmployers();
      deptSelect.innerHTML='<option value="">All departments</option>'+ids.map(function(id){return '<option value="'+esc(id)+'">'+esc(branchName(id))+'</option>';}).join('');
      if(ids.indexOf(current)>-1)deptSelect.value=current;
      deptSelect.style.display='';
      deptSelect.setAttribute('aria-label','Filter employers by department');
    }
    var stateSelect=$('#stateFilter');
    if(stateSelect){
      var currentState=stateSelect.value;
      var stateSet={};
      employers().forEach(function(employer){
        if(!employer.national&&Array.isArray(employer.states))employer.states.forEach(function(s){stateSet[s]=true;});
      });
      // National employers cover every state, so states with upcoming events, or one asked for by a link, stay selectable.
      (window.scopedOpportunities||[]).forEach(function(o){if(L.isUpcoming(o)&&stateName(o.state)!==o.state)stateSet[o.state]=true});
      if(currentState)stateSet[currentState]=true;
      var stateCodes=Object.keys(stateSet).sort(function(a,b){return stateName(a).localeCompare(stateName(b))});
      stateSelect.innerHTML='<option value="">All states</option>'+stateCodes.map(function(code){return '<option value="'+esc(code)+'">'+esc(stateName(code))+'</option>'}).join('');
      if(stateSet[currentState])stateSelect.value=currentState;
    }
    var typeSelect=$('#employerTypeFilter');
    if(typeSelect&&!typeSelect.dataset.employerBrowserFilled){
      var currentType=typeSelect.value;
      var types=uniq(employers().map(function(employer){return employer.type}).filter(Boolean)).sort();
      typeSelect.innerHTML='<option value="">All employer types</option>'+types.map(function(type){return '<option value="'+esc(type)+'">'+esc(type)+'</option>'}).join('');
      if(types.indexOf(currentType)>-1)typeSelect.value=currentType;
      typeSelect.dataset.employerBrowserFilled='true';
    }
  }

  var EMP_PER_PAGE=12;
  var empPage=0,empSig='__init';
  function pageList(page,pages){var c=page+1,a=[],i;for(i=1;i<=pages;i++){if(i===1||i===pages||(i>=c-1&&i<=c+1))a.push(i);else if(a[a.length-1]!=='…')a.push('…')}return a}
  function empPager(page,pages,total,per){if(pages<=1)return '';var start=page*per,end=Math.min(total,start+per);var nums=pageList(page,pages).map(function(p){if(p==='…')return '<span class="pager-gap">…</span>';var idx=p-1;return '<button class="btn pager-num'+(idx===page?' active':'')+'" type="button"'+(idx===page?' aria-current="page"':'')+' onclick="empPageSet('+idx+')" aria-label="Page '+p+'">'+p+'</button>'}).join('');return '<div class="pager"><div class="pager-row"><button class="btn" type="button"'+(page<=0?' disabled':'')+' onclick="empPageSet('+(page-1)+')" aria-label="Previous results">‹ Prev</button><div class="pager-nums">'+nums+'</div><button class="btn" type="button"'+(page>=pages-1?' disabled':'')+' onclick="empPageSet('+(page+1)+')" aria-label="Next results">Next ›</button></div><span class="pager-info">Showing '+(start+1)+'–'+end+' of '+total+' · Page '+(page+1)+' of '+pages+'</span></div>'}

  function render(){
    var app=$('#app');
    if(!app)return;
    populateFilters();
    window.syncFilterUrl();
    var f=filters();
    var sig=JSON.stringify(f);
    if(sig!==empSig){empSig=sig;empPage=0}
    var all=employers();
    var filtered=all.filter(matches).sort(function(a,b){return String(a.name).localeCompare(String(b.name))});
    var activeStateLabel=f.state?stateName(f.state):null;
    var guidance='<details class="kb-panel kb-help"><summary>What the experience labels mean</summary><p>Labels describe how a department usually takes people on, not what a current posting requires. Always check the posting for certifications and experience before applying.</p></details>';
    var after=guidance+'<div class="notice">Know a company that belongs here? Submit it on the <a href="contribute.html">Contribute page</a>.</div>';
    var summary='<div class="result-summary" role="status"><span><strong>'+filtered.length+'</strong> employer'+(filtered.length===1?'':'s')+(activeStateLabel?' covering <b>'+esc(activeStateLabel)+'</b>, national companies included':'')+(f.department?' · '+esc(branchName(f.department)):'')+'</span>'+(f.state?'<span><a href="opportunities.html?state='+esc(f.state)+'">Events in '+esc(activeStateLabel)+'</a> · <a href="iatse.html?state='+esc(f.state)+'">IATSE locals</a></span>':'')+'</div>';
    if(!filtered.length){app.innerHTML=summary+'<div class="empty-state"><p><b>No employers match these filters.</b></p><p>Try removing the department or experience level.</p><p><button class="btn primary" type="button" onclick="resetAtlasFilters()">Clear filters</button></p></div>'+applicationWorkspace()+after;return}
    var pages=Math.max(1,Math.ceil(filtered.length/EMP_PER_PAGE));
    if(empPage>=pages)empPage=pages-1;if(empPage<0)empPage=0;
    var pageData=filtered.slice(empPage*EMP_PER_PAGE,empPage*EMP_PER_PAGE+EMP_PER_PAGE);
    var pg=empPager(empPage,pages,filtered.length,EMP_PER_PAGE);
    app.innerHTML=summary+applicationWorkspace()+'<div class="grid">'+pageData.map(function(employer){return employerCard(employer,f.department||'')}).join('')+'</div>'+pg+after;
  }
  window.empPageSet=function(n){empPage=Number(n)||0;render();var app=$('#app');if(app&&app.scrollIntoView)try{app.scrollIntoView({behavior:'smooth',block:'start'})}catch(e){}};
  function install(){
    var month=$('#monthFilter');
    if(month)month.remove();
    populateFilters();
    render();
    var filtersEl=$('#filters');
    if(filtersEl&&!filtersEl.dataset.employerDepartmentBrowser){
      filtersEl.dataset.employerDepartmentBrowser='true';
      filtersEl.addEventListener('input',function(){setTimeout(render,0)},true);
      // Text inputs fire change on blur; re-rendering then would drop the click that caused it.
      filtersEl.addEventListener('change',function(e){if(e.target.tagName==='SELECT')setTimeout(render,0)},true);
      if(window.openRecordFromUrl)window.openRecordFromUrl();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
  setTimeout(install,900);
})();