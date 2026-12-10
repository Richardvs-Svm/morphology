'use strict';

// Este archivo solo controla el menú, la búsqueda y el historial.
// Los títulos y las tarjetas se editan directamente en index.html.
// Para añadir una tarjeta a un tema existente NO hace falta modificar JavaScript.
const topicLinks = [...document.querySelectorAll('.topic-select')];
const topicPanels = [...document.querySelectorAll('.topic-panel')];
const search = document.querySelector('#topic-search');
const sidebar = document.querySelector('.course-sidebar');
const menuToggle = document.querySelector('.menu-toggle');
const main = document.querySelector('#topic-content');
const previous = document.querySelector('[data-step="-1"]');
const next = document.querySelector('[data-step="1"]');
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let selected = topicLinks[0].dataset.topic;

function visibleLinks(){return topicLinks.filter(link=>!link.hidden);}
function updatePagination(){
  const shown = visibleLinks();
  const position = shown.findIndex(link=>link.dataset.topic===selected);
  previous.disabled = position<=0;
  next.disabled = position<0||position>=shown.length-1;
}
function closeMenu(){sidebar.classList.remove('menu-open');menuToggle.setAttribute('aria-expanded','false');menuToggle.textContent='Menú de temas';}

// El fragmento #tema-01 permite guardar y compartir el tema seleccionado.
// pushState conserva Atrás/Adelante cuando se navega entre temas.
function activate(id,{historyMode=null,focus=false}={}){
  if(!topicPanels.some(panel=>panel.id===id))return;
  selected=id;
  topicPanels.forEach(panel=>{panel.hidden=panel.id!==id;});
  topicLinks.forEach(link=>{if(link.dataset.topic===id)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  if(historyMode&&location.hash!=='#'+id)history[historyMode+'State'](null,'','#'+id);
  updatePagination();
  if(focus){
    closeMenu();
    main.focus({preventScroll:true});
    if(matchMedia('(max-width:760px)').matches)main.scrollIntoView({block:'start',behavior:'instant'});
  }
}
function readHash(){
  const match=location.hash.match(/^#tema-(\d{1,2})$/);
  const id=match?'tema-'+String(Number(match[1])).padStart(2,'0'):topicLinks[0].dataset.topic;
  return topicPanels.some(panel=>panel.id===id)?id:topicLinks[0].dataset.topic;
}
activate(readHash());
for(const link of topicLinks)link.addEventListener('click',event=>{event.preventDefault();activate(link.dataset.topic,{historyMode:'push',focus:true});});

// Búsqueda sin distinción de acentos. Solo filtra el índice; las tarjetas
// conservan sus enlaces normales a las páginas y actividades independientes.
search.addEventListener('input',()=>{
  const query=normalize(search.value.trim());
  topicLinks.forEach(link=>{link.hidden=!normalize(link.textContent+' '+Number(link.dataset.topic.slice(-2))).includes(query);});
  const shown=visibleLinks();
  document.querySelector('.no-results').hidden=shown.length>0;
  document.querySelector('.search-status').textContent=`${shown.length} ${shown.length===1?'tema encontrado':'temas encontrados'}`;
  if(shown.length&&!shown.some(link=>link.dataset.topic===selected))activate(shown[0].dataset.topic,{historyMode:'replace'});
  else updatePagination();
});
document.querySelector('.clear-search').addEventListener('click',()=>{search.value='';search.dispatchEvent(new Event('input'));search.focus();});
menuToggle.addEventListener('click',()=>{
  const open=menuToggle.getAttribute('aria-expanded')!=='true';
  menuToggle.setAttribute('aria-expanded',String(open));
  menuToggle.textContent=open?'Cerrar temas':'Menú de temas';
  sidebar.classList.toggle('menu-open',open);
});
for(const button of [previous,next])button.addEventListener('click',()=>{
  const shown=visibleLinks();
  const position=shown.findIndex(link=>link.dataset.topic===selected);
  const target=shown[position+Number(button.dataset.step)];
  if(target)activate(target.dataset.topic,{historyMode:'push',focus:true});
});
function restoreFromHistory(){
  // Un tema guardado en el historial puede estar oculto por una búsqueda.
  // Se limpia el filtro para que el índice siga mostrando la selección.
  if(search.value){search.value='';topicLinks.forEach(link=>{link.hidden=false;});document.querySelector('.no-results').hidden=true;document.querySelector('.search-status').textContent='';}
  activate(readHash());
}
window.addEventListener('popstate',restoreFromHistory);
window.addEventListener('hashchange',restoreFromHistory);
