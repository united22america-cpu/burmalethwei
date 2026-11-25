(()=>{'use strict';
// Keep the existing gallery links, metadata and event handlers. Only swap artwork.
const chapters=document.getElementById('chapters');
if(chapters) fetch('gallery-covers.json').then(r=>{if(!r.ok) throw Error('cover data'); return r.json();}).then(covers=>{
  function refresh(){
    const imgs=Array.from(chapters.querySelectorAll('img'));
    imgs.slice(0,covers.length).forEach((img,i)=>{
      if(img.dataset.v5Cover) return;
      img.dataset.v5Cover='true';
      img.classList.add('v5-gallery-cover');
      img.removeAttribute('srcset'); img.removeAttribute('sizes');
      img.src=covers[i].src;
      img.alt=['Illustration of Burmese royal courts','Illustration of regional sporting history','Illustration of traditional music','Illustration of a community pavilion'][i];
      const next=new Image(); next.onload=()=>{ if(img.isConnected) img.src=next.src; }; next.src=covers[i].remote;
    });
  }
  new MutationObserver(refresh).observe(chapters,{childList:true,subtree:true});
  refresh();
}).catch(()=>{});

for(const img of document.querySelectorAll('img[data-fallback]')){
  function fallback(){
    if(img.dataset.fallback){
      img.src=img.dataset.fallback; delete img.dataset.fallback;
      const caption=document.querySelector('.v5-credit');
      if(caption) caption.textContent='Local concept illustration shown because the external image could not load.';
    }
  }
  img.addEventListener('error',fallback);
  if(img.complete && !img.naturalWidth) fallback();
}

function download(obj,name){
  const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}

const record=document.getElementById('archive-submission');
if(record) record.addEventListener('submit',e=>{
  e.preventDefault();
  if(!record.reportValidity()) return;
  const d=Object.fromEntries(new FormData(record));
  download({...d,kind:'cultural-record',status:'draft-not-submitted',createdAt:new Date().toISOString()},'burma-lethwei-archive-review.json');
  const fb=document.getElementById('archive-feedback');
  if(fb) fb.textContent='Archive submission draft downloaded. Review it and send it through your preferred contact method.';
});

const support=document.getElementById('archive-support');
if(support) support.addEventListener('submit',e=>{
  e.preventDefault();
  if(!support.reportValidity()) return;
  const d=Object.fromEntries(new FormData(support));
  d.kind='donation-request'; d.status='pending-manual-follow-up'; d.createdAt=new Date().toISOString();
  d.certificateEligible = Number(d.amount||0) >= 10 && d.currency==='USD';
  download(d,'burma-lethwei-donation-request.json');
  const fb=document.getElementById('support-feedback');
  if(fb) fb.textContent = d.certificateEligible ? 'Donation request prepared. This amount qualifies for a named certificate of appreciation once completed.' : 'Donation request prepared. Thank you for supporting the archive.';
});

for(const btn of document.querySelectorAll('.v6-amount-btn')){
  btn.addEventListener('click',()=>{
    const input=document.querySelector('#archive-support input[name="amount"]');
    if(input) input.value=btn.dataset.amount||'';
  });
}
})();
