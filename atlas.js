(()=>{
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const main=$('#portada'),blog=!!$('#storiesA')&&!main,mapUrl='/#v=winner';
const data=JSON.parse($('#storiesA')?.textContent||'{}');
const newsletter=data.boletin??!!$('header.site a[href$="boletin/"]');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const icons={map:'M3 5 9 3 15 5 21 3V19L15 21 9 19 3 21ZM9 3V19M15 5V21',mail:'M2 5H22V19H2ZM2 6 12 13 22 6',menu:'M3 6H21M3 12H21M3 18H16',home:'M3 11 12 3 21 11V21H14V14H10V21H3Z',post:'M4 3H20V21H4ZM8 8H16M8 12H16M8 16H13',find:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16 21 21',cross:'M5 5 19 19M5 19 19 5',arrow:'M3 12H21M14 5 21 12 14 19',pin:'M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10Z'};
const icon=k=>`<svg viewBox="0 0 24 24" class="ai" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const link=(href,label,cl='')=>{
 if(!newsletter&&href==='/boletin/')return '';
 const tab=main&&({'/#v=winner':'mapa','/#panel=congreso':'congreso','/#panel=descubre':'descubre'})[href];
 return `<a href="${esc(href)}" class="${cl}" ${tab?`data-tab="${tab}"`:''}>${label}</a>`
};
const btn=(href,label)=>link(href,label+icon('arrow'),'atlasBtn');
const more=(label='Menú',k='todo')=>`<button data-menu="${k}" aria-label="${label}">${k==='todo'?icon('menu'):''}<span>${label}</span>${k==='cortes'?' ⌄':''}</button>`;
const groups=[
 ['Actualidad',[['Inicio','/'],['Análisis · Blog','/analisis/'],['Boletín semanal','/boletin/'],['Elecciones 2027','/elecciones-2027/'],['La noche en vídeo','/la-noche/'],['RSS de Análisis','/analisis/feed.xml']]],
 ['Resultados y mapas',[['Municipios y provincias','/resultados/'],['Buscar municipio o calle','/?pueblo'],['Mapa de ganadores',mapUrl],['Cambios desde 2023','/#v=change'],['Comparar 2023 y 2026','/#v=compare'],['Participación','/#v=turnout'],['Burbujas por votos','/#v=bubbles'],['Voto por partido','/#v=p:PP']]],
 ['Cortes y partidos',[['Congreso · Diputados','/cortes/'],['Senado · Senadores','/senadores/'],['Partidos','/partidos/'],['Escaños y votos en el mapa','/#panel=congreso'],['Mapa del Senado','/#v=senate'],['Calculadora de pactos','/#panel=pactos'],['Mesa del Congreso','/#panel=mesa']]],
 ['Herramientas',[['Descubre todo','/#panel=descubre'],['Rankings municipales','/#panel=destacados'],['Campo y ciudad','/#panel=campo'],['Edad y voto','/#panel=edad'],['Imágenes para redes','/#panel=imagenes'],['Pueblo espejo','/#v=mirror'],['Último escaño','/#v=seat']]],
 ['Más mapas',[['Margen de victoria','/#v=margin'],['Segundo partido','/#v=second'],['Abstención frente al ganador','/#v=abst'],['Fragmentación','/#v=frag'],['Blanco y nulo','/#v=blank'],['Feudos','/#v=strong:PP'],['Sorpasso','/#v=sorpasso:PSOE%7CPP'],['Subidas y bajadas','/#v=swing:PP'],['Giro del voto','/#v=giro:PSOE%7CPP'],['Cambio de participación','/#v=turnchg']]],
 ['El proyecto',[['Cómo funciona y fuentes','/como-funciona/'],['Quiénes somos','/quienes-somos/'],['Contacto','/contacto/'],['Privacidad','/privacidad/'],['Aviso legal','/aviso-legal/'],['Síguenos en X','https://x.com/quevotamipueblo'],['Apóyanos en Patreon','https://www.patreon.com/quevotamipueblo']]]
];
icons.cortes='M2 9 12 3 22 9ZM3 21H21M5 18V12M10 18V12M14 18V12M19 18V12';
const path=location.pathname.replace(/index\.html$/,''),courts=/^\/(cortes|diputados|senadores|partidos)\//.test(path);
const navItem=(url,k,t,on)=>link(url,icon(k)+`<span>${t}</span>`,on?'sel':'');
const head=`<header class="atlasHead"><div class="atlasWrap">
 ${link('/','<img width="28" height="37" src="/brand/symbol-negative.svg" alt="">Qué vota mi pueblo','atlasLogo')}
 <nav>${link('/','Inicio',main?'sel':'')}${link('/analisis/','Análisis',path.startsWith('/analisis/')?'sel':'')}${navItem(mapUrl,'map','Mapa y resultados',path.startsWith('/resultados/'))}${navItem('/cortes/','cortes','Cortes',courts)}${link('/elecciones-2027/','Elecciones 2027',path.startsWith('/elecciones-2027/')?'sel':'')}</nav>
 <div class="actionsA">${link('/boletin/',icon('mail')+'Boletín','atlasBtn')}${more()}</div></div></header>`;
const dock=`<nav class="atlasDock">${navItem('/','home','Inicio',main)}${navItem('/analisis/','post','Análisis',path.startsWith('/analisis/'))}${navItem(mapUrl,'map','Mapa',path.startsWith('/resultados/'))}${navItem('/cortes/','cortes','Cortes',courts)}${more()}</nav>`;
const mail=newsletter?`<div class="atlasMail">${icon('mail')}<div><b>Los viernes, en tu correo</b><p>Los análisis de la semana, un dato del mapa y las próximas citas electorales. Gratis y sin publicidad.</p></div>${btn('/boletin/','Apuntarme al boletín')}</div>`:'';
const menuHTML=`<div class="sections-in"><header><h2 id="sections-title">Todas las secciones</h2><button aria-label="Cerrar menú">${icon('cross')}</button></header>
 <label class="atlasSearch">${icon('find')}<input type="search" placeholder="Buscar secciones y herramientas" aria-label="Buscar secciones y herramientas"></label>
 <nav>${groups.map(([title,items],i)=>`<section class="${i===2?'cortes':''}"><details ${i===0?'open':''}><summary><h3>${title}</h3><span>${items.length}</span></summary>${items.map(([t,h])=>link(h,t,h==='/boletin/'?'mint':'')).join('')}</details></section>`).join('')}</nav>
 <p class="empty" hidden>Sin resultados. Prueba «pactos» o «participación».</p>${mail}</div>`;
const posts=(data.posts||[]).map((s,i)=>({...s,i,summary:s.desc,path:`/analisis/${encodeURIComponent(s.slug)}/`,img:`/analisis/${encodeURIComponent(s.slug)}/portada-16x9.jpg`,date:s.date_text.replace(/ de (\w{3})\w* de /,' $1 ')}));
const meta=s=>`<div class="atlasMeta"><b>${esc(s.tags[0]||'Análisis')}</b><span>${esc(s.date)}</span><span>${s.minutes} min</span></div>`;
function excerpt(s){
 return `<a class="atlasRow" href="${s.path}"><img width="240" height="135" loading="lazy" src="${s.img}" alt=""><div>${meta(s)}<h3>${esc(s.title)}</h3></div></a>`
}
function cover(){
 const top=posts[0];
 const map=`<a href="${mapUrl}" data-tab="mapa" class="blogMap"><b>Mapa electoral</b><span>Explorar los 8.132 municipios →</span></a>`;
 const headline=top?esc(top.title).replace(/^([^:]{1,42}): /,'<em>$1:</em> '):'Mapa electoral';
 return `<section class="atlasWrap"><div id="atlasLocal" hidden></div>
 ${top?`<a href="${top.path}" class="atlasHero"><div>${meta(top)}<h1>${headline}</h1>
 <p>${esc(top.summary)}</p><span class="readA">Leer el análisis ${icon('arrow')}</span></div>
 <figure class="atlasChart"><img src="${top.img}" width="960" height="540" fetchpriority="high" alt="${esc(top.alt||top.title)}"></figure></a>`:''}
 <div class="atlasColumns"><section class="latestA">${posts.length>1?`<div class="atlasTitle"><h2>Últimos análisis</h2>${link('/analisis/','Ver todos '+icon('arrow'))}</div>${posts.slice(1,6).map(excerpt).join('')}`:map}</section>
 <div class="atlasSide"><div id="weekSlot"></div>${posts.length>1?map:''}${mail}</div></div></section>`
}
function feed(){
 return `<main class="atlasWrap atlasBlog"><div class="atlasTitle"><h1>Análisis</h1>${link('/analisis/feed.xml','RSS ↗')}</div>
 <p>Historias detrás de los resultados, con gráficos, mapas y datos oficiales.</p>
 <div class="atlasFilters"><label class="atlasSearch">${icon('find')}<input type="search" placeholder="Buscar artículos…" aria-label="Buscar artículos"></label>
  <div>${['Todos','Congreso','Senado','Municipios','Escaños','Cambios vs 2023'].filter(t=>t==='Todos'||posts.some(s=>s.tags.includes(t))).map((t,i)=>`<button aria-pressed="${!i}" data-topic="${t}">${t}</button>`).join('')}</div></div>
 <div class="atlasColumns"><section><div class="feedCount" aria-live="polite"></div><button class="resetA" hidden>Quitar filtros</button>
 ${posts.map(s=>`<article class="atlasEntry"><a href="${s.path}"><img src="${s.img}" alt="" width="360" height="203" loading="lazy"><div>${meta(s)}<h2>${esc(s.title)}</h2><p>${esc(s.summary)}</p><span class="readA">Seguir leyendo ${icon('arrow')}</span></div></a></article>`).join('')}</section>
 <div class="atlasSide">${mail}<a href="${mapUrl}" class="blogMap"><b>Mapa interactivo</b><span>Explorar los 8.132 municipios →</span></a></div></div></main>`
}
function wireFeed(){
 const input=$('.atlasBlog input'),topics=all('[data-topic]'),entries=all('.atlasEntry');
 let topic='Todos';
 function update(){
  const q=fold(input.value);let n=0;
  for(const s of posts){
   const matches=(topic==='Todos'||s.tags.includes(topic))&&fold([s.title,s.summary,...s.tags].join(' ')).includes(q);
   entries[s.i].hidden=!matches;if(matches)n++
  }
  $('.feedCount').textContent=n?`${n} ${n===1?'artículo':'artículos'} · Más recientes primero`:'No hay artículos con esa búsqueda.';
  $('.resetA').hidden=topic==='Todos'&&!q.trim();
  topics.forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===topic));
 }
 topics.forEach(b=>b.onclick=()=>{topic=b.dataset.topic;update()});
 input.oninput=update;$('.resetA').onclick=()=>{topic='Todos';input.value='';update()};update()
}
if(main){
 main.removeAttribute('aria-labelledby');
 main.setAttribute('aria-label','Inicio');
 main.querySelector('.p-head').remove();main.querySelector('.p-nav').remove();
 main.insertAdjacentHTML('afterbegin',head+cover());
 const local=$('#atlasLocal');
 for(const sel of ['.p-hero','#p-mine','#p-near'])local.append($(sel));
 $('#p-title').textContent='¿Qué votó tu pueblo?';
 $('#p-map').innerHTML=icon('map')+' Abrir mapa interactivo '+icon('arrow');
 $('.p-lead').hidden=true;
 $('#weekSlot').replaceWith($('#p-ahora'));
 $('#sections').innerHTML=menuHTML;
  if(newsletter)$('#sections a[href="/boletin/"]').id='nav-boletin';
  $('#map-surface').insertAdjacentHTML('afterbegin',head.replace('atlasHead','atlasHead atlasMapHead'));
  $('.atlasMapHead nav .sel').classList.remove('sel');
  $('.atlasMapHead [data-tab=mapa]').classList.add('sel');
  $('.atlasMapHead [data-tab=mapa]').setAttribute('aria-current','page');
 $('.atlasMapHead [data-tab=mapa]').onclick=e=>{e.preventDefault();$('#tabbar [data-tab="mapa"]').click()};
 $('.hud.top').insertAdjacentHTML('afterbegin',`<div class="geoNav"><b>Resultados <span>· 29-N</span></b>${geoTabs(true)}</div>`);
 $('.hud.top .geoNav a:first-child').onclick=e=>{e.preventDefault();$('#tabbar [data-tab="mapa"]').click()};
 $('#views .grp').textContent='Mapa electoral';
 $('#views .tools').insertAdjacentHTML('afterend',link('/cortes/','Ver las Cortes '+icon('arrow'),'toParl'));
 $('#discover-toggle .dtx b').textContent='Más mapas';
 $('#search').placeholder='Buscar municipio o calle…';
 $('#seats').insertAdjacentHTML('beforeend',link('/cortes/','Explorar las Cortes '+icon('arrow'),'allParl'));
 new ResizeObserver(()=>document.documentElement.style.setProperty('--seatsA',$('#seats').offsetHeight+'px')).observe($('#seats'));
  const bar=$('#tabbar');
  bar.innerHTML=dock.slice(dock.indexOf('>')+1,dock.lastIndexOf('</nav>'));
  bar.querySelector('a').dataset.tab='pueblo';
  bar.querySelector('a').classList.remove('sel');
  bar.classList.add('atlasMapDock');
 function showLocal(){
  local.hidden=false;
  $('#p-search').focus({preventScroll:true});
  local.scrollIntoView({block:'start'})
 }
 if(new URLSearchParams(location.search).has('pueblo'))requestAnimationFrame(showLocal);
 const handleImages=()=>{if(location.hash==='#panel=imagenes'&&window.qvmp?.ready)$('#thread-toggle').click()};
 document.addEventListener('qvmp:ready',handleImages);
 addEventListener('hashchange',handleImages);
}else{
  const header=$('header.site');
  if(!header)return;
  header.classList.add('atlasHead');
  header.innerHTML=head.slice(head.indexOf('>')+1,head.lastIndexOf('</header>'));
  header.querySelector('.atlasWrap').classList.add('top');
  header.insertAdjacentHTML('afterend',`<dialog id="sections" aria-labelledby="sections-title">${menuHTML}</dialog>`);
 document.body.insertAdjacentHTML('beforeend',dock);
 if(blog){
  $('.band').remove();
  const mainBlog=$('main'),nl=$('.nl');
  mainBlog.outerHTML=feed();
  if(nl)$('.atlasBlog').append(nl);
  wireFeed()
 }
  if(path.startsWith('/resultados/')&&$('.band')&&$('link[rel=canonical]')){
  $('.band').insertAdjacentHTML('beforebegin',`<div class="atlasWrap geoNav outsideGeo"><b>Resultados <span>· 29-N</span></b>${geoTabs(false)}</div>`);
  if(path==='/resultados/'){
   $('.band .crumbs').remove();
   $('.band h1').textContent='Provincias y municipios';
   $('.band .lead').textContent='Busca tu municipio o elige una provincia para comparar el 29-N con las elecciones de 2023.'
  }
 }
  if(courts&&$('link[rel=canonical]'))renderCortes();
 const dialog=$('#sections');
 const show=k=>{
  $('#sections-title').textContent=k==='cortes'?'Cortes':'Todas las secciones';
  all('#sections section').forEach(s=>s.hidden=k==='cortes'&&!s.classList.contains('cortes'));
  dialog.showModal();dialog.scrollTop=0
 };
 all('[data-menu]').forEach(b=>b.onclick=()=>{history.pushState({atlasMenu:b.dataset.menu},'');show(b.dataset.menu)});
 dialog.oncancel=e=>{e.preventDefault();history.back()};
 let target;
 dialog.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.target===dialog||e.target.closest('button,a')){
   e.preventDefault();target=e.target.closest('a')?.href;history.back()
  }
 };
 addEventListener('popstate',e=>{
  if(e.state?.atlasMenu)return show(e.state.atlasMenu);
  dialog.close();if(target){const href=target;target=null;location.assign(href)}
 })
}
for(const a of all('.atlasHead nav a.sel,.atlasDock a.sel,.atlasTabs a.sel'))a.setAttribute('aria-current','page');
const field=$('#sections input'),groupsA=all('#sections section');
// A search input otherwise consumes the first Escape to clear its text.
field.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  e.preventDefault();
  $('#sections').dispatchEvent(new Event('cancel',{cancelable:true}));
 }
});
field.oninput=()=>{
 const q=fold(field.value);
 let count=0;
 for(const g of groupsA){
  const match=fold(g.querySelector('h3').textContent).includes(q);
  let visible=0;
  for(const a of g.querySelectorAll('a')){
   a.hidden=!match&&!fold(a.textContent).includes(q);
   if(!a.hidden)visible++
  }
  g.hidden=!visible;count+=visible
  g.querySelector('details').open=!!q||g===groupsA[0]||innerWidth>700;
 }
 $('#sections .empty').hidden=count>0;
};
$('#sections').addEventListener('close',()=>{field.value='';field.oninput()});
field.oninput();
function geoTabs(map){
 return `<div class="atlasTabs">${link(mapUrl,'Mapa',map?'sel':'')}${link('/resultados/','Por territorio',map?'':'sel')}</div>`
}
function partyName(p){
 return ({'COMPROMIS-EUPV-PODEM-ERPV':'Compromís y aliados','ADELANTE ANDALUCÍA':'Adelante Andalucía','PSIB-PSOE-MÉS PER MALLORCA-SUMAR-EUIB':'PSIB-PSOE y aliados','SDP (PSOE, IU y otros)':'Senado de Progreso','ARAMÉS-EU-MS':'Aramés','JxCat':'Junts','CCa-1ºCAN':'Coalición Canaria','FA':'Frente Amplio'})[p]||p
}
function chamberPlot(groups,n,party){
 const seats=[],arcs=n===350?[17,20,23,26,29,32,35,38,41,44,45]:[13,16,19,21,23,25,28,31,33];
 if(n!==350&&n!==209)return `<strong>${n} escaños contabilizados</strong>`;
 arcs.forEach((v,j)=>{for(let i=0;i<v;i++){
  const a=(i+.5)*Math.PI/v,r=100+156*j/(arcs.length-1);
  seats.push([a,270-Math.cos(a)*r,271-Math.sin(a)*r]);
 }});
 const colors=groups.flatMap(g=>Array(g.n).fill(g));
 seats.sort(([a],[b])=>a-b);
 return `<svg viewBox="0 0 540 283" role="img" aria-label="Distribución de ${n} escaños por candidatura">${seats.map(([a,x,y],i)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${n===350?6.25:7.7}" fill="${colors[i].c}" opacity="${party&&party!==colors[i].p?.toString()?'.17':'1'}"><title>${esc(colors[i].p)}</title></circle>`).join('')}<text x="270" y="235" text-anchor="middle" fill="#effaff" font-size="50" font-weight="800">${party?groups.find(g=>g.p===party).n:n}</text><text x="270" y="260" text-anchor="middle" fill="#b8d1dc" font-size="16">${party?'de '+n:n===350?'diputados':'electos'}</text></svg>`
}
function relatedPeople(sen,info){
 const aside=$('.parl .side'),nav=aside?.querySelector('nav.otros'),mobile=$('.parl .solo-movil');
 if(!aside)return;
 aside.classList.add('profileSide');
 if(!nav||!mobile)return;
 const zone=all('.personA dt').find(dt=>dt.textContent==='Circunscripción')?.nextElementSibling.textContent;
 const peers=[...nav.querySelectorAll('li a')].map(a=>({
  href:a.href,slug:a.pathname.split('/')[2],name:a.querySelector('span').firstChild.textContent,
  party:a.querySelector('small').textContent,color:a.querySelector('i').style.background
 }));
 const size=4,last=Math.ceil(peers.length/size)-1,photos=new Set(info.portraits);
 let page=0;
 const target=(sen?'/senadores/':'/cortes/')+(zone?'?zona='+encodeURIComponent(zone):'?origen=todos')+'#representantes';
 const title=nav.querySelector('b').textContent;
 nav.className='peersA';
 nav.id='otros';
 nav.innerHTML=`<div class="peersHead"><h2>${esc(title)}</h2>${last?`<button class="prevPeer" aria-label="Grupo anterior">${icon('arrow')}</button><button class="nextPeer" aria-label="Grupo siguiente">${icon('arrow')}</button>`:''}</div>
 <div class="peerList"></div><div class="peersFoot">${link(target,'Ver todos '+icon('arrow'),'allPeers')}<span role="status"></span></div>`;
 function paint(){
  const start=page*size,rows=peers.slice(start,start+size);
  nav.querySelector('.peerList').innerHTML=rows.map(p=>{
   const initials=p.name.split(' ').slice(0,2).map(t=>t[0]).join('');
   const portrait=photos.has(p.slug)?`<img alt="" width="40" height="44" src="${p.href}foto.jpg">`:`<i aria-hidden="true">${esc(initials)}</i>`;
   return `<a class="peerA" href="${p.href}" style="--pc:${p.color}">${portrait}<span>${esc(p.name)}<small>${esc(partyName(p.party))}</small></span></a>`
  }).join('');
  nav.querySelector('[role=status]').textContent=last?`${start+1}–${start+rows.length} de ${peers.length}`:'';
  if(last){
   nav.querySelector('.prevPeer').disabled=!page;
   nav.querySelector('.nextPeer').disabled=page===last
  }
 }
 if(last){
  nav.querySelector('.prevPeer').onclick=()=>{page--;paint()};
  nav.querySelector('.nextPeer').onclick=()=>{page++;paint()}
 }
 paint();
 const narrow=matchMedia('(max-width:980px)');
 const position=()=>narrow.matches?mobile.append(nav):aside.prepend(nav);
 mobile.replaceChildren();
 narrow.onchange=position;
 position();
 if(location.hash==='#otros')nav.scrollIntoView({block:'center',behavior:'instant'});
}
function profileExtras(sen,title,photo,facts,candidate){
 const info=JSON.parse($('#profileA')?.textContent||'{}');
 const pay=$('.sueldo'),label=$('.rotulo'),amount=pay?.querySelector('tr.total td:last-child');
 if(pay)pay.id='retribucion';
 if(label&&amount){
  const extra=pay.querySelectorAll('tbody tr').length>3;
  const breakdown=extra?'Sueldo, cargo y gastos':'Sueldo y gastos';
  label.remove();
  photo.querySelector('.foto').insertAdjacentHTML('afterend',`<a class="annualA" href="#retribucion"><small>Total anual estimado</small><b>${esc(amount.textContent.trim())}</b><span>${breakdown}</span><strong>Ver desglose ↓</strong></a>`);
  pay.querySelector('h2').textContent='Retribución y gastos';
  const rows=[...pay.querySelectorAll('tbody tr:not(.total)')];
  const values=rows.map(r=>Number(r.cells[2].innerText.replace(/[^\d,]/g,'').replace(',','.')));
  const parts=[{name:'Sueldo',color:'#68efd1',value:values[0]}];
  if(extra)parts.push({name:'Complementos',color:'#90afff',value:values.slice(1,-1).reduce((a,b)=>a+b,0)});
  parts.push({name:'Gastos',color:'#edbf78',value:values.at(-1)});
  pay.querySelector('h2').insertAdjacentHTML('afterend',`<div class="splitA" aria-hidden="true">${parts.map(v=>`<i style="background:${v.color};flex:${v.value}"></i>`).join('')}</div><div class="payKey">${parts.map(v=>`<span><i style="background:${v.color}"></i>${v.name}</span>`).join('')}</div>`);
 }else if(label){photo.querySelector('.foto').after(label)}
 if(photo.querySelector('figcaption')){
  const credit=photo.querySelector('figcaption');
  credit.classList.add('creditA');
  const source=document.createElement('p');source.className='creditA';source.append(...credit.childNodes);
  credit.remove();$('.cols-text').append(source)
 }
 const links=$('.cols-text .enlaces'),personal=links?.querySelector('a[href*="fichasenador"],a[href*="codParlamentario="]');
 const exact=info.senate||personal?.href;
 const chamber=sen?'Senado':'Congreso';
 const current=!!(info.current||info.senate);
 const docs=info.declarations||[];
 const out=(href,text,style='')=>`<a class="${style}" href="${esc(href)}" rel="noopener" target="_blank">${esc(text)} <span aria-hidden="true">↗</span></a>`;
 const registry=sen?'https://www.senado.es/web/composicionorganizacion/senadores/declaracionbienesactividades/index.html':'https://www.congreso.es/cem/etica-parlamentaria';
 if(links){
  const role=[...links.children].find(r=>r.textContent.startsWith('Cargos:'));
  if(role){
   title.querySelector('h1').insertAdjacentHTML('afterend',`<p class="roleA">${esc(role.textContent.replace('Cargos: ',''))}</p>`);
   role.remove()
  }
  if(personal&&(!info.senate||personal.href===info.senate))personal.closest('li').remove();
  if(!links.children.length)links.closest('section').remove()
 }
 if(info.legs){
  for(const row of [...facts.children])if(row.querySelector('dt').textContent==='Repite')row.remove();
  facts.insertAdjacentHTML('beforeend',`<div><dt>Legislaturas</dt><dd>${esc(info.legs)}</dd></div>`)
 }
 if(info.plena)facts.insertAdjacentHTML('beforeend',`<div><dt>Condición plena</dt><dd>${esc(info.plena)}</dd></div>`);
 if(current||exact||sen){
  const heading=current?'Ficha personal del '+chamber:personal?.textContent.replace(' ↗','');
  const statement=docs.length?docs.map((url,i)=>out(url,'Declaración de bienes y rentas'+(docs.length>1?' '+(i+1):''))).join(' '):sen?out(registry,'Registro de declaraciones del Senado'):`<span>Sin enlace individual en la ficha consultada.</span> ${out(registry,'Cómo se publican')}`;
  title.insertAdjacentHTML('afterend',`<div class="officialA">${exact?out(exact,heading,'personalLink'):''}${current||sen?`<div><b>Bienes y rentas</b>${statement}</div>`:''}</div>`);
 }
 const entries=Object.entries(info.career||{});
 if(entries.length){
  $('.cols-text .bio')?.remove();
  const block=`<section class="careerA"><h2>Trayectoria</h2>${entries.map(([key,t],i)=>`<details ${i===0?'open':''}><summary>${esc(key)}</summary>${t.split(/\s{2,}/).filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join('')}</details>`).join('')}<p class="note">Fuente: ${out('https://www.congreso.es/es/opendata/diputados','Congreso de los Diputados')} · XVI legislatura · ${esc(info.date)}</p></section>`;
  if(candidate)candidate.insertAdjacentHTML('afterend',block);else pay.insertAdjacentHTML('beforebegin',block)
 }
 if(pay&&sen){
  if(info.senate&&$('.ficha .notice')?.textContent.startsWith('Ficha provisional:'))$('.ficha .notice').textContent='Resultado provisional del Ministerio del Interior. Consulta la ficha del Senado para ver la situación actual en la cámara.';
  const old=pay.querySelector('.note');
  if(old?.textContent.startsWith('Más el complemento'))old.textContent='Estimación sin complementos por cargo pendientes de confirmar.';
 }
 relatedPeople(sen,info);
}
function renderCortes(){
 const sen=path.startsWith('/senadores/'),kind=sen?'senadores':'diputados';
 const tabs=`<div class="atlasTabs">${link('/cortes/','Congreso',!sen&&!path.startsWith('/partidos/')?'sel':'')}${link('/senadores/','Senado',sen?'sel':'')}${link('/partidos/','Partidos',path.startsWith('/partidos/')?'sel':'')}</div>`;
 const sub=`<div class="atlasWrap courtsBar"><div><div class="atlasMeta"><b>Generales · 29 nov 2026</b></div><h1>Cortes Generales</h1></div>${tabs}</div>`;
 const person=$('.parl .ficha');
 if(person){
  const name=$('.band h1').innerHTML;
  $('.band .crumbs').innerHTML=link('/cortes/','Cortes')+' › '+link('/'+kind+'/',sen?'Senado':'Congreso')+' › <span class="personCrumb">'+name+'</span>';
  const facts=$('.ficha-datos'),photo=$('.retrato'),title=$('.band .btext'),actions=title.querySelector('.actions');
  $('.band .bhead').classList.add('personA');
  title.querySelector('h1').after(facts);
  if(photo)title.before(photo);
  if(actions)$('.cols-text').append(actions);
  if(!person.textContent.trim())person.remove();
  const candidate=all('.cols-text>section').find(s=>s.querySelector('h2')?.textContent==='Su candidatura');
  if(candidate){
   candidate.classList.add('candidacy');
   $('.cols-text').prepend(candidate);
   const line=candidate.querySelector('p'),txt=line.textContent;
   const result=txt.match(sen?/([\d.]+) votos personales en (.+?): (\d+)\.º de los (\d+) candidatos\. (.+) elige (\d+) senadores?\. Candidatura: (.+)\.$/:/(.+) en (.+?): ([\d.]+) votos y (\d+) de los (\d+) escaños/);
   if(result){
    const [,first,place,v,won,total]=result;
    const list=sen?result[7]:first;
    const dots=sen?'':`<div class="seatDots" aria-hidden="true" style="--party:${person.style.getPropertyValue('--c')}">${Array.from({length:+total},(_,i)=>`<i class="${i<+won?'won':''}"></i>`).join('')}</div>`;
    candidate.querySelector('h2').textContent=`${list} en ${place}`;
    line.outerHTML=`<div class="resultA"><div><b>${sen?first:v}</b>${sen?'Votos personales':'Votos de la lista'}</div><div><b>${sen?v+'.º de '+won:won+' de '+total}</b>${sen?'Puesto por votos':'Escaños obtenidos'}</div></div>${dots}${sen?`<p>${esc(place)} elige ${result[6]} ${result[6]==='1'?'senador':'senadores'}.</p>`:''}`;
    for(const entry of [...facts.children])if(['Votos','Puesto por votos'].includes(entry.querySelector('dt').textContent))entry.remove()
   }
  }
  profileExtras(sen,title,photo,facts,candidate);
  const side=$('.parl aside');
  if(side)side.insertAdjacentHTML('beforeend',`<div class="backParl">${btn('/'+kind+'/',sen?'Ver el Senado':'Ver el Congreso')}</div>`);
  return
 }
 if(path.startsWith('/partidos/')){
  if(path==='/partidos/')$('.band').outerHTML=sub;
  else {
   const crumb=$('.band .crumbs a');
   crumb.href='/cortes/';crumb.textContent='Cortes';
   $('.band .actions')&&$('main').append($('.band .actions'));
  }
  return
 }
 if(!['/cortes/','/diputados/','/senadores/'].includes(path))return;
 if(!$('#directoryA'))return;
 const {people,groups,provisional}=JSON.parse($('#directoryA').textContent);
 const seats=groups.reduce((sum,g)=>sum+g.n,0);
 const designated=people.filter(p=>p.designated).length;
 const vacant=seats-people.length+designated;
 const lists=[...new Set([...groups.map(g=>g.p),...people.map(p=>p.party)])];
 const sources=$('.parl .intro');
 const places=[...new Set(people.map(p=>p.place))].sort((a,b)=>a.localeCompare(b,'es'));
 const base='/'+kind+'/',title=sen?'Senadores elegidos':'Diputados';
 $('.band').remove();
 $('main').outerHTML=`<main class="parlA">${sub}<section class="atlasWrap chambersA">
 <div class="halfA"><div class="plotA"></div><p>${sen?(provisional?'Resultados provisionales. ':'')+'Solo se cuentan los elegidos en las urnas.':'Mayoría absoluta: <strong>176 escaños</strong> · '+link('/#panel=pactos','Probar pactos →')}</p><button class="jumpA">${icon('find')} Buscar ${kind}</button></div>
 <div class="allocation"><div class="atlasTitle"><h2>Escaños por candidatura</h2><small>${groups.length} listas</small></div>
 <div class="distA"></div><button class="moreA"></button><button class="chosenA" hidden></button></div></section>
 <section id="representantes" class="atlasWrap directory"><div class="atlasTitle"><h2>¿Quién te representa?</h2><div class="countA" role="status"></div></div>
 <div class="filterA"><label class="atlasSearch">${icon('find')}<input type="search" aria-label="Nombre o circunscripción" placeholder="Busca por nombre o territorio…"></label>
 <select aria-label="Circunscripción" id="areaA"><option value="">Todas las circunscripciones</option>${places.map(x=>`<option>${esc(x)}</option>`).join('')}</select>
 <select aria-label="Candidatura" id="partyA"><option value="">Todas las candidaturas</option>${lists.map(k=>`<option value="${esc(k)}">${esc(partyName(k))} · ${people.filter(p=>p.party===k).length}</option>`).join('')}</select>
 ${designated?`<select aria-label="Procedencia" id="originA"><option value="">Elegidos en urnas</option><option value="designados">Designados (${designated})</option><option value="todos">Todos</option></select>`:''}
 <button class="clearA">Limpiar</button></div><div class="peopleA"></div>
 <div class="pagerA"><button id="prevA">← Anterior</button><span></span><button id="nextA">Siguiente →</button></div>
 <p class="sourceA">${sen?'Los votos de los elegidos en urnas son personales.':'Los votos corresponden a la candidatura en su circunscripción. Las sustituciones figuran en las fichas.'} Fotos y fuentes en cada ficha. ${link('/como-funciona/','Cómo se calculan los resultados →')}</p></section></main>`;
 if(sources)$('.directory').append(sources);
 const origin=$('#originA');
 const search=$('.directory input'),area=$('#areaA'),party=$('#partyA'),params=new URLSearchParams(location.search);
 let expanded=false,at=Math.max(0,Number(params.get('pagina')||1)-1);
 search.value=params.get('q')||'';area.value=params.get('zona')||'';party.value=params.get('lista')||'';
 if(origin)origin.value=params.get('origen')||'';
 function update(){
  const selected=party.value,q=fold(search.value);
  const pool=people.filter(p=>origin?.value==='todos'||p.designated===(origin?.value==='designados'));
  const filtered=pool.filter(p=>(!selected||p.party===selected)&&(!area.value||area.value===p.place)&&fold(`${p.name} ${p.place} ${p.party} ${partyName(p.party)}`).includes(q));
  const total=Math.ceil(filtered.length/12);
  at=Number.isInteger(at)&&at<total?at:0;
  const url=new URL(location.href);
  for(const [k,v] of [['lista',selected],['zona',area.value],['origen',origin?.value],['q',search.value],['pagina',at?at+1:'']])v?url.searchParams.set(k,v):url.searchParams.delete(k);
  history.replaceState(history.state,'',url);
  $('.plotA').innerHTML=seats?chamberPlot(groups,seats,groups.some(g=>g.p===selected)?selected:''):'Reparto pendiente de confirmación';
  $('.distA').innerHTML=groups.map((g,i)=>`<button ${i>=5&&!expanded&&selected!==g.p?'hidden':''} title="${esc(g.p)}" data-index="${i}" aria-pressed="${selected===g.p}" style="--pc:${g.c}"><span>${esc(partyName(g.p))}</span><i><i style="width:${g.n/groups[0].n*100}%"></i></i><b>${g.n}</b></button>`).join('');
  $('.moreA').textContent=expanded?'Ver menos ↑':`Ver las ${groups.length} candidaturas ↓`;
  $('.chosenA').hidden=!selected;
  $('.chosenA').textContent=`Ver ${kind} de ${partyName(selected)} ↓`;
  $('.countA').textContent=`${filtered.length} de ${pool.length} ${origin?.value?kind:title.toLowerCase()}`+(vacant>0?` · ${vacant} sin cubrir`:'');
  $('.peopleA').innerHTML=filtered.slice(at*12,at*12+12).map(p=>{
   const detail=p.designated?p.organ:p.votes?`${p.votes} votos ${sen?'personales':'de la lista'}`:p.state;
   return `<a href="${base+p.slug}/" data-p="${esc(p.party)}" style="--pc:${p.color}">${p.photo?`<img src="${base+p.slug}/foto.jpg" alt="">`:`<span class="initialA">${esc(p.name.split(' ').slice(0,2).map(s=>s[0]).join(''))}</span>`}<div><small>${esc(partyName(p.party))} · ${esc(p.place)}</small><b>${esc(p.name)}</b><span>${esc(detail)}</span></div>${icon('arrow')}</a>`
  }).join('')||'<p>Sin coincidencias. Prueba otra provincia o pulsa «Limpiar».</p>';
  $('.pagerA').hidden=total<2;$('#prevA').disabled=!at;$('#nextA').disabled=at>=total-1;$('.pagerA span').textContent=`${at+1} / ${total}`;
  $('.clearA').disabled=!(q||selected||area.value||origin?.value)
 }
 function change(){at=0;update()}
 $('.jumpA').onclick=$('.chosenA').onclick=()=>{$('.directory').scrollIntoView();search.focus({preventScroll:true})};
 search.oninput=area.onchange=party.onchange=change;
 if(origin)origin.onchange=change;
 $('.distA').onclick=e=>{const b=e.target.closest('button');if(!b)return;const item=groups[+b.dataset.index];party.value=party.value===item.p?'':item.p;change()};
 $('.moreA').onclick=()=>{expanded=!expanded;update()};
 $('.clearA').onclick=()=>{search.value=area.value=party.value='';if(origin)origin.value='';change()};
 for(const [sel,d] of [['#prevA',-1],['#nextA',1]])$(sel).onclick=()=>{at+=d;update();$('.directory').scrollIntoView()};
 update()
 if(location.hash==='#representantes')$('.directory').scrollIntoView({behavior:'instant'})
}
})();
