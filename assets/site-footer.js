(function(){
  var CREW_BLUEPRINT_URL='https://thecrewblueprint.com/';
  // Fallback address of the sibling training site: https://thecrewblueprint-glitch.github.io/thecrewblueprint/
  var COLUMNS=[
    ['Find work',[['opportunities.html','Upcoming events'],['calendar.html','Calendar'],['map.html','Map'],['employers.html','Employers'],['iatse.html','IATSE locals'],['market.html','Market Explorer']]],
    ['Reference',[['guide.html','Guide'],['sources.html','Sources'],['data-methodology.html','How the Data Works'],['employer-route-methodology.html','Employer Methodology'],['date-work-window-disclaimer.html','Dates & Work Windows']]],
    ['Project',[['about.html','About'],['contribute.html','Contribute'],['feedback.html','Feedback'],['contact-data-requests.html','Contact & Data Requests'],[CREW_BLUEPRINT_URL,'The Crew Blueprint — training ↗']]],
    ['Legal',[['privacy-policy.html','Privacy'],['cookie-notice.html','Cookies'],['terms-and-conditions.html','Terms'],['limitation-of-liability.html','Liability'],['accessibility.html','Accessibility'],['affiliate-disclosure.html','Affiliate Disclosure']]]
  ];
  function footerHtml(){
    return '<div class="site-footer-inner"><p class="site-footer-brand"><b>Production Atlas</b> · Public work and market information for live-event production. It does not guarantee work or confirm who staffs an event.</p><nav class="site-footer-columns" aria-label="Footer">'+
      COLUMNS.map(function(column){return '<div><h2>'+column[0]+'</h2>'+column[1].map(function(link){return '<a href="'+link[0]+'">'+link[1].replace(/&/g,'&amp;')+'</a>'}).join('')+'</div>'}).join('')+'</nav></div>';
  }
  function registerServiceWorker(){
    if(!('serviceWorker' in navigator))return;
    if(location.protocol!=='https:'&&location.hostname!=='localhost')return;
    navigator.serviceWorker.register('/sw.js').catch(function(){});
  }
  function install(){
    var footer=document.querySelector('footer');
    if(footer)footer.innerHTML=footerHtml();
    registerServiceWorker();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
