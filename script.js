document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
  const toggle=document.querySelector('.menu-toggle');
  const nav=document.querySelector('.navigation');
  if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});}
  const form=document.querySelector('#query-form');
  if(form){form.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('button[type="submit"]');const status=document.querySelector('#form-status');button.disabled=true;status.textContent='Sending your enquiry…';try{const response=await fetch('https://formsubmit.co/ajax/hillview.baran@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});const result=await response.json();if(!response.ok||result.success===false)throw new Error(result.message||'We could not send your enquiry. Please try again or call us.');form.reset();status.textContent='Thank you. Your enquiry has been sent to Hill View Finvest.';}catch(error){status.textContent=error.message||'We could not send your enquiry. Please try again or call us.';}finally{button.disabled=false;}});}
});
