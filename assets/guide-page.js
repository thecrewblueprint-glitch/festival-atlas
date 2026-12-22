(function(){
  function $(s){return document.querySelector(s)}
  function card(title,body){return '<article class="card"><h3>'+title+'</h3><p>'+body+'</p></article>'}
  function step(n,title,body){return '<article class="step-card"><span class="step-n">'+n+'</span><h4>'+title+'</h4><p>'+body+'</p></article>'}
  function row(a,b,c){return '<tr><td><b>'+a+'</b></td><td>'+b+'</td><td>'+c+'</td></tr>'}
  function render(){
    var el=$('#app');
    if(!el)return;
    el.innerHTML=''+
      '<h2>How to Use Production Atlas</h2>'+
      '<p class="lead">Production Atlas is a public work-mapping tool for live-event production. It helps workers find active festivals, see when and where production work clusters, identify the departments each event hires, and research the public companies and labor contacts in the industry.</p>'+
      '<div class="notice"><b>Use it as a public research map:</b> Production Atlas points to publicly available information and planning signals. It does not guarantee work, confirm private vendor lists, or replace direct verification with official event, company, or union sources.</div>'+
      '<h3>Fast workflow</h3>'+
      '<div class="steps">'+
        step('1','Start on the home page','Pick a state and a department, then go straight to upcoming events, employers, or union locals. The next shows are listed below that.')+
        step('2','Browse Events','Search by name, city, venue, or producer, or filter by state, department, promoter, month, and year. Open an event for its dates, place, producer, the employers that cover that state, the union locals listed there, and its sources.')+
        step('3','Check timing in Calendar','Filled dots are show days. Outlined dots are estimated build or strike days. The list under the month names each event.')+
        step('4','Use Map for travel planning','See which shows are near each other. A number on a marker means several events share that spot. Marker placement is approximate.')+
        step('5','Research Employers by department','Filter by department and state, then open the official careers or application page. Keep track with “My application list”, which stays in your browser. These are general routes and may not be tied to a specific event.')+
        step('6','Check Sources, then contribute','Use Sources for public reference links and verify before acting. If you have information that can help fill a gap, submit it on the Contribute page.')+
      '</div>'+
      '<h3>Pages</h3>'+
      '<div class="grid">'+
        card('Home','Find work by state and department, see the next shows, and reach every main page.')+
        card('Events','Upcoming events with public dates, place, producer when known, and the approximate production window. Results show 10 per page. Filters stay in the page address, so you can share or bookmark a search.')+
        card('Calendar','Month and week views of show dates with approximate work windows.')+
        card('Map','Clickable U.S. map of upcoming events for travel planning.')+
        card('Employers','Public companies and vendor contacts in the live-event production industry, organized by the departments they hire in. Department fit is an industry research aid, not confirmation that a company is working a specific festival.')+
        card('Market','Background on how labor providers, production companies, promoters, and unions differ.')+
        card('Sources','Central page for public source links, kept separate so cards, popups, and modals stay focused on work mapping.')+
        card('Contribute','Submit festival research data or feedback on the app. Submissions are reviewed before any information is used.')+
        card('IATSE','How to join IATSE and get union live-event work — the overhire-to-membership path, permit vs. member, and a searchable directory of U.S. locals. Independent research aid; verify details directly with the local.')+
      '</div>'+
      '<p class="section-intro">Additional explanatory and legal pages — including About, How the Data Works, Employer Methodology, the Date &amp; Work Window Disclaimer, and the privacy and terms pages — are linked in the footer.</p>'+
      '<h3>How to read the data labels</h3>'+
      '<div class="tablewrap"><table class="matrix"><thead><tr><th>Label or page</th><th>Meaning</th><th>How to use it</th></tr></thead><tbody>'+
        row('Confirmed event-specific contact','A public record ties the company to that specific event.','Use as a stronger research lead, then verify current status before outreach.')+
        row('General employer listing','A public company, vendor, labor, venue, or organization relevant to the department or market.','Use as a public starting point; do not assume the company is working a specific festival.')+
        row('Approx. work window','A planning estimate around public show dates for possible build, show-call, and strike timing.','Use for rough calendar comparison only; verify actual call dates separately.')+
        row('Public source','A reference link kept on the Sources page.','Use Sources for verification rather than expecting links inside event popups.')+
      '</tbody></table></div>'+
      '<h3>Helping fill gaps</h3>'+
      '<div class="notice"><b>Employer contacts are still being mapped:</b> not every festival is matched to confirmed employer contacts yet. If a festival shows no contacts for your department, treat it as research to complete from current public sources — and if you have information that can help, submit it on the Contribute page.</div>'+
      '<h3>What this tool does not show</h3>'+
      '<div class="tablewrap"><table class="matrix"><thead><tr><th>Not shown</th><th>Reason</th><th>Where it belongs</th></tr></thead><tbody>'+
        row('Private contacts, phone numbers, personal emails','Not appropriate for a public tool.','Private records only.')+
        row('Pay rates, lodging details, referrals, rumors','Sensitive or unverified information can mislead workers or expose private details.','Direct verification only.')+
        row('Raw source links inside popups','Kept on the Sources page so the working views stay focused.','Sources page.')+
      '</tbody></table></div>'+
      '<h3>Outreach discipline</h3>'+
      '<p class="lead">Use neutral public-research language. Example: "I am researching this event. Is there a correct public hiring, vendor, or labor contact path?" Do not claim that a company, vendor, or labor contact is confirmed for an event unless a current public source directly confirms it.</p>'+
      '<div class="notice"><b>Verification:</b> when information is uncertain, treat it as unconfirmed until an official or public source confirms it.</div>';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
