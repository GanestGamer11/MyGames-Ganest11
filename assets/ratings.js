// O arquivo publicado contém apenas o catálogo. O editor é iniciado pelo app
// exclusivamente em file:// ou no servidor local.
function catalogSource(data) {
  // Uma linha por jogo, preservando pontuação e espaços dentro das strings.
  const row = game => JSON.stringify(game).replace(/"(?:\\.|[^"\\])*"|[:,]/g,
    token => token.length === 1 ? token+' ' : token);
  const {games: entries, ...head} = data;
  return '// Edite rating com um número ou null para deixar sem nota.\nconst catalog = ' +
    JSON.stringify(head,null,2).slice(0,-2) + ',\n  "games": [\n' +
    entries.map(g => '    '+row(g)).join(',\n') + '\n  ]\n};\n';
}

function readCatalog(source) {
  const match = source.match(/^\s*(?:\/\/[^\n]*\n\s*)*const\s+catalog\s*=\s*([\s\S]*?)\s*;?\s*$/);
  if (!match) throw Error('Formato de catálogo desconhecido.');
  return JSON.parse(match[1]);
}

function createRatingsEditor() {
  const input = $('#score');
  const panel = $('#editor');
  const storageKey = 'ganest-ratings:'+location.pathname;
  const state = $('#saveState');
  const valid = n => n === null || (Number.isInteger(n) && n >= 0 && n <= 11);
  const hint = 'Use uma nota inteira de 0 a 11. Enter confirma e avança.';
  let queue = [], position = 0, handle = null, writing = false, timer;
  let expected = catalog;
  let draftSaved = true;
  const changed = () => games.filter(g=>g.rating !== expected.games[g.index].rating);

  // Um rascunho não substitui alterações posteriores feitas no próprio arquivo.
  try {
    const drafts = new Map(JSON.parse(localStorage.getItem(storageKey) || '[]'));
    for (const g of games) {
      const draft = drafts.get(g.id);
      if (draft && draft.before === g.rating && (draft.after === null || Number.isFinite(draft.after))) {
        const score = draft.after === null ? null : Math.round(draft.after);
        if(valid(score)) g.rating = score;
      }
    }
  } catch { draftSaved = false; }

  function keepDraft() {
    const rows = changed().map(g=>[g.id,{before:expected.games[g.index].rating,after:g.rating}]);
    try {
      if (rows.length) localStorage.setItem(storageKey,JSON.stringify(rows));
      else localStorage.removeItem(storageKey);
      draftSaved = true;
    } catch { draftSaved = false; }
  }

  function snapshot() {
    const today = new Date();
    const date = new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
    return {...expected, updatedAt:date,
      games:expected.games.map((game,i)=>({...game,rating:games[i].rating}))};
  }

  function showState(error='') {
    const n = changed().length;
    $('#connect').hidden = !!handle || !window.showDirectoryPicker;
    $('#rate').lastChild.textContent = n ? 'Retomar avaliações ('+n+')' : 'Iniciar avaliações';
    state.classList.toggle('warning',!!error || !!n && !handle);
    if (error) state.textContent = error;
    else if (handle) state.textContent = writing || n ? 'Salvando em data/games.js…' : 'Tudo salvo em data/games.js';
    else if (n) state.textContent = n+(n===1?' alteração':' alterações')+
      (draftSaved?' em rascunho. ':' só nesta aba. ')+
      (window.showDirectoryPicker?'Conecte a pasta data para gravar.':'Baixe e substitua data/games.js.');
    else state.textContent = window.showDirectoryPicker ?
      'Escolha a pasta data para salvar as notas automaticamente.' :
      'Para publicar, baixe e substitua data/games.js.';
  }

  async function verifyFile(file) {
    const disk = readCatalog(await (await file.getFile()).text());
    if (JSON.stringify(disk) !== JSON.stringify(expected)) {
      throw Error('O catálogo mudou ou a pasta é de outro projeto. Confira o arquivo antes de recarregar.');
    }
  }

  // Uma gravação por vez. Uma edição durante o salvamento entra na próxima cópia.
  async function flush() {
    if (!handle || writing || !changed().length) return;
    writing = true;
    showState();
    try {
      while (changed().length) {
        await verifyFile(handle);
        const data = snapshot();
        const stream = await handle.createWritable();
        try {
          await stream.write(catalogSource(data));
          await stream.close();
        } catch (error) {
          await stream.abort().catch(()=>{});
          throw error;
        }
        expected = data;
        keepDraft();
      }
    } catch (error) {
      handle = null;
      showState('Não foi possível gravar. '+error.message);
      return;
    } finally {
      writing = false;
    }
    showState();
  }

  $('#connect').onclick = async () => {
    $('#connect').disabled = true;
    try {
      const dir = await window.showDirectoryPicker({mode:'readwrite'});
      const file = await dir.getFileHandle('games.js');
      await verifyFile(file);
      handle = file;
      showState();
      await flush();
    } catch(error) {
      if (error.name !== 'AbortError') showState(error.name === 'NotFoundError' ?
        'Selecione a pasta data que contém games.js.' : 'Conexão recusada. '+error.message);
    } finally {
      $('#connect').disabled = false;
    }
  };
  $('#download').onclick = () => {
    const url = URL.createObjectURL(new Blob([catalogSource(snapshot())],{type:'text/javascript;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'games.js';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    state.textContent = 'Substitua data/games.js pelo arquivo baixado e recarregue a página.';
  };
  window.addEventListener('beforeunload', event => {
    if (writing || changed().length || input.dataset.editing) {
      event.preventDefault();
      event.returnValue = true;
    }
  });

  function mark(score) {
    for (const btn of $('#choices').children) btn.setAttribute('aria-pressed',Number(btn.value)===score);
    $('#removeScore').disabled = score == null;
    input.removeAttribute('aria-invalid');
    $('#hint').textContent = hint;
  }
  function setScore(score) {
    const game = queue[position];
    delete input.dataset.editing;
    mark(score);
    if (game.rating === score) return;
    game.rating = score;
    keepDraft();
    showState();
    clearTimeout(timer);
    if(handle) timer = setTimeout(flush,450);
  }
  function choose(value) {
    input.value = value ?? '';
    setScore(value);
  }
  for (let i=0;i<=11;i++) {
    const btn = document.createElement('button');
    btn.value = i;
    btn.textContent = i;
    btn.onclick = () => choose(i);
    $('#choices').append(btn);
  }
  $('#removeScore').onclick = () => choose(null);
  input.onfocus = () => input.select();
  input.oninput = () => {
    input.dataset.editing = 'true';
    const raw = input.value.trim();
    const n = Number(raw);
    if (/^\d{1,2}$/.test(raw) && valid(n)) mark(n);
    else {
      input.setAttribute('aria-invalid','true');
      $('#hint').textContent = 'Use um inteiro de 0 a 11. Para apagar, use Remover nota.';
    }
  };
  // Não salvar o primeiro dígito de uma nota ainda em digitação.
  input.onblur = () => {
    if (input.dataset.editing && !input.hasAttribute('aria-invalid')) {
      setScore(Number(input.value.trim()));
    }
  };

  function display() {
    delete input.dataset.editing;
    const game = queue[position];
    $('#review').hidden = !game;
    $('#position').textContent = game ? (position+1)+' de '+queue.length : 'Nenhum jogo';
    if(!game) return;
    $('#preview').replaceChildren(cover(game));
    $('#identity').innerHTML = '<h3>'+escapeText(game.title)+'</h3><p>'+
      [statusText[game.status],game.yearFinished,game.genre,time(game)].filter(Boolean).map(escapeText).join(' · ')+'</p>';
    if(game.meta.note) {
      const note = document.createElement('p');
      note.textContent = game.meta.note;
      $('#identity').append(note);
    }
    input.value = game.rating ?? '';
    mark(game.rating);
    $('#previous').disabled = position===0;
    $('#next').textContent = position===queue.length-1 ? 'Concluir ✓' : 'Próximo →';
  }

  function move(step) {
    if(input.hasAttribute('aria-invalid')) {
      input.focus();
      return;
    }
    input.onblur();
    flush();
    if (position+step >= queue.length) {
      if(changed().length && !handle) {
        showState('Fim da fila. Grave as alterações em data/games.js ou baixe a cópia antes de publicar.');
        return;
      }
      stop();
      render();
      return;
    }
    position = Math.max(0,position+step);
    display();
    input.focus({preventScroll:true});
    input.select();
  }
  input.onkeydown = e => {
    if(e.key === 'Enter') {e.preventDefault();move(1)}
    if(e.key === 'Escape') display();
  };
  $('#previous').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  function stop() {
    flush();
    panel.hidden = true;
  }
  $('#finish').onclick = () => {stop();render()};
  $('#rate').onclick = () => {
    panel.hidden = false;
    stats = false;
    render();
    $('#tabs').scrollIntoView({block:'start'});
    if(queue.length) input.focus({preventScroll:true});
  };
  showState();
  return {
    get active() {return !panel.hidden},
    stop,
    refresh(items) {
      $('#rate').hidden = !panel.hidden;
      $('.hero').hidden = !panel.hidden;
      if(panel.hidden) return;
      // Fixar a fila até o usuário mudar os filtros permite voltar após avaliar.
      queue = items;
      position = 0;
      display();
    }
  };
}
