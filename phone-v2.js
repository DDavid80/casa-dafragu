// Shared by the Sites and Pages builds. Presentation only.
(() => {
  const phone = matchMedia('(max-width:760px)');
  const screen = window.visualViewport;
  function size() {
    if (!screen || screen.scale !== 1) return;
    const root = document.documentElement.style;
    root.setProperty('--phone-height', screen.height + 'px');
    root.setProperty('--phone-top', screen.offsetTop + 'px');
  }
  screen?.addEventListener('resize',size);
  screen?.addEventListener('scroll',size);
  size();
  let heading;
  function refresh() {
    if (!phone.matches) return;
    const header = document.querySelector('.app-shell .topbar');
    const actions = header?.querySelector('.top-actions');
    if (!actions) { heading=undefined; return; }
    let button = header.querySelector('.phone-tools');
    if (!button) {
      button = document.createElement('button');
      button.type='button'; button.className='phone-tools'; button.textContent='Opzioni';
      button.setAttribute('aria-label','Opzioni di visualizzazione');
      button.setAttribute('aria-expanded','false');
      actions.id ||= 'casa-view-tools'; button.setAttribute('aria-controls',actions.id);
      button.onclick=()=>button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded')!=='true'));
      header.insertBefore(button,actions);
    }
    const next=header.querySelector('h1')?.textContent;
    if (heading && heading!==next) {
      button.setAttribute('aria-expanded','false'); window.scrollTo(0,0);
    }
    heading=next;
  }
  let pending=false;
  function schedule() {
    if(pending || !phone.matches)return;
    pending=true;requestAnimationFrame(()=>{pending=false;refresh()});
  }
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true});
  document.addEventListener('click',event=>{
    if(!phone.matches || !(event.target instanceof Element)) return;
    const card=event.target.closest('.account-card,.patrimony-card');
    if(!card || card.closest('[draggable=true]') || event.target.closest('.account-delete')) return;
    requestAnimationFrame(()=>document.querySelector('.account-detail')?.scrollIntoView({block:'start'}));
  });
  phone.addEventListener('change',schedule); refresh();
})();

/* Password controls: keep the original input, its value and form binding intact. */
(() => {
  const links = new Map();
  function hide(input, button) {
    input.type = 'password';
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label','Mostra password');
    button.title='Mostra password';
    button.querySelector('line').style.display='none';
  }
  function refresh() {
    for(const [input, button] of links) if(!input.isConnected || !button.isConnected) {
      hide(input,button); button.remove(); links.delete(input);
    }
    for(const input of document.querySelectorAll('input[type="password"]')) {
      if(links.has(input)) continue;
      const button=document.createElement('button'); button.type='button';
      button.style.cssText='display:flex;align-items:center;justify-content:center;justify-self:end;margin:2px 0 0 auto;min-width:44px;min-height:44px;padding:4px 8px;border:1px solid currentColor;border-radius:9px;color:inherit;background:transparent;cursor:pointer;';
      button.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>';
      hide(input,button);
      button.onclick=e=>{e.preventDefault();if(input.type==='text')hide(input,button);else{input.type='text';button.setAttribute('aria-pressed','true');button.setAttribute('aria-label','Nascondi password');button.title='Nascondi password';button.querySelector('line').style.display='';}};
      links.set(input,button);input.after(button);
    }
  }
  const hideAll=()=>links.forEach((b,i)=>hide(i,b));
  document.addEventListener('submit',hideAll,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hideAll()});
  window.addEventListener('pagehide',hideAll);
  new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true});
  refresh();
})();
