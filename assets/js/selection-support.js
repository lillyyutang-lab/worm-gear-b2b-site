// Only explicit selection-support forms use the relaxed, optional quantity flow.
document.querySelectorAll('form[data-selection-support]').forEach((form)=>{
  form.addEventListener('submit',async(event)=>{
    event.preventDefault();
    if(form.dataset.sending==='true'||!form.reportValidity()) return;
    const button=form.querySelector('button[type="submit"]');
    const status=form.querySelector('[role="status"]');
    const label=button.textContent;
    const data=Object.fromEntries(new FormData(form).entries());
    data.requestType='selection_support';
    data.sourcePage=location.pathname;
    form.dataset.sending='true';
    form.setAttribute('aria-busy','true');
    button.disabled=true;
    button.textContent='Sending...';
    status.className='form-status';
    status.textContent='Sending your selection request...';
    try{
      const response=await fetch('/api/send-inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok||result.success!==true) throw new Error('send_failed');
      if(typeof window.trackAnalyticsEvent==='function') window.trackAnalyticsEvent('generate_lead',{form_id:form.id,form_name:form.id,product:form.elements.product.value,method:'selection_support_form',page_path:location.pathname});
      form.reset();
      status.className='form-status success';
      status.textContent='Thank you. Your request has been sent. You can email photos or drawings to info@smktrans.com.';
    }catch(error){
      if(typeof window.trackAnalyticsEvent==='function') window.trackAnalyticsEvent('inquiry_form_error',{form_id:form.id,page_path:location.pathname});
      status.className='form-status error';
      status.textContent='Your request could not be sent. Please try again or email info@smktrans.com. Your entries have been kept.';
    }finally{
      delete form.dataset.sending;
      form.removeAttribute('aria-busy');
      button.disabled=false;
      button.textContent=label;
    }
  });
});
