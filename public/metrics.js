(() => {
  'use strict';
  const ID = 'G-DT9Z1BP8S3', KEY = 'raffafe.analytics-consent.v1';
  const origin = 'https://raffafe.com.br';
  const allowed = new Set(['catalog_checkout_click','catalog_contact_click']);
  const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  const publicPage = () => !/^\/(admin(?:\/|$)|reset-password(?:\/|$))/i.test(location.pathname);
  const production = /^(www\.)?raffafe\.com\.br$/i.test(location.hostname);
  const fixed = new Set(['/','/loja','/atividades','/janeiro','/fevereiro','/dezembro','/volta-as-aulas','/educacao-infantil','/anos-iniciais']);
  const months = new Set(['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']);
  function route(){
    const path = location.pathname.replace(/\/$/,'') || '/';
    if(fixed.has(path)) return path;
    if(/^\/produto\/[^/]+$/.test(path)) return '/produto';
    if(/^\/loja\/[^/]+$/.test(path)) return months.has(path.split('/').pop()) ? path : '/loja/categoria';
    return '/outra-pagina';
  }
  function referrer(){
    try {
      const u=new URL(document.referrer), h=u.hostname.toLowerCase();
      if(h===location.hostname || h==='raffafe.com.br' || h==='www.raffafe.com.br') return origin+'/';
      if(/(^|\.)(facebook\.com|instagram\.com|pinterest\.com|pinterest\.pt|pinterest\.com\.br|tiktok\.com|youtube\.com|google\.com|google\.pt|google\.com\.br)$/.test(h)) return 'https://'+h+'/';
    } catch {}
    return '';
  }
  const read=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
  const save=v=>{try{localStorage.setItem(KEY,v)}catch{}};
  function clearCookies(){
    document.cookie.split(';').map(s=>s.split('=')[0].trim()).filter(n=>n==='_ga'||/^_ga_[A-Z0-9]+$/i.test(n)).forEach(n=>{
      for(const suffix of ['', '; Domain=raffafe.com.br', '; Domain=.raffafe.com.br']) document.cookie=n+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+suffix;
    });
  }
  window['ga-disable-'+ID]=true;
  if(!publicPage()) return;
  let consent=read(),started=false,lastPath='';
  function payload(){return {send_to:ID,page_location:origin+route(),page_referrer:referrer(),page_title:'Raffafe.arte'};}
  function accountPage(){
    if(!publicPage()){
      window['ga-disable-'+ID]=true;lastPath='';
      return;
    }
    if(!started||consent!=='yes'||!production)return;
    const path=route();
    if(path===lastPath)return;
    window['ga-disable-'+ID]=false;
    lastPath=path;
    window.gtag('event','page_view',payload());
  }
  function enable(){
    if(started||consent!=='yes'||!publicPage()||!production)return;
    started=true;window['ga-disable-'+ID]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',denied);
    window.gtag('consent','update',{...denied,analytics_storage:'granted'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:origin+route(),page_referrer:referrer(),page_title:'Raffafe.arte'});
    accountPage();
    const s=document.createElement('script');s.async=true;s.referrerPolicy='no-referrer';
    s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(s);
  }
  document.addEventListener('click',e=>{
    if(consent!=='yes'||!started||!publicPage()) return;
    const a=e.target instanceof Element && e.target.closest('a[data-metric]');
    const name=a&&a.getAttribute('data-metric');
    if(allowed.has(name))window.gtag('event',name,payload());
  },true);
  // SPA history: manual page views on known public route groups. No URL queries,
  // user input, full product slug, message, or destination URL is sent.
  for(const name of ['pushState','replaceState']){
    const original=history[name];
    history[name]=function(){const result=original.apply(this,arguments);accountPage();return result;};
  }
  window.addEventListener('popstate',accountPage);
  const container=document.createElement('aside');
  container.setAttribute('aria-label','Preferências de cookies');
  container.style.cssText='position:fixed;bottom:1rem;right:1rem;left:auto;max-width:min(26rem,calc(100vw - 2rem));z-index:1000;padding:0.75rem;background:#fff;color:#2f2a28;border:1px solid #bbb;border-radius:0.75rem;box-shadow:0 2px 12px #0002;font:inherit;';
  function button(label,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.style.cssText='display:inline-block;margin:0.25rem 0.4rem 0.25rem 0;padding:0.4rem 0.75rem;border:1px solid #5b514a;border-radius:0.4rem;background:#fff;color:#302821;font:inherit;cursor:pointer;';
    b.addEventListener('click',fn);container.appendChild(b);
  }
  function select(value){
    const wasStarted=started;consent=value;save(value);
    if(value==='yes'){enable();render(false);return;}
    window['ga-disable-'+ID]=true;
    clearCookies();
    if(wasStarted){location.reload();return;}
    render(false);
  }
  function render(expand){
    container.replaceChildren();
    if(!expand){button('Preferências de cookies',()=>render(true));return;}
    const p=document.createElement('p');
    p.textContent='Com sua autorização, usamos Google Analytics para medir visitas e cliques nos botões de compra ou contato. Não coletamos conteúdo de mensagens, buscas ou formulários. Recusar não altera o acesso ao site.';
    p.style.margin='0 0 0.5rem';container.appendChild(p);
    button('Aceitar estatísticas',()=>select('yes'));
    button('Recusar estatísticas',()=>select('no'));
  }
  document.body.appendChild(container);
  if(consent==='yes')enable();else clearCookies();
  render(consent!=='yes'&&consent!=='no');
})();
