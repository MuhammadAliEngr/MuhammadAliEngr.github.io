'use strict';
const search = document.querySelector('#search');
document.addEventListener('keydown', e => {
  if(e.key==='/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey){e.preventDefault();search.focus();}
});
const grid = document.querySelector('.project-grid');
if(grid){
  const cards = [...grid.querySelectorAll('.project-card')];
  const categories = [...document.querySelectorAll('[data-category]')].filter(x=>x.tagName==='BUTTON');
  const checks = [...document.querySelectorAll('input[name="tool"]')];
  const params = new URLSearchParams(location.search);
  let category = params.get('category') || 'all';
  if(!categories.some(x=>x.dataset.category===category)) category='all';
  search.value = params.get('q') || '';
  checks.forEach(c=>c.checked=params.getAll('tool').includes(c.value));
  const sort = document.querySelector('#sort');
  if(params.get('sort')==='az') sort.value='az';
  const chips = document.querySelector('#active-filters');
  function update(sync=true){
    const query=search.value.toLowerCase().trim();
    const selected=checks.filter(c=>c.checked).map(c=>c.value);
    let count=0;
    cards.forEach(card=>{
      const tags=JSON.parse(card.dataset.tools);
      const visible=(category==='all'||card.dataset.category===category)&&selected.every(t=>tags.includes(t))&&query.split(/\s+/).every(word=>card.dataset.search.includes(word));
      card.hidden=!visible;if(visible)count++;
    });
    categories.forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
    const ordered=sort.value==='az'?[...cards].sort((a,b)=>a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent)):cards;
    ordered.forEach(c=>grid.append(c));
    document.querySelector('#result-count').textContent=count+' project'+(count===1?'':'s');
    document.querySelector('#category-label').textContent=category==='all'?'All disciplines':category;
    document.querySelector('#empty').hidden=count!==0;
    chips.replaceChildren();
    function chip(label,remove){const b=document.createElement('button');b.type='button';b.textContent=label+' ×';b.setAttribute('aria-label','Remove filter: '+label);b.onclick=remove;chips.append(b);}
    if(category!=='all')chip(category,()=>{category='all';update();});
    selected.forEach(t=>chip(t,()=>{checks.find(c=>c.value===t).checked=false;update();}));
    if(sync){const p=new URLSearchParams();if(search.value.trim())p.set('q',search.value.trim());if(category!=='all')p.set('category',category);selected.forEach(t=>p.append('tool',t));if(sort.value==='az')p.set('sort','az');history.replaceState(null,'',location.pathname+(p.size?'?'+p.toString():''));}
  }
  search.addEventListener('input',()=>update());
  search.form.addEventListener('submit',e=>{e.preventDefault();update();});
  categories.forEach(b=>b.onclick=()=>{category=b.dataset.category;update();});
  checks.forEach(c=>c.onchange=()=>update());sort.onchange=()=>update();
  function reset(){search.value='';category='all';checks.forEach(c=>c.checked=false);sort.value='featured';update();}
  document.querySelector('#clear').onclick=reset;document.querySelector('#empty-reset').onclick=reset;
  document.querySelector('#filter-toggle').onclick=e=>{const open=document.querySelector('#filters').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));if(open)document.querySelector('#filters').scrollIntoView({behavior:'auto'});};
  document.querySelector("#filter-close").onclick=()=>{document.querySelector("#filters").classList.remove("open");document.querySelector("#filter-toggle").setAttribute("aria-expanded","false");document.querySelector("#filter-toggle").focus();};
  update(false);
}
