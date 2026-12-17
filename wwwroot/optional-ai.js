(()=>{
  const section=document.getElementById('optional-ai');
  if(!section)return;
  const form=section.querySelector('form'),message=section.querySelector('textarea'),mode=section.querySelector('select'),button=section.querySelector('button'),status=section.querySelector('[role="status"]');
  fetch('/api/features',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(data?.aiEnabled)section.hidden=false}).catch(()=>{});
  form.addEventListener('submit',async event=>{
    event.preventDefault();const text=message.value.trim();if(!text)return;
    button.disabled=true;status.textContent='Preparing an answer…';
    try{
      const response=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,mode:mode.value}),signal:AbortSignal.timeout(35_000)});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'The request could not complete.');
      status.textContent=data.answer||'No answer was returned.';
    }catch(error){status.textContent=error.name==='TimeoutError'?'The request took too long. Please try again.':error.message||'The assistant is unavailable. Contact Christopher directly.'}
    finally{button.disabled=false}
  });
})();
