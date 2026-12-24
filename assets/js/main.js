// Google Analytics 4: central tracking for every page that loads this shared script.
const gaMeasurementId='G-PTT0KLBYK6';
window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
window.gtag('js',new Date());
window.gtag('config',gaMeasurementId);

let gaScriptRequested=false;

function loadGoogleAnalytics(){
  if(gaScriptRequested||document.querySelector('script[data-smk-ga4]')) return;
  gaScriptRequested=true;
  const gaScript=document.createElement('script');
  gaScript.async=true;
  gaScript.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(gaMeasurementId);
  gaScript.dataset.smkGa4='true';
  document.head.appendChild(gaScript);
}

// Load immediately so outbound clicks are not lost when the browser leaves the page.
// The library remains asynchronous and does not block page rendering.
loadGoogleAnalytics();

// Microsoft Clarity: behavioral analytics for heatmaps and session recordings.
// Loaded asynchronously on every public page that uses this shared script.
const clarityProjectId='z3olg82fyw';

function loadMicrosoftClarity(){
  if(document.querySelector('script[data-smk-clarity]')) return;
  window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
  const clarityScript=document.createElement('script');
  clarityScript.async=true;
  clarityScript.src='https://www.clarity.ms/tag/'+encodeURIComponent(clarityProjectId);
  clarityScript.dataset.smkClarity='true';
  document.head.appendChild(clarityScript);
}

loadMicrosoftClarity();

function trackAnalyticsEvent(eventName,eventParameters){
  loadGoogleAnalytics();
  window.gtag('event',eventName,Object.assign({
    transport_type:'beacon'
  },eventParameters||{}));
}

window.trackAnalyticsEvent=trackAnalyticsEvent;

document.addEventListener('click',(event)=>{
  const link=event.target.closest('a');
  if(!link) return;

  const href=link.getAttribute('href')||'';
  const label=(link.textContent||link.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,100);
  const pagePath=window.location.pathname;

  const isQuoteLink=link.classList.contains('quote-float')||link.hasAttribute('data-selection-support-link')||/get a (free )?quote|get free selection support|request a quote|request selection support|send (motor )?requirements/i.test(label);
  const isWhatsAppLink=href.includes('wa.me/')||link.classList.contains('whatsapp-link')||link.classList.contains('whatsapp-float');

  if(isQuoteLink){
    trackAnalyticsEvent('quote_click',{link_text:label,page_path:pagePath,destination:href});
  }

  if(isWhatsAppLink){
    trackAnalyticsEvent('whatsapp_click',{link_text:label,page_path:pagePath,destination:href});
    return;
  }

  if(/^mailto:/i.test(href)){
    trackAnalyticsEvent('email_click',{link_text:label,page_path:pagePath,destination:href.split('?')[0]});
    return;
  }

  if(/linkedin\.com/i.test(href)){
    trackAnalyticsEvent('linkedin_click',{link_text:label,page_path:pagePath,destination:href});
    return;
  }

  if(/\.pdf(?:$|[?#])/i.test(href)){
    trackAnalyticsEvent('catalog_download',{file_name:href.split('/').pop().split(/[?#]/)[0],link_text:label,page_path:pagePath});
    return;
  }

  if(/(?:^|\/)product-[^/?#]+\.html(?:$|[?#])/i.test(href)){
    const productPage=href.split(/[?#]/)[0];
    const productCard=link.closest('.product-detail');
    const productName=((productCard&&productCard.querySelector('h2')&&productCard.querySelector('h2').textContent)||label||productPage).trim().replace(/\s+/g,' ').slice(0,150);
    const productId=(productPage.match(/product-([^/]+)\.html$/i)||[])[1]||productPage;
    trackAnalyticsEvent('product_detail_click',{product_page:productPage,link_text:label,page_path:pagePath});
    trackAnalyticsEvent('select_item',{item_list_name:'Product Catalog',items:[{item_id:productId,item_name:productName,item_brand:'SMK Transmission',item_category:'Industrial Power Transmission'}]});
  }
});

// Record product detail views using GA4's recommended ecommerce event.
const productPageMatch=window.location.pathname.match(/\/product-([^/]+)\.html$/i);
if(productPageMatch){
  const productHeading=document.querySelector('main h1, main h2, .product-hero h1, .product-hero h2');
  const productName=(productHeading&&productHeading.textContent||document.title).trim().replace(/\s+/g,' ').slice(0,150);
  trackAnalyticsEvent('view_item',{
    page_path:window.location.pathname,
    items:[{
      item_id:productPageMatch[1],
      item_name:productName,
      item_brand:'SMK Transmission',
      item_category:'Industrial Power Transmission'
    }]
  });
}

// Measure genuine form engagement once, without treating an attempted submit as a lead.
document.querySelectorAll('form').forEach((form)=>{
  form.addEventListener('focusin',()=>{
    if(form.dataset.gaFormStarted==='true') return;
    form.dataset.gaFormStarted='true';
    trackAnalyticsEvent('inquiry_form_start',{
      form_id:form.id||'',
      form_name:form.getAttribute('name')||form.id||'website_form',
      page_path:window.location.pathname
    });
  },{once:true});
});

const toggle=document.querySelector('.mobile-toggle');
const menu=document.querySelector('.menu');
if(toggle&&menu){toggle.addEventListener('click',()=>{const isOpen=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(isOpen));});}

// Use one consistent red PDF icon for every navigation catalog link.
const catalogNavIcon='<svg class="catalog-nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1 7V3.5L18.5 9H13ZM8 13h3a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-1v2H8v-5Zm2 1v1h1v-1h-1Zm3-1h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-2v-5Zm2 2h-1v1h1v-1Zm2-2h3v1h-1v1h1v1h-1v2h-2v-5Z"/></svg>';
document.querySelectorAll('.menu a[href$=".pdf"]').forEach((link)=>{
  link.querySelectorAll('svg').forEach((icon)=>icon.remove());
  link.classList.add('catalog-nav-link');
  link.insertAdjacentHTML('afterbegin',catalogNavIcon);
});

const whatsappNumber='8615262579178';
const whatsappGreeting="Hello SMK, I am interested in your gearboxes and electric motors. Could you please recommend a suitable model and provide a quotation? Let us discuss my requirements.";
const whatsappIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.04 3C9.42 3 4.03 8.35 4.03 14.93c0 2.31.67 4.56 1.94 6.49L4 29l7.79-2.04a12.04 12.04 0 0 0 5.76 1.47h.01c6.62 0 12.01-5.35 12.01-11.93A11.86 11.86 0 0 0 16.04 3Zm0 2.02c5.5 0 9.98 4.45 9.98 9.91 0 5.47-4.48 9.92-9.98 9.92-1.86 0-3.67-.51-5.24-1.48l-.38-.23-4.62 1.21 1.23-4.48-.25-.4a9.82 9.82 0 0 1-1.52-5.23c0-5.47 4.48-9.92 9.98-9.92Zm-5.01 4.44c-.25 0-.65.1-.99.47-.34.37-1.3 1.27-1.3 3.09s1.33 3.58 1.52 3.83c.19.25 2.61 3.98 6.32 5.58.88.38 1.57.61 2.11.78.89.28 1.69.24 2.33.15.71-.11 2.18-.89 2.49-1.75.31-.86.31-1.6.22-1.75-.09-.16-.34-.25-.71-.44-.37-.19-2.18-1.08-2.52-1.2-.34-.12-.59-.19-.84.19-.25.37-.96 1.2-1.18 1.45-.22.25-.43.28-.81.09-.37-.19-1.57-.58-2.99-1.84-1.11-.98-1.85-2.2-2.07-2.57-.22-.37-.02-.57.16-.76.17-.17.37-.44.56-.65.19-.22.25-.37.37-.62.12-.25.06-.47-.03-.65-.09-.19-.84-2.01-1.15-2.75-.3-.73-.61-.63-.84-.64h-.72Z"/></svg>';
const quoteIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.5 12 4h6.5a1.5 1.5 0 0 1 1.5 1.5V12l-8.5 8.5-8-8Z"/><circle cx="16.2" cy="7.8" r="1.25"/></svg>';

function ensureFloatingAction(className,ariaLabel,markup){
  let link=document.querySelector('.'+className);
  if(!link){
    link=document.createElement('a');
    link.className=className;
    document.body.appendChild(link);
  }
  link.href='https://wa.me/'+whatsappNumber;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.setAttribute('aria-label',ariaLabel);
  link.innerHTML=markup;
  return link;
}

ensureFloatingAction('quote-float','Get Free Selection Support','<span>Get Free Selection Support</span>'+quoteIcon);

document.querySelectorAll('a[href*="wa.me/"]').forEach((link)=>{
  const whatsappUrl=new URL(link.href);
  if(!whatsappUrl.searchParams.has('text')) whatsappUrl.searchParams.set('text',whatsappGreeting);
  link.href=whatsappUrl.toString();
});


// Accessible back-to-top control shared by every page.
const backToTop=document.createElement('button');
backToTop.className='back-to-top';
backToTop.type='button';
backToTop.setAttribute('aria-label','Back to top');
backToTop.setAttribute('title','Back to top');
backToTop.innerHTML='<span aria-hidden="true">&#8593;</span>';
document.body.appendChild(backToTop);

const updateBackToTop=()=>{
  backToTop.classList.toggle('is-visible',window.scrollY>400);
};
window.addEventListener('scroll',updateBackToTop,{passive:true});
updateBackToTop();
backToTop.addEventListener('click',()=>{
  window.scrollTo({top:0,behavior:'smooth'});
});


function loadDeferredHeroVideo(){
  const video=document.querySelector('.hero-video');
  const source=video&&video.querySelector('source');
  if(!video||!source) return;

  // Keep the 6 MB background video off small screens and reduced-data/reduced-motion devices.
  // The static WebP poster remains visible, preserving the hero layout and conversion copy.
  const smallViewport=window.matchMedia('(max-width: 767px)').matches;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(smallViewport||reducedMotion) return;

  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  const effectiveType=connection&&connection.effectiveType||'';
  if(connection&&connection.saveData) return;
  if(effectiveType==='slow-2g'||effectiveType==='2g') return;

  const startTime=Number(video.dataset.start)||0;
  const endTime=Number(video.dataset.end)||0;
  const playbackRate=Number(video.dataset.playbackRate)||1;
  video.defaultPlaybackRate=playbackRate;
  video.playbackRate=playbackRate;
  const restartHighlight=()=>{
    if(Number.isFinite(video.duration)&&startTime<video.duration){
      video.currentTime=startTime;
    }
  };

  video.addEventListener('loadedmetadata',restartHighlight,{once:true});
  video.addEventListener('timeupdate',()=>{
    if(endTime>startTime&&video.currentTime>=endTime){
      restartHighlight();
      const replay=video.play();
      if(replay&&typeof replay.catch==='function') replay.catch(()=>{});
    }
  });
  video.addEventListener('canplay',()=>video.classList.add('is-ready'),{once:true});

  if(source.dataset.src){
    source.src=source.dataset.src;
    source.removeAttribute('data-src');
  }
  video.load();
  const playPromise=video.play();
  if(playPromise&&typeof playPromise.catch==='function'){
    playPromise.catch(()=>{});
  }
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',loadDeferredHeroVideo,{once:true});
}else{
  loadDeferredHeroVideo();
}

// Keep the RV25 dimensional guide visible at the top of the Knowledge Center.
function addRv25KnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-rv25-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.rv25News='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>October 20, 2026</small><h3>RV25 Worm Gearbox Dimensions: Shaft Size &amp; Mounting Holes</h3><p>Check the RV25 technical drawing, input shaft interface and mounting dimensions before installation or replacement.</p><a class="btn small" href="news-rv25-worm-gearbox-dimensions.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the new KM28 dimensional guide in the Knowledge Center without changing its URL.
function addKm28KnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-km28-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.km28News='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>October 22, 2026</small><h3>KM28B &amp; KM28C Hypoid Gearbox Dimensions</h3><p>Compare ratios, motor flanges and NMRV050 mounting checks before replacement.</p><a class="btn small" href="news-km28b-km28c-hypoid-gearbox-dimensions.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the RV motor-power selection guide in the Knowledge Center.
function addRvMotorPowerKnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-rv-motor-power-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.rvMotorPowerNews='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>October 22, 2026</small><h3>RV25–RV150 Worm Gearbox Motor Power Selection</h3><p>Compare ratio-dependent motor power, output speed and listed torque under the supplied 1400 rpm reference condition.</p><a class="btn small" href="news-rv25-rv150-worm-gearbox-motor-power-selection.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the worm gear reducer motor guide in the Knowledge Center.
function addWormGearReducerMotorKnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-worm-gear-reducer-motor-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.wormGearReducerMotorNews='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>October 27, 2026</small><h3>Worm Gear Reducer Motor: Selection, Specifications &amp; Applications</h3><p>Match speed, torque, ratio, motor power, mounting and operating duty before confirming an RV drive assembly.</p><a class="btn small" href="news-worm-gear-reducer-motor-guide.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}
// Surface the NMRV motor-power selection guide in the Knowledge Center.
function addNmrvMotorPowerKnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-nmrv-motor-power-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.nmrvMotorPowerNews='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>November 2, 2026</small><h3>What Motor Power Is Suitable for an NMRV Gearbox?</h3><p>Review common NMRV motor-power combinations and the ratio, torque and duty checks needed before final selection.</p><a class="btn small" href="news-nmrv-gearbox-motor-power-selection.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the UDL002 speed-variator specification guide in the Knowledge Center.
function addUdl002SpeedVariatorKnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-udl002-speed-variator-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.udl002SpeedVariatorNews='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>November 3, 2026</small><h3>UDL002 0.18 kW Stepless Speed Variator</h3><p>Check the UDL002 ratio, torque, shaft and B5 mounting dimensions before selection or replacement.</p><a class="btn small" href="news-udl002-018kw-stepless-speed-variator.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the UDL005B5 dimension guide in the Knowledge Center.
function addUdl005b5KnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-udl005b5-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.udl005b5News='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>November 4, 2026</small><h3>UDL005B5 Variable Speed Drive Dimensions</h3><p>Check B5 flange, shaft, ratio, torque and 0.25/0.37 kW motor compatibility before replacement.</p><a class="btn small" href="news-udl005b5-variable-speed-drive-dimensions.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Surface the UDL010B5 dimension guide in the Knowledge Center.
function addUdl010b5KnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-udl010b5-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.udl010b5News='true';
  card.innerHTML='<div class="news-thumb">&#9881;</div><div><small>November 5, 2026</small><h3>UDL010B5 Variable Speed Drive Dimensions</h3><p>Check the B5 flange, 19 mm shafts, 1.4–7 ratio, torque and 0.55/0.75 kW motor options.</p><a class="btn small" href="news-udl010b5-variable-speed-drive-dimensions.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Keep the newest published engineering guide first in the Knowledge Center.
function addDrvDoubleReductionKnowledgeCard(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-drv-double-reduction-news]')) return;
  const card=document.createElement('article');
  card.className='news-card';
  card.dataset.drvDoubleReductionNews='true';
  card.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>November 10, 2026</small><h3>How to Select a DRV Double Reduction Worm Gearbox</h3><p>Use the supplied 100:1–900:1 ratio and low-speed reference to start a DRV two-stage gearbox selection.</p><a class="btn small" href="news-drv-double-reduction-worm-gearbox-selection.html">READ GUIDE &rarr;</a></div>';
  grid.prepend(card);
}

// Keep the latest published guides above older dynamically added Knowledge Center cards.
function addLatestKnowledgeCards(){
  const grid=document.querySelector('.news-grid');
  if(!grid) return;

  if(!document.querySelector('[data-worm-selection-news]')){
    const selectionCard=document.createElement('article');
    selectionCard.className='news-card';
    selectionCard.dataset.wormSelectionNews='true';
    selectionCard.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>November 25, 2026</small><h3>Worm Gearbox Selection Checklist: Ratio, Torque &amp; NMRV040 Example</h3><p>Use a practical checklist to confirm ratio, output speed, torque, motor connection and mounting before requesting a worm gearbox quote.</p><a class="btn small" href="blog-worm-gearbox-selection-checklist.html">READ GUIDE &rarr;</a></div>';
    grid.prepend(selectionCard);
  }

  if(!document.querySelector('[data-gh-gv-news]')){
    const ghgvCard=document.createElement('article');
    ghgvCard.className='news-card';
    ghgvCard.dataset.ghGvNews='true';
    ghgvCard.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>November 25, 2026</small><h3>GH vs GV Geared Motor Mounting: Foot &amp; Flange Dimensions</h3><p>Compare GH foot-mounted and GV flange-mounted gear motors, then check the dimensions that matter for a confident replacement.</p><a class="btn small" href="blog-gh-gv-geared-motor-mounting-dimensions.html">READ GUIDE &rarr;</a></div>';
    grid.prepend(ghgvCard);
  }

  if(!document.querySelector('[data-gh-gv-model-news]')){
    const modelCard=document.createElement('article');
    modelCard.className='news-card';
    modelCard.dataset.ghGvModelNews='true';
    modelCard.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>November 25, 2026</small><h3>How to Read a GH/GV Geared Motor Model Number</h3><p>Understand GH/GV model fields, estimate output speed and prepare the details needed for a replacement quote.</p><a class="btn small" href="blog-gh-gv-geared-motor-model-number.html">READ GUIDE &rarr;</a></div>';
    grid.prepend(modelCard);
  }

  if(!document.querySelector('[data-nmrv063-bore-news]')){
    const boreCard=document.createElement('article');
    boreCard.className='news-card';
    boreCard.dataset.nmrv063BoreNews='true';
    boreCard.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>December 1, 2026</small><h3>NMRV Gearbox Output Bore: 25 mm vs 25.4 mm (1 Inch)</h3><p>Check why a 25 mm bore and a 25.4 mm bore require separate confirmation before replacing an NMRV063 gearbox.</p><a class="btn small" href="blog-nmrv063-output-bore-25mm-vs-25-4mm.html">READ GUIDE &rarr;</a></div>';
    grid.prepend(boreCard);
  }

  if(!document.querySelector('[data-website-guide-news]')){
    const websiteGuideCard=document.createElement('article');
    websiteGuideCard.className='news-card';
    websiteGuideCard.dataset.websiteGuideNews='true';
    websiteGuideCard.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>December 1, 2026</small><h3>How to Find the Right Gearbox or Motor on the SMK Website</h3><p>Find the right product family from a model number or machine requirement, then prepare the details needed for a quotation.</p><a class="btn small" href="blog-find-right-gearbox-or-motor.html">READ GUIDE &rarr;</a></div>';
    grid.prepend(websiteGuideCard);
  }
}

// The VF size guide is the newest standard card. Move the existing card after
// legacy cards have been added so it remains the first item in the grid.
function keepVfSizeGuideFirst(){
  const grid=document.querySelector('.news-grid');
  const vfCard=grid?.querySelector('a[href="blog-vf30-vf44-vf49-worm-gearbox-size-guide.html"]')?.closest('.news-card');
  if(grid&&vfCard) grid.prepend(vfCard);
}

// Keep the newest RV30–RV150 selection guide first after all dynamic cards load.
function keepRv30SelectionGuideFirst(){
  const grid=document.querySelector('.news-grid');
  const card=grid?.querySelector('a[href="/blog/rv30-rv150-worm-gearbox-selection-guide/"]')?.closest('.news-card');
  if(grid&&card) grid.prepend(card);
}

// Add the current technical-topic cluster as normal cards at the top of the
// Knowledge Center after legacy cards have been inserted.
function addMotorTopicClusterCards(){
  const grid=document.querySelector('.news-grid');
  if(!grid||document.querySelector('[data-motor-topic-cluster]')) return;
  const cards=[
    ['blog-ac-gear-motor-selection-guide.html','AC Gear Motor: Types, Selection and Applications','Select an AC gearmotor by output speed, torque, motor supply, ratio, mounting and duty.'],
    ['blog-small-worm-gearbox-selection-guide.html','Small Worm Gearbox: Selection, Ratio and Mounting Guide','Check speed, torque, ratio and output interfaces before choosing a compact worm gearbox.'],
    ['blog-2-pole-vs-4-pole-vs-6-pole-motors.html','2-Pole vs 4-Pole vs 6-Pole Motors: Speed & Gearbox Selection','Compare motor pole count, rated speed and gearbox ratio before selecting a geared drive.'],
    ['blog-nema-vs-iec-motor-frame-size-guide.html','NEMA vs IEC Motor Frame Sizes: What to Check Before Replacement','Check shaft, mounting, flange and nameplate details before replacing an industrial motor.'],
    ['blog-gearbox-output-shaft-types.html','Gearbox Output Shaft Types: Hollow Bore, Solid Shaft & Flange','Compare output interfaces and the dimensions that must be confirmed before replacement.']
  ];
  cards.reverse().forEach(function(item){
    const card=document.createElement('article');
    card.className='news-card';
    card.dataset.motorTopicCluster='true';
    card.innerHTML='<div class="news-thumb" aria-hidden="true">&#9881;</div><div><small>December 7, 2026</small><h3>'+item[1]+'</h3><p>'+item[2]+'</p><a class="btn small" href="'+item[0]+'">READ GUIDE &rarr;</a></div>';
    grid.prepend(card);
  });
}

// Sort only after all legacy cards have been inserted, keeping equal dates stable.
function sortKnowledgeCardsByDate(){
  const grid=document.querySelector('.news-grid');
  if(!grid) return;
  const cards=Array.from(grid.children).filter((card)=>card.classList.contains('news-card'));
  const dated=cards.map((card,index)=>{
    const label=card.querySelector('small')?.textContent.trim().replace(/^Updated\s+/i,'')||'';
    const time=Date.parse(label);
    return {card,index,time:Number.isNaN(time)?-Infinity:time};
  });
  dated.sort((a,b)=>b.time-a.time||a.index-b.index);
  dated.forEach(({card})=>grid.appendChild(card));
}

// Match the established blog conversion entry on the RV25 dimensional guide.
function addRv25SelectionCta(){
  if(!location.pathname.endsWith('/news-rv25-worm-gearbox-dimensions.html')) return;
  if(document.querySelector('[data-rv25-selection-cta]')) return;

  const article=document.querySelector('main.content.light');
  if(!article) return;

  const cta=document.createElement('section');
  cta.className='cta article-cta';
  cta.dataset.rv25SelectionCta='true';
  cta.setAttribute('aria-label','RV25 gearbox selection support');
  cta.innerHTML='<div class="container"><div class="cta-copy"><h2>Need Help Selecting a Worm Gearbox?</h2><p>Send the motor power, ratio or output speed, required torque and operating conditions. SMK will check a suitable gearbox configuration.</p></div><div class="cta-actions"><a class="cta-whatsapp" href="https://wa.me/8615262579178?text=Hello%20SMK%2C%20please%20help%20select%20a%20worm%20gearbox." target="_blank" rel="noopener noreferrer">CHAT ON WHATSAPP</a><a class="cta-quote" href="mailto:info@smktrans.com?subject=Worm%20Gearbox%20Selection">EMAIL YOUR REQUIREMENTS</a></div></div>';
  article.insertAdjacentElement('afterend',cta);
}

// Strengthen the RV25 page's dimension-and-replacement topic cluster with real factory context.
function addRv25TechnicalResources(){
  if(!location.pathname.endsWith('/news-rv25-worm-gearbox-dimensions.html')) return;
  const article=document.querySelector('main.content.light .article-body');
  if(!article||document.querySelector('[data-rv25-resources]')) return;

  const resources=document.createElement('section');
  resources.className='article-resources';
  resources.dataset.rv25Resources='true';
  resources.innerHTML='<h2>RV25 Drawing, Mounting and Replacement Resources</h2><p>Use the <a href="news-nmrv-worm-gearbox-sizes-rv25-rv150.html">NMRV RV25–RV150 size guide</a> to compare the RV25 frame with the wider product family. Before installation, confirm the operating orientation with the <a href="news-nmrv-worm-gearbox-mounting-positions.html">NMRV mounting-position guide</a>. For an existing unit, follow the <a href="news-worm-gearbox-replacement-checklist.html">worm gearbox replacement checklist</a> and compare the nameplate, ratio, output interface and motor flange—not the frame size alone.</p><figure class="article-factory-evidence"><img src="assets/images/smk-nmrv-gearbox-assembly-line.webp" width="1200" height="800" loading="lazy" decoding="async" alt="Actual SMK worm gearbox assembly workstations in Jiangsu, China"><figcaption>Actual SMK worm gearbox assembly workstations. Final RV25 configuration is reviewed against the required ratio, interfaces and operating duty.</figcaption></figure>';
  article.append(resources);
}

// Keep the visible KM Series FAQ aligned with its Product and FAQ structured data.
function addHypoidSelectionFaq(){
  if(!location.pathname.endsWith('/product-hypoid-gear-reducer.html')) return;
  const faq=document.querySelector('#hypoid-faq');
  if(!faq||document.querySelector('[data-hypoid-selection-faq]')) return;

  const item=document.createElement('details');
  item.dataset.hypoidSelectionFaq='true';
  item.innerHTML='<summary>What information is needed for KM Series model selection?</summary><p>Provide the application, motor input details, required output speed or ratio, required torque, mounting arrangement, output configuration and operating conditions. SMK can then review the requested configuration.</p>';
  faq.parentElement.querySelector('details:nth-of-type(3)')?.insertAdjacentElement('afterend',item);
}

// Add selection FAQ and conversion support to the existing SWL product page.
function enhanceSwlScrewLiftPage(){
  if(!location.pathname.endsWith('/product-swl-screw-lift-worm-gear.html')) return;
  if(document.querySelector('[data-swl-selection-support]')) return;

  const main=document.querySelector('main');
  const inquiryTab=document.querySelector('[data-tab="inquiry"]');
  const inquiryPanel=document.querySelector('#swl-inquiry');
  document.querySelectorAll('a[href="#swl-inquiry"]').forEach((link)=>{
    link.addEventListener('click',()=>{
      inquiryTab?.click();
      inquiryPanel?.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });
  if(!main) return;
  const support=document.createElement('section');
  support.className='swl-faq';
  support.dataset.swlSelectionSupport='true';
  support.setAttribute('aria-labelledby','swl-faq-title');
  support.innerHTML='<div class="container readable"><h2 id="swl-faq-title">SWL Screw Lift FAQ</h2><details><summary>What information is needed to select an SWL screw lift?</summary><p>Provide static and dynamic load, stroke, lifting speed, duty cycle, input speed and power, screw orientation, mounting method and safety requirements.</p></details><details><summary>What is the listed SWL load range?</summary><p>The listed SWL models cover maximum loads from 9.8 kN to 980 kN. Confirm the selected model and actual operating conditions before ordering.</p></details><details><summary>Should an SWL screw lift be assumed to be self-locking?</summary><p>No. Do not rely on assumed self-locking for personnel or safety-critical lifting; use a suitable brake or independent safety device where required.</p></details><details><summary>What is the difference between JWM and JWB?</summary><p>JWM uses a trapezoidal screw configuration for heavy-load, low-speed and lower-frequency duty. JWB uses a ball screw configuration for higher-speed and higher-frequency duty, subject to the selected model and conditions.</p></details></div>';
  main.insertAdjacentElement('afterend',support);
  const cta=document.createElement('section');
  cta.className='cta';
  cta.setAttribute('aria-label','SWL screw lift selection support');
  cta.innerHTML='<div class="container"><div class="cta-copy"><h2>Need an SWL Screw Lift Configuration Checked?</h2><p>Send the load, stroke, lifting speed, duty, mounting and safety requirements. SMK will review the requested configuration.</p></div><div class="cta-actions"><a class="cta-whatsapp" href="https://wa.me/8615262579178?text=Hello%20SMK%2C%20please%20help%20select%20an%20SWL%20screw%20lift." target="_blank" rel="noopener noreferrer">CHAT ON WHATSAPP</a><a class="cta-quote" href="mailto:info@smktrans.com?subject=SWL%20Screw%20Lift%20Selection">EMAIL YOUR REQUIREMENTS</a></div></div>';
  support.insertAdjacentElement('afterend',cta);
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',addRv25KnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addKm28KnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addRvMotorPowerKnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addWormGearReducerMotorKnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addNmrvMotorPowerKnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addUdl002SpeedVariatorKnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addUdl005b5KnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addUdl010b5KnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addDrvDoubleReductionKnowledgeCard,{once:true});
  document.addEventListener('DOMContentLoaded',addLatestKnowledgeCards,{once:true});
  document.addEventListener('DOMContentLoaded',keepVfSizeGuideFirst,{once:true});
  document.addEventListener('DOMContentLoaded',addMotorTopicClusterCards,{once:true});
  document.addEventListener('DOMContentLoaded',keepRv30SelectionGuideFirst,{once:true});
  document.addEventListener('DOMContentLoaded',sortKnowledgeCardsByDate,{once:true});
  document.addEventListener('DOMContentLoaded',addRv25SelectionCta,{once:true});
  document.addEventListener('DOMContentLoaded',addRv25TechnicalResources,{once:true});
  document.addEventListener('DOMContentLoaded',addHypoidSelectionFaq,{once:true});
  document.addEventListener('DOMContentLoaded',enhanceSwlScrewLiftPage,{once:true});
}else{
  addRv25KnowledgeCard();
  addKm28KnowledgeCard();
  addRvMotorPowerKnowledgeCard();
  addWormGearReducerMotorKnowledgeCard();
  addNmrvMotorPowerKnowledgeCard();
  addUdl002SpeedVariatorKnowledgeCard();
  addUdl005b5KnowledgeCard();
  addUdl010b5KnowledgeCard();
  addDrvDoubleReductionKnowledgeCard();
  addLatestKnowledgeCards();
  keepVfSizeGuideFirst();
  addMotorTopicClusterCards();
  keepRv30SelectionGuideFirst();
  sortKnowledgeCardsByDate();
  addRv25SelectionCta();
  addRv25TechnicalResources();
  addHypoidSelectionFaq();
  enhanceSwlScrewLiftPage();
}
