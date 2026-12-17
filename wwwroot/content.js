(()=>{
  const root=document.getElementById('craft-folio');
  const q=s=>root.querySelector(s);
  const screens=[
    [['Homepage','assets/strangers-coffee.jpg'],['Menu','assets/strangers-menu.jpg'],['Gallery','assets/strangers-gallery.jpg']],
    [['Homepage','assets/bean-hunters.jpg'],['Menu','assets/bean-menu.jpg'],['Gallery','assets/bean-gallery.jpg']],
    [['Homepage','assets/mmc-projects.jpg'],['Services','assets/mmc-services.jpg'],['Project showcase','assets/mmc-case-studies.jpg']]
  ];
  const titles=['Strangers Coffee','Bean Hunters','MMC Projects'];let project=0,screen=0;
  const thumbnails=q('.screen-thumbnails');
  function selectScreen(i){
    screen=i;const [label,src]=screens[project][screen];
    const image=q('#cf-project-image');
    image.src=src;image.alt=titles[project]+' — '+label+' screenshot';
    [...thumbnails.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===screen)));
    q('.shot-count').textContent='SCREEN '+(screen+1)+' OF 3 / '+titles[project].toUpperCase()+' / '+label.toUpperCase();
    if(root.dataset.motionPaused!=='true'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&image.animate)image.animate([{opacity:.4,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  function showScreens(){
    thumbnails.replaceChildren();
    screens[project].forEach(([label,src],i)=>{const b=document.createElement('button');b.type='button';b.className='cursor-interaction';b.setAttribute('aria-label','View '+titles[project]+' '+label+' screenshot');const img=document.createElement('img');img.src=src;img.alt='';img.width=1348;img.height=926;const caption=document.createElement('span');caption.className='caption';const name=document.createElement('span');name.textContent=label;const arrow=document.createElement('span');arrow.textContent='↗';caption.append(name,arrow);b.append(img,caption);b.onclick=()=>selectScreen(i);thumbnails.append(b)});
    selectScreen(0);
  }
  root.addEventListener('cf:project-changed',e=>{project=e.detail;showScreens()});
  showScreens();
  // Native details elements retain their semantics and work without JavaScript.
  root.querySelectorAll('.faq-list details').forEach(details=>details.addEventListener('toggle',()=>{if(!details.open)return;root.querySelectorAll('.faq-list details').forEach(other=>{if(other!==details)other.open=false})}));
})();
