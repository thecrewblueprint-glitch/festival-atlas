(function(){
  var STORAGE_KEY='atlas-theme';
  var DARK='dark';
  var LIGHT='light';

  function getStoredTheme(){
    try{return localStorage.getItem(STORAGE_KEY)}catch(e){return null}
  }

  function saveTheme(theme){
    try{localStorage.setItem(STORAGE_KEY,theme)}catch(e){}
  }

  function applyTheme(theme){
    var html=document.documentElement;
    if(theme===LIGHT){
      html.setAttribute('data-theme',LIGHT);
    }else{
      html.removeAttribute('data-theme');
    }
  }

  function getCurrentTheme(){
    var stored=getStoredTheme();
    if(stored)return stored;
    return DARK;
  }

  function toggleTheme(){
    var current=getCurrentTheme();
    var next=current===DARK?LIGHT:DARK;
    saveTheme(next);
    applyTheme(next);
    updateToggleButton(next);
  }

  function createToggleButton(){
    var btn=document.createElement('button');
    btn.id='theme-toggle';
    btn.className='theme-toggle';
    btn.type='button';
    btn.setAttribute('aria-label','Light mode');
    btn.setAttribute('title','Toggle theme ('+getCurrentTheme()+')'
    );
    updateToggleButton(getCurrentTheme(),btn);
    btn.addEventListener('click',toggleTheme);
    return btn;
  }

  function updateToggleButton(theme,btn){
    if(!btn)btn=document.getElementById('theme-toggle');
    if(!btn)return;
    btn.textContent=theme===DARK?'☀️':'🌙';
    btn.setAttribute('title','Toggle theme (currently '+theme+')');
    btn.setAttribute('aria-pressed',theme===LIGHT);
  }

  function installToggle(){
    var header=document.querySelector('.site-head-inner');
    if(!header)return;
    if(document.getElementById('theme-toggle'))return;
    var btn=createToggleButton();
    header.insertBefore(btn,header.querySelector('nav'));
  }

  function init(){
    var theme=getCurrentTheme();
    applyTheme(theme);
    if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded',installToggle);
    }else{
      installToggle();
    }
    setTimeout(installToggle,500);
  }

  init();
})();
