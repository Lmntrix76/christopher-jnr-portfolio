(()=>{
  const root=document.getElementById('craft-folio');
  if(!root)return;
  const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches,scrollRaf=0,frame=0,pointerX=0,pointerY=0,suppressClickUntil=0;
  const activeAnimations=new Set();
  const enabled=()=>!paused&&!preference.matches;
  function motion(el,keyframes,options={}){
    if(!enabled()||!el?.animate)return;
    const animation=el.animate(keyframes,{duration:700,easing:'cubic-bezier(.22,1,.36,1)',...options});
    activeAnimations.add(animation);
    animation.finished.then(()=>activeAnimations.delete(animation)).catch(()=>activeAnimations.delete(animation));
    return animation;
  }
  const toggle=q('.motion-toggle');
  function setPaused(value){
    paused=value||preference.matches;root.dataset.motionPaused=String(paused);
    toggle.disabled=preference.matches;
    toggle.setAttribute('aria-label',preference.matches?'Motion reduced by system preference':'Enable decorative animation');
    toggle.setAttribute('aria-pressed',String(!paused));
    toggle.textContent=paused?'Motion off':'Motion on';
    if(paused){activeAnimations.forEach(a=>a.finish());qa('.browser-art,.phone-art,.echo-project,.portrait-slot,.site-demo').forEach(x=>x.style.transform='');q('.project-stage').classList.remove('pointer-on');}
  }
  toggle.addEventListener('click',()=>setPaused(!paused));
  preference.addEventListener?.('change',e=>setPaused(e.matches));
  setPaused(paused);
  document.documentElement.classList.add('motion-ready');
  qa('.hero-line>span').forEach((el,i)=>motion(el,[{transform:'translateY(105%) rotateX(12deg)',opacity:.4},{transform:'translateY(0) rotateX(0)',opacity:1}],{duration:1050,delay:i*120}));
  [q('.hero-person'),q('.hero-copy p'),q('.hero-actions')].forEach((el,i)=>motion(el,[{transform:'translateY(16px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{delay:180+i*110,duration:850}));
  [q('.echo-project'),q('.browser-art'),q('.phone-art')].forEach((el,i)=>motion(el,[{translate:'0 40px',opacity:.15},{translate:'0 0',opacity:1}],{delay:150+i*120,duration:1100}));
  function readScroll(){
    scrollRaf=0;
    const doc=document.documentElement,max=Math.max(1,doc.scrollHeight-innerHeight);
    root.style.setProperty('--scroll',Math.min(1,Math.max(0,scrollY/max)));
    if(!enabled())return;
    const hero=q('.hero').getBoundingClientRect();
    if(hero.bottom>0&&hero.top<innerHeight){
      const shift=Math.max(-40,Math.min(65,-hero.top*.1));
      q('.echo-project').style.transform='translateY('+(-shift*.7)+'px) rotate(-8deg)';
      q('.phone-art').style.transform='translateY('+(shift*.65)+'px) rotate(9deg)';
    }
  }
  window.addEventListener('scroll',()=>{if(!scrollRaf)scrollRaf=requestAnimationFrame(readScroll)},{passive:true});
  window.addEventListener('resize',readScroll,{passive:true});
  readScroll();
  const hero=q('.hero');
  hero.addEventListener('pointermove',e=>{
    if(!enabled()||e.pointerType==='touch')return;
    const rect=hero.getBoundingClientRect();
    hero.style.setProperty('--light-x',e.clientX-rect.left+'px');
    hero.style.setProperty('--light-y',e.clientY-rect.top+'px');
  });
  const stage=q('.project-stage');
  stage.addEventListener('pointermove',e=>{
    if(!enabled()||e.pointerType==='touch')return;
    const rect=stage.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    stage.style.setProperty('--preview-x',x+'px');stage.style.setProperty('--preview-y',y+'px');
    pointerX=x/rect.width-.5;pointerY=y/rect.height-.5;
    stage.classList.add('pointer-on');
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(enabled())q('.site-demo').style.transform='translateY(13px) rotateX('+(-pointerY*5)+'deg) rotateY('+(pointerX*5)+'deg)';});
  });
  stage.addEventListener('pointerleave',()=>{stage.classList.remove('pointer-on');q('.site-demo').style.transform='';});
  qa('.project-index button').forEach(b=>b.addEventListener('click',()=>root.dispatchEvent(new CustomEvent('cf:select-project',{detail:Number(b.dataset.project)}))));
  root.addEventListener('cf:project-changed',e=>{
    qa('.project-index button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.project)===e.detail)));
    motion(q('.project-meta'),[{translate:'0 16px',opacity:.2},{translate:'0 0',opacity:1}],{duration:550});
  });
  let touchStart=null;
  stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button'))touchStart={x:e.clientX,y:e.clientY};});
  stage.addEventListener('pointerup',e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){suppressClickUntil=performance.now()+350;(dx<0?q('#cf-next'):q('#cf-prev')).click();}});
  stage.addEventListener('click',e=>{if(e.target.closest('.site-demo')&&performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();}},true);
  stage.addEventListener('pointercancel',()=>touchStart=null);
  if(typeof IntersectionObserver!=='undefined'){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;
      if(entry.target.matches('.portrait-slot'))motion(entry.target,[{clipPath:'inset(100% 0 0 0)',rotate:'-6deg',translate:'0 20px'},{clipPath:'inset(0 0 0 0)',rotate:'0deg',translate:'0 0'}],{duration:1100});
      else if(entry.target.matches('.project-index'))[...entry.target.children].forEach((el,i)=>motion(el,[{translate:'0 22px',opacity:.2},{translate:'0 0',opacity:1}],{delay:i*90,duration:700}));
      else motion(entry.target,[{clipPath:'inset(0 0 20% 0)',translate:'0 20px',opacity:.3},{clipPath:'inset(0 0 0 0)',translate:'0 0',opacity:1}],{duration:850});
      observer.unobserve(entry.target);
    }},{threshold:.16});
    qa('.portrait-slot,.project-index,.contact h2,.direct-contacts,.service-item,.journey-step').forEach(el=>observer.observe(el));
  }
  // Keep ambient movement quiet while the page is not visible.
  document.addEventListener('visibilitychange',()=>root.classList.toggle('page-hidden',document.hidden));
})();
