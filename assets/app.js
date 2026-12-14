const $ = selector => document.querySelector(selector);
const paths = {
  books:'M4 4v16M9 4v16M14 5l5-1 3 15-5 1z',
  stats:'M4 20V11h3v9zM11 20V4h3v16zM18 20v-6h3v6z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  year:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  tag:'M3 3h9l10 10-9 9L3 12zM8 8h.5',
  star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1z',
  sort:'M5 4v16l-3-3m3 3 3-3M11 6h11M11 12h8M11 18h5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',
  zerado:'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 6M18 5h4q0 7-5 6M12 14v6M7 21h10',
  gaveta:'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  pendente:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  all:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5'
};
const icon = name => `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

const labels = {all:'Todos', zerado:'Zerados', gaveta:'Gaveta', pendente:'Pendentes'};
const statusText = {zerado:'Zerado', gaveta:'Gaveta', pendente:'Pendente'};
const controls = ['q','year','genre','rating','sort'].map(id => $('#'+id));
const [query, year, genre, rating, sort] = controls;
// Em file:// alguns navegadores só aceitam alterações no fragmento da URL.
const localFile = location.protocol === 'file:';
const params = new URLSearchParams(localFile && location.hash ? location.hash.slice(1) : location.search);
const exclusions = {gaveta:$('#hideDrawer'), pendente:$('#hidePending')};
const coop = $('#coop');
const toggles = [...Object.values(exclusions),coop];
function coopLabel(game) {
  if (game.meta.coop === 'mod') return 'Co-op mod';
  return game.meta.coop || /\bco[- ]?op\b/i.test(game.title) ? 'Co-op' : '';
}
let status = 'all';
let list = params.get('view') === 'list';
let stats = params.get('page') === 'stats';
let games = [];
let editor;
const clean = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const time = game => game.meta.duration || (game.meta.hours ? game.meta.hours+'h' : '');
const average = items => {
  const rated = items.filter(g => g.rating != null);
  return rated.length ? (rated.reduce((sum,g) => sum+g.rating,0)/rated.length).toFixed(1).replace('.',',') : '—';
};

function matchesRating(score) {
  if (!rating.value) return true;
  if (rating.value === 'none') return score == null;
  if (score == null) return false;
  if (rating.value === 'rated') return true;
  return rating.value === 'low' ? score < 6 : score === Number(rating.value);
}

function compare(a,b) {
  switch(sort.value) {
    case 'asc': case 'desc':
      if (a.rating == null || b.rating == null) return Number(a.rating == null)-Number(b.rating == null);
      return (sort.value === 'asc' ? 1 : -1)*(a.rating-b.rating);
    case 'az': return a.title.localeCompare(b.title,'pt-BR');
    case 'za': return b.title.localeCompare(a.title,'pt-BR');
    case 'new': return (b.yearFinished || 0)-(a.yearFinished || 0) || b.index-a.index;
    default: return a.index-b.index;
  }
}

function details(g) {
  const score = g.rating == null ? '<span class="unrated">Sem nota</span>' :
    `<strong>${icon('star')}${String(g.rating).replace('.',',')}<small>/10</small></strong>`;
  return `<div class="info">
    <h3>${escapeText(g.title)}</h3>
    <div class="metadata"><span class="state ${g.status}">${statusText[g.status]}</span>
    ${g.yearFinished ? '<span>'+g.yearFinished+'</span>' : ''}<span class="category">${escapeText(g.genre)}</span>
    ${time(g) ? '<span class="duration">'+escapeText(time(g))+'</span>' : ''}</div>
    ${score}</div>`;
}

function cover(g) {
  const image = new Image();
  image.alt = '';
  image.loading = 'lazy';
  image.onerror = () => image.replaceWith(document.createTextNode(g.title));
  image.src = g.coverUrl;
  const box = document.createElement('div');
  box.className = 'cover';
  box.append(image);
  if (coopLabel(g)) {
    const chip = document.createElement('span');
    chip.className = 'coopChip';
    chip.textContent = coopLabel(g);
    chip.title = g.meta.coop === 'mod' ? 'Partida com mod cooperativo' : 'Modo cooperativo';
    box.append(chip);
  }
  return box;
}

function openGame(game) {
  const article = $('article');
  article.innerHTML = details(game);
  article.querySelector('h3').id = 'gameTitle';
  article.prepend(cover(game));
  if (game.meta.note) {
    const note = document.createElement('p');
    note.textContent = game.meta.note;
    article.append(note);
  }
  $('dialog').showModal();
}

function card(game) {
  const button = document.createElement('button');
  button.className = 'card';
  button.title = game.title;
  button.innerHTML = details(game);
  button.prepend(cover(game));
  button.onclick = () => openGame(game);
  return button;
}

function breakdown(items, key, title) {
  const totals = new Map();
  for (const item of items) {
    const name = key(item);
    totals.set(name,(totals.get(name) || 0)+1);
  }
  const max = Math.max(...totals.values());
  return '<section><h2>'+title+'</h2>'+[...totals].sort((a,b)=>b[1]-a[1]).map(([name,count]) =>
    `<p>${escapeText(name)}<meter min="0" max="${max}" value="${count}"></meter>${count}</p>`
  ).join('')+'</section>';
}

function render() {
  const term = clean(query.value);
  const base = games.filter(g => !exclusions[g.status]?.checked && (!coop.checked || coopLabel(g))
    && g.search.includes(term) && (!year.value || String(g.yearFinished) === year.value)
    && (!genre.value || g.genre === genre.value) && matchesRating(g.rating));
  const subset = key => key === 'all' ? base : base.filter(g => g.status === key);
  const items = subset(status).sort(compare);
  $('#tabs').innerHTML = Object.entries(labels).map(([key,name]) =>
    `<button data-status="${key}" aria-pressed="${status===key}">${icon(key)}${name}<b>${subset(key).length}</b></button>`
  ).join('');
  const finished = items.filter(g=>g.status==='zerado').length;
  const mean = average(items);
  $('#summary').innerHTML = `<span>${icon('books')}${items.length} ${items.length===1?'jogo':'jogos'}</span>
    <span>${icon('zerado')}${finished} ${finished===1?'zerado':'zerados'}</span>
    <span>${icon('star')}${mean==='—'?'Sem notas':mean+' de média'}</span>`;
  $('h1').textContent = stats ? 'Estatísticas' : 'Minha biblioteca';
  for(const [id,active] of Object.entries({library:!stats,stats,grid:!list,list})) {
    $('#'+id).setAttribute('aria-pressed',active);
  }
  $('.order').hidden = !items.length || stats;
  $('.views').hidden = !items.length || stats || editor?.active;
  $('#charts').hidden = !stats || !items.length;
  $('#games').hidden = stats || editor?.active;
  $('#games').classList.toggle('list',list);
  $('#empty').hidden = !!items.length;
  $('#clear').hidden = !controls.some(c=>c.value) && status==='all' && !toggles.some(c=>c.checked);
  $('#results').textContent = items.length+(items.length===1?' registro':' registros');
  if (stats && items.length) {
    $('#charts').innerHTML = breakdown(items,g=>g.genre,'Categorias') +
      breakdown(items,g=>g.rating == null?'Sem nota':'Nota '+String(g.rating).replace('.',','),'Notas') +
      breakdown(items,g=>g.yearFinished || 'Sem ano','Por ano');
  }
  $('#games').replaceChildren(...(stats || editor?.active ? [] : items.map(card)));
  editor?.refresh(items);
  const url = new URL(location.href);
  url.search = '';
  for(const c of controls) if(c.value) url.searchParams.set(c.id,c.value);
  if(status!=='all') url.searchParams.set('status',status);
  for(const c of toggles) if(c.checked) url.searchParams.set(c.id,'1');
  if(list) url.searchParams.set('view','list');
  if(stats) url.searchParams.set('page','stats');
  if(localFile) {
    const fragment = '#' + (url.searchParams.toString() || 'all');
    if(location.hash !== fragment) location.replace(fragment);
  } else {
    history.replaceState(null,'',url);
  }
}

function start() {
  games = catalog.games.map((g,index)=>({...g,index,
    rating:g.rating == null ? null : Math.round(g.rating),
    search:clean([g.title,g.id,g.meta.alias,coopLabel(g)].join(' '))}));
  if (localFile || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
    editor = createRatingsEditor();
  }
  const values = key => [...new Set(games.map(g=>g[key]).filter(Boolean))].sort();
  for(const y of values('yearFinished').reverse()) year.add(new Option(y,y));
  for(const name of values('genre')) genre.add(new Option(name,name));
  for(const c of controls) {
    c.value = params.get(c.id) || '';
    if(!c.value) c.value = '';
    c.oninput = render;
  }
  const initial = params.get('status') || params.get('year');
  if(Object.hasOwn(labels,initial)) status = initial;
  for (const toggle of toggles) {
    toggle.checked = params.get(toggle.id) === '1' && exclusions[status] !== toggle;
    toggle.onchange = () => {
      if(exclusions[status]?.checked) status = 'all';
      render();
    };
  }
  $('#tabs').onclick = event => {
    const tab = event.target.closest('button');
    if(tab) {
      status = tab.dataset.status;
      if(exclusions[status]) exclusions[status].checked = false;
      render();
      $('#tabs [aria-pressed=true]').focus({preventScroll:true});
    }
  };
  $('#clear').onclick = $('#empty button').onclick = () => {
    controls.forEach(c=>c.value='');
    toggles.forEach(c=>c.checked=false);
    status = 'all';
    render();
  };
  $('#grid').onclick = $('#list').onclick = e => {list=e.currentTarget.id==='list';render()};
  $('#library').onclick = $('#stats').onclick = e => {
    editor?.stop();
    stats=e.currentTarget.id==='stats';
    render();
  };
  $('.close').onclick = () => $('dialog').close();
  $('dialog').onclick = e => {if(e.target===$('dialog')) $('dialog').close()};
  document.onkeydown = e => {
    if(e.key==='/' && !$('dialog').open && e.target!==query) {
      e.preventDefault();
      query.focus();
    }
  };
  render();
}

try {
  start();
} catch(error) {
  console.error(error);
  $('#games').textContent = 'Não foi possível abrir o catálogo. Confira a sintaxe de data/games.js.';
}
