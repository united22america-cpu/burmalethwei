"use strict";
const locations=[{name:"Yangon",lat:16.8409,lng:96.1735,country:"Myanmar"},{name:"Mandalay",lat:21.9588,lng:96.0891,country:"Myanmar"}];
const region=document.querySelector("#region-filter"),results=document.querySelector("#directory-results"),mapEl=document.querySelector("#heritage-map");
const map=window.L?L.map(mapEl).setView([19.4,96.2],6):null;
if(map)L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap contributors"}).addTo(map);else mapEl.textContent="Map service unavailable. City information is listed below.";
const layer=map?L.layerGroup().addTo(map):null;
function renderDirectory(){const chosen=locations.filter(x=>region.value==="all"||x.name===region.value);if(layer)layer.clearLayers();results.replaceChildren();for(const item of chosen){const card=document.createElement("article");card.className="directory-card";const h=document.createElement("h3");h.textContent=item.name+", "+item.country;const p=document.createElement("p");p.textContent="Heritage city • venue records pending review";card.append(h,p);results.append(card);if(layer){const marker=L.marker([item.lat,item.lng]).addTo(layer);marker.bindPopup(item.name+" — city reference point");}}if(map&&chosen.length===1)map.setView([chosen[0].lat,chosen[0].lng],11);else if(map)map.setView([19.4,96.2],6);}
region.addEventListener("change",renderDirectory);document.querySelector("#map-reset").addEventListener("click",()=>{region.value="all";renderDirectory();});renderDirectory();
