"use strict";
(()=>{
  const search=document.querySelector('#directory-search');
  const country=document.querySelector('#region-filter');
  const results=document.querySelector('#directory-results');
  const status=document.querySelector('#directory-status');
  const panel=document.querySelector('#directory-map-panel');
  const title=document.querySelector('#map-title');
  const note=document.querySelector('#map-note');
  const mapEl=document.querySelector('#heritage-map');
  const gymForm=document.querySelector('#venue');
  const gymResult=document.querySelector('#gym-result');
  if(!search||!country||!results||!status||!panel) return;

  let locations=[];
  let map,marker;

  function openMap(item){
    panel.hidden=false;
    title.textContent=`${item.name} — ${item.city}, ${item.country}`;
    note.textContent=item.mapNote||'Please verify the exact training address with the gym before visiting.';
    if(window.L){
      if(!map){
        map=L.map(mapEl);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
          maxZoom:19,
          attribution:'&copy; OpenStreetMap contributors'
        }).addTo(map);
      }
      map.invalidateSize();
      map.setView([item.lat,item.lng],12);
      if(marker) marker.remove();
      marker=L.marker([item.lat,item.lng]).addTo(map).bindPopup(`<strong>${item.name}</strong><br>${item.city}, ${item.country}`);
      marker.openPopup();
    }else{
      mapEl.textContent=`Map service unavailable. ${item.city}, ${item.country}`;
    }
    panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth', block:'nearest'});
  }

  function card(item){
    const article=document.createElement('article');
    article.className='directory-card directory-gym-card';

    const details=document.createElement('div');
    details.className='directory-card-copy';
    details.innerHTML=`
      <p class="directory-type">${item.type}</p>
      <h3>${item.name}</h3>
      <p class="directory-place">${item.city}, ${item.country}</p>
      <p class="directory-summary">${item.summary||''}</p>
      <p class="directory-source">Source: <a href="${item.sourceUrl}" target="_blank" rel="noreferrer">${item.sourceLabel||'Website'} ↗</a></p>
    `;

    const actions=document.createElement('div');
    actions.className='directory-actions';

    const visit=document.createElement('a');
    visit.className='secondary';
    visit.href=item.sourceUrl;
    visit.target='_blank';
    visit.rel='noreferrer';
    visit.textContent='Visit source ↗';

    const mapButton=document.createElement('button');
    mapButton.type='button';
    mapButton.className='btn';
    mapButton.textContent='View map →';
    mapButton.addEventListener('click',()=>openMap(item));

    actions.append(visit,mapButton);
    article.append(details,actions);
    return article;
  }

  function render(){
    const q=search.value.trim().toLowerCase();
    const filtered=locations.filter(x=>{
      const haystack=`${x.name} ${x.city} ${x.country} ${x.type} ${x.summary||''}`.toLowerCase();
      return (country.value==='all'||x.country===country.value) && haystack.includes(q);
    });

    results.replaceChildren();
    status.textContent=`${filtered.length} public listing${filtered.length===1?'':'s'} found • Click “View map” for a location reference.`;
    filtered.forEach(x=>results.append(card(x)));

    if(!filtered.length){
      const p=document.createElement('p');
      p.className='directory-note';
      p.textContent='No gyms matched your search. Try another city, country, or add your gym below for review.';
      results.append(p);
    }
  }

  search.addEventListener('input',render);
  country.addEventListener('change',render);
  document.querySelector('#map-close')?.addEventListener('click',()=>{panel.hidden=true;});

  fetch('locations.json').then(r=>{
    if(!r.ok) throw Error('Directory unavailable');
    return r.json();
  }).then(data=>{
    locations=data.locations||[];
    [...new Set(locations.map(x=>x.country))].sort().forEach(c=>{
      const opt=document.createElement('option');
      opt.value=c; opt.textContent=c;
      country.append(opt);
    });
    render();
  }).catch(()=>{
    status.textContent='Gym directory could not be loaded. Please open the site through its deployed web server.';
  });

  function download(obj,name){
    const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url; a.download=name; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  }

  if(gymForm){
    gymForm.addEventListener('submit',e=>{
      e.preventDefault();
      if(!gymForm.reportValidity()) return;
      const data=Object.fromEntries(new FormData(gymForm));
      data.kind='gym-submission';
      data.status='pending-owner-review';
      data.createdAt=new Date().toISOString();
      download(data,'burma-lethwei-gym-submission.json');
      if(gymResult){
        gymResult.textContent='Your gym submission draft was downloaded. Review fee and publication are still handled manually after your approval.';
      }
      gymForm.reset();
    });
  }
})();
