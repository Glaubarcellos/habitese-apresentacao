/* Habitese v2 — Produção ao vivo (rota "producao", classes pr-).
   Trilho com os 11 agentes, palco com a saída de cada um e registro da produção.
   Em repouso: tudo pronto até a Conferência, que aguarda a aprovação. demo() roda do zero. */
(function () {
  'use strict';
  var HB = window.HB;
  if (!HB || !HB.register) return;

  var STEP = 1400;                       /* duração de cada agente na demonstração, em ms */
  var TOUR_DUR = 14;                     /* usado só enquanto o vídeo não informa a duração */
  var NARR_S = 30;
  var D, AG, T, root, els = {}, nodeEl = {}, hooks = null, K = 1;
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var S = { pk: 'profissional', st: {}, sel: 'editor', run: null, follow: true, fluxo: 'aprovar', t: 0, gpu: 0, base: 0, log: [], timers: [], fmt: '9x16', cap: 'instagram', man: null, emitting: false, reel: 'casa', muted: true };

  /* ---------- utilitários ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || root).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function ag(id) { return find(AG, id); }
  function num(a) { var n = AG.indexOf(a) + 1; return (n < 10 ? '0' : '') + n; }
  function file(kind, id) { return String((D.assets || {})[kind] || '').replace('{id}', id || ''); }
  function later(ms, fn) { var t = setTimeout(fn, ms); S.timers.push(t); return t; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function clock(sec) { sec = Math.max(0, Math.round(sec)); return two(Math.floor(sec / 60)) + ':' + two(sec % 60); }
  function hour(simSec, withSec) { var d = new Date(S.base + simSec * 1000); return two(d.getHours()) + ':' + two(d.getMinutes()) + (withSec ? ':' + two(d.getSeconds()) : ''); }
  function narrow() { return !!(window.matchMedia && window.matchMedia('(max-width:720px)').matches); }
  function initials(name) { return String(name || '').split(/\s+/).map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
  function textos() {
    if (D.roteiro && D.roteiro.narracao) return D.roteiro;
    for (var k in D) if (D[k] && typeof D[k] === 'object' && typeof D[k].narracao === 'string') return D[k];
    var im = D.imovel || {};   /* sem os textos do roteirista, a tela usa a ficha do imóvel */
    return { narracao: im.descricao || '', titulo: im.titulo || '', legendas: { instagram: im.descricao || '' }, hashtags: [] };
  }
  function wave(n, seed) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var h = 0.2 + 0.8 * Math.abs(Math.sin(i * 0.53 + seed) * Math.sin(i * 0.17 + seed * 1.7));
      if ((i + seed * 3) % 19 > 16) h *= 0.22;       /* pausa entre frases */
      out.push(Math.max(0.1, Math.min(1, h)));
    }
    return out;
  }

  var SVG = {
    check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.5l3 3 6.2-6.8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    user: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5" r="2.8" fill="currentColor"/><path d="M2.8 14c.5-2.9 2.5-4.3 5.2-4.3s4.700 1.400 5.200 4.300z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 2.600v10.800L13.500 8z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.800" fill="currentColor"/><path d="M5.300 7V5.200a2.700 2.700 0 0 1 5.400 0V7" fill="none" stroke="currentColor" stroke-width="1.700"/></svg>',
    mic: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.700" y="1.500" width="4.600" height="8" rx="2.300" fill="currentColor"/><path d="M3.500 7.500a4.500 4.500 0 0 0 9 0M8 12v2.500" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    redo: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.600-3.700M13 2.500v3h-3" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8.200 8 3l6 5.200V14H9.600v-3.600H6.400V14H2z" fill="currentColor"/></svg>',
    ig: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="3.500" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="8" cy="8" r="2.700" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="11.600" cy="4.400" r=".9" fill="currentColor"/></svg>',
    tt: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2v8.300a2.600 2.600 0 1 1-2.600-2.600M9 2c.3 2 1.600 3.300 3.600 3.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>',
    yt: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.500" y="3.500" width="13" height="9" rx="2.800" fill="none" stroke="currentColor" stroke-width="1.600"/><path d="M6.800 6v4l3.400-2z" fill="currentColor"/></svg>',
    vol: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.8L9 3v10l-3.7-3H2.5z" fill="currentColor"/><path d="M11.3 5.2a4 4 0 0 1 0 5.6M13.1 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.8L9 3v10l-3.7-3H2.5z" fill="currentColor"/><path d="M11.2 5.8l3.6 3.6M14.8 5.8l-3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6L13.5 3.8v4c0 3.3-2.3 5.6-5.5 6.8C4.8 13.4 2.5 11.1 2.5 7.8v-4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M5.5 8.1l1.8 1.8 3.4-3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    key: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5.6" cy="8" r="3.1" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.7 8h5.3M12 8v2.2M14 8v1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    seal: '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3l5.200 4.300 6.700-.9 2.800 6.200 6.200 2.800-.9 6.700L54.300 27l-4.300 5.200.9 6.700-6.200 2.800-2.800 6.200-6.700-.9L30 51.300 24.800 47l-6.700.9-2.800-6.200-6.200-2.800.9-6.700L5.700 27l4.300-5.200-.9-6.700 6.200-2.800 2.800-6.200 6.700.9z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><circle cx="30" cy="27" r="13.500" fill="currentColor" opacity=".16"/><path d="M23.500 27.500l4.600 4.600 8.800-9.600" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 49.500l-3 8 6-2.500 3 4.500 2-7M38 49.500l3 8-6-2.500-3 4.500-2-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
  };

  /* catálogo de vídeos reais produzidos para assistir no palco da produção */
  var REELS = [
    { id: 'casa', nome: 'Tour Real da Casa', sub: 'Flow · movimento real', v9: 'tour.mp4', v16: 'casa-tour-flow.mp4', p9: 'tour-poster.jpg', p16: 'tour-wide-poster.jpg', tag: 'Tour Real · Flow', hasAudio: false },
    { id: 'loteamento', nome: 'Loteamento Time-lapse', sub: 'Terreno → pronto', v9: 'loteamento-vertical.mp4', v16: 'loteamento-flow.mp4', p9: 'loteamento-poster.jpg', p16: 'loteamento-poster.jpg', tag: 'Time-lapse · Flow', hasAudio: false },
    { id: 'apresentadora', nome: 'Apresentadora PT-BR', sub: 'Com áudio · Avatar', v9: 'apresentadora-vertical.mp4', v16: 'apresentadora-habitese-flow.mp4', p9: 'apresentadora-poster.jpg', p16: 'apresentadora-poster.jpg', tag: 'Áudio PT-BR · Avatar Sintético', hasAudio: true, consent: 'CONSENT-HAB-2026-001' },
    { id: 'economico', nome: 'Modo Econômico CPU R$ 0', sub: 'FFmpeg Ken Burns', v9: 'tour-fotos-kenburns.mp4', v16: 'tour-fotos-kenburns.mp4', p9: 'tour-poster.jpg', p16: 'tour-poster.jpg', tag: 'Modo Econômico · CPU R$ 0', hasAudio: false }
  ];
  function reelById(id) { return find(REELS, id) || REELS[0]; }
  function reelSrc(r, fmt) { return fmt === '16x9' ? r.v16 : r.v9; }
  function reelPoster(r, fmt) { return fmt === '16x9' ? r.p16 : r.p9; }
  function ico(name) { return '<i class="pr-ico">' + SVG[name] + '</i>'; }
  /* vídeo com a foto por baixo: se o mp4 faltar ou demorar, a foto segura o quadro */
  function clipOver(video, poster, fotoId, alt) { return HB.ui.img(file('foto', fotoId), alt || '') + HB.ui.video(video, { poster: poster }); }
  /* capa do clipe; se ainda não existir, cai para a miniatura da foto */
  function poster(id, alt) { return '<img src="' + HB.asset(file('clipPoster', id)) + '" data-fb="' + HB.asset(file('thumb', id)) + '" alt="' + esc(alt || '') + '" loading="lazy">'; }
  function okb() { return '<i class="pr-okb">' + SVG.check + '</i>'; }

  /* ---------- pacote, tempos e custos ---------- */
  function pacote() { return find(D.pacotes, S.pk) || D.pacotes[0]; }
  function inPk(id) { return pacote().agentes.indexOf(id) >= 0; }
  function chain() { return AG.filter(function (a) { return inPk(a.id); }); }
  function firstPk(id) { for (var i = 0; i < D.pacotes.length; i++) if (D.pacotes[i].agentes.indexOf(id) >= 0) return D.pacotes[i]; return null; }
  function pedido() { return (D.pedidos && D.pedidos[0]) || { id: 1042, gpu: 0, min: 30, pacote: 'profissional' }; }
  function parseDur(s) {
    var n = (String(s).match(/\d+(?:[.,]\d+)?/g) || ['1']).map(function (x) { return parseFloat(x.replace(',', '.')); });
    var avg = n.reduce(function (a, b) { return a + b; }, 0) / n.length;
    return /min/.test(s) ? avg * 60 : avg;
  }
  function simDur(a) { return a.id === 'conferencia' ? 0 : parseDur(a.tempo) * K; }
  function usesGpu(a) { return /GPU/.test(a.custo + ' ' + a.ferramenta) && !/sem GPU/i.test(a.custo); }
  function gpuTotal() {
    var c = D.custos && D.custos.gpuPorImovel && D.custos.gpuPorImovel[1];
    return inPk('avatar') || !c ? pedido().gpu : c.central;
  }
  function gpuShare(a) {
    if (!usesGpu(a) || !inPk(a.id)) return 0;
    var tot = 0; chain().forEach(function (x) { if (usesGpu(x)) tot += parseDur(x.tempo); });
    return tot ? gpuTotal() * parseDur(a.tempo) / tot : 0;
  }
  function calibrate() {
    /* o pedido #1042 chega à Conferência com os minutos de HB.data.pedidos; os demais tempos seguem a mesma escala */
    var p = pedido(), pk = find(D.pacotes, p.pacote) || pacote(), sum = 0;
    for (var i = 0; i < AG.length; i++) {
      if (AG[i].id === 'conferencia') break;
      if (pk.agentes.indexOf(AG[i].id) >= 0) sum += parseDur(AG[i].tempo);
    }
    K = sum ? (p.min * 60) / sum : 1;
  }

  /* ---------- registro ---------- */
  function logMsg(a) {
    var n = D.ambientes.length, c = D.corretor, conf = D.conferencia || [];
    switch (a.id) {
      case 'recepcao': return 'Pedido #' + pedido().id + ' aberto: ' + n + ' fotos, ficha, CRECI e autorização conferidos.';
      case 'roteiro': return 'Narração de ' + NARR_S + ' s, ' + Object.keys(T.legendas).length + ' legendas e ' + T.hashtags.length + ' hashtags.';
      case 'voz': return 'Narração gravada em ' + clock(NARR_S).replace(/^0/, '') + ', voz padrão.';
      case 'video': return n + ' fotos viraram ' + n + ' clipes com movimento de câmera.';
      case 'avatar': return 'Apresentador gerado, com consentimento registrado.';
      case 'editor': return 'Vídeo montado em 9:16, 1:1 e 16:9, com legenda, marca e CRECI.';
      case 'conferencia':
        var r = conf.filter(function (x) { return x[2] === 'refeito'; })[0], m = r && find(D.ambientes, r[0]);
        return r ? 'Clipe ' + (m ? m.nome.toLowerCase() : r[0]) + ' com ' + HB.fmt.pct(r[1] * 100, 0) + ' de similaridade: refeito automaticamente.' : 'Todos os clipes conferem com as fotos.';
      case 'site': return 'Página no ar em ' + c.dominio + '.';
      case 'redes': return '3 posts agendados para amanhã às 11h30, com rótulo de IA.';
      case 'anuncios': return 'Campanha montada e pausada. Só o cliente ativa.';
      case 'entrega': return 'Entrega enviada para ' + c.nome + ' no WhatsApp.';
    }
    return a.sai;
  }
  function logAdd(id, msg, t, quiet) {
    var e = { id: id, msg: msg, t: t == null ? S.t : t };
    S.log.push(e);
    if (!quiet) renderLogLine(e, true);
  }
  function renderLogLine(e, anim) {
    var a = ag(e.id), list = els.log;
    var empty = $('.pr-log-empty', list); if (empty) empty.remove();
    var li = document.createElement('li');
    li.dataset.kind = a.humano ? 'hum' : 'maq';
    if (anim) li.className = 'pr-new';
    li.innerHTML = '<div><b>' + esc(a.nome) + '</b><time>' + hour(e.t, true) + '</time></div><span>' + esc(e.msg) + '</span>';
    list.appendChild(li);
    list.scrollTop = list.scrollHeight;
  }
  function renderLog() {
    els.log.innerHTML = S.log.length ? '' : '<li class="pr-log-empty">A produção começa em instantes.</li>';
    S.log.forEach(function (e) { renderLogLine(e, false); });
  }

  /* ---------- estado ---------- */
  function cancel() { S.timers.forEach(clearTimeout); S.timers = []; S.run = null; }
  function setFluxo(v) {
    S.fluxo = v;
    HB.state.fluxo = HB.state.fluxo || {};
    HB.state.fluxo.producao = v;
    S.emitting = true;
    try { HB.emit('fluxo'); } finally { S.emitting = false; }
    paintHead();
  }
  /* repouso: pronto até a Conferência, que aguarda a pessoa. final=true deixa tudo entregue. */
  function preset(final) {
    cancel();
    var t = 0, g = 0, hit = false;
    S.log = []; S.st = {};
    var ch = chain(), acc = [];
    ch.forEach(function (a) {
      if (a.id === 'conferencia' && !final) { hit = true; S.st[a.id] = 'aguarda'; acc.push([a, t, 'conf']); return; }
      if (hit) { S.st[a.id] = 'fila'; return; }
      t += simDur(a); g += gpuShare(a);
      S.st[a.id] = 'pronto';
      acc.push([a, t, a.id === 'conferencia' ? 'conf-ok' : '']);
    });
    AG.forEach(function (a) { if (!inPk(a.id)) S.st[a.id] = 'fora'; });
    S.t = t; S.gpu = g; S.base = Date.now() - t * 1000;
    acc.forEach(function (x) {
      logAdd(x[0].id, logMsg(x[0]), x[1], true);
      if (x[2] === 'conf') logAdd('conferencia', 'Aguardando a aprovação de uma pessoa da Habitese.', x[1], true);
      if (x[2] === 'conf-ok') logAdd('conferencia', 'Vídeo aprovado pela Habitese.', x[1], true);
    });
    S.fluxo = final ? 'pronto' : 'aprovar';
    S.follow = true;
  }
  function setStatus(id, st) {
    S.st[id] = st;
    paintNode(ag(id));
    paintWires();
    paintCount();
    if (id === S.sel) {
      paintStageHead();
      els.art.dataset.st = st;
      if (hooks && hooks.status) hooks.status(st);
    }
  }
  function working() { for (var i = 0; i < AG.length; i++) if (S.st[AG[i].id] === 'trab') return AG[i]; return null; }

  /* ---------- pintura: cabeçalho, nós, fios ---------- */
  function stTxt(a, html) {
    var st = S.st[a.id];
    return st === 'trab' ? 'trabalhando' : st === 'pronto' ? 'pronto' + (html ? '<span> · ' + esc(a.tempo) + '</span>' : ' · ' + a.tempo) : st === 'aguarda' ? 'aguarda aprovação' : st === 'fora' ? 'fora do pacote' : 'na fila';
  }
  function paintHead() {
    var w = working(), pill = els.estado;
    if (S.fluxo === 'pronto') { pill.className = 'pill ok'; pill.innerHTML = ico('check') + 'Entregue ao cliente'; }
    else if (S.fluxo === 'aprovar') { pill.className = 'pill human live'; pill.innerHTML = '<i class="dot"></i>Aguardando aprovação'; }
    else { pill.className = 'pill accent live'; pill.innerHTML = '<i class="dot"></i>Em produção' + (w ? ' · ' + esc(w.nome) : ''); }
    els.pacote.textContent = 'Pacote ' + pacote().nome;
    els.aprovar.hidden = S.st.conferencia !== 'aguarda';
    els.rodar.lastChild.textContent = S.run && S.fluxo === 'rodando' ? 'Reiniciar' : S.fluxo === 'pronto' ? 'Rodar de novo' : 'Rodar a produção';
    els.tempo.parentNode.dataset.on = S.fluxo === 'rodando' ? '1' : '0';
    els.gpu.parentNode.dataset.on = (w && usesGpu(w)) ? '1' : '0';
    paintMeters();
  }
  function paintMeters() {
    els.tempo.textContent = clock(S.t);
    els.gpu.textContent = HB.fmt.brl(S.gpu, 2);
  }
  function paintCount() {
    var ch = chain(), done = ch.filter(function (a) { return S.st[a.id] === 'pronto'; }).length;
    els.count.innerHTML = '<b>' + done + ' de ' + ch.length + '</b> prontos';
  }
  function paintNode(a) {
    var b = nodeEl[a.id]; if (!b) return;
    b.dataset.st = S.st[a.id];
    b.setAttribute('aria-pressed', String(a.id === S.sel));
    $('small', b).innerHTML = stTxt(a, true);
    b.setAttribute('aria-label', num(a) + ' ' + a.nome + ', ' + stTxt(a));
  }
  function paintNodes() { AG.forEach(paintNode); paintCount(); }

  function roundPath(p, r) {
    var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 1; i < p.length - 1; i++) {
      var a = p[i - 1], b = p[i], c = p[i + 1];
      var l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      var rr = Math.min(r, l1 / 2, l2 / 2);
      if (!l1 || !l2) continue;
      var p1 = [b[0] + (a[0] - b[0]) * rr / l1, b[1] + (a[1] - b[1]) * rr / l1];
      var p2 = [b[0] + (c[0] - b[0]) * rr / l2, b[1] + (c[1] - b[1]) * rr / l2];
      d += 'L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'Q' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    var z = p[p.length - 1];
    return d + 'L' + z[0].toFixed(1) + ' ' + z[1].toFixed(1);
  }
  /* liga dois nós: reto se vizinhos, por fora se pula alguém, em S se troca de linha */
  function route(a, b, skip, W, rowBottom) {
    var g = 7;
    if (Math.abs(a.y - b.y) < 3) {
      var sx = a.x + a.r + g, ex = b.x - b.r - g;
      if (!skip) return roundPath([[sx, a.y], [ex, a.y]], 0);
      var lane = a.y - a.r - 10;
      return roundPath([[sx, a.y], [sx + 12, a.y], [sx + 12, lane], [ex - 12, lane], [ex - 12, a.y], [ex, a.y]], 10);
    }
    if (Math.abs(a.x - b.x) < 3) {
      if (!skip) return roundPath([[a.x, a.y + a.r + 4], [a.x, b.y - b.r - 4]], 0);
      var lx = a.x - a.r - 11;
      return roundPath([[a.x - a.r - 4, a.y], [lx, a.y], [lx, b.y], [b.x - b.r - 4, b.y]], 8);
    }
    var xr = W - 15, xl = 15, ym = rowBottom + (b.y - b.r - rowBottom) * 0.3;
    return roundPath([[a.x + a.r + g, a.y], [xr, a.y], [xr, ym], [xl, ym], [xl, b.y], [b.x - b.r - g, b.y]], 12);
  }
  function drawWires() {
    var rb = els.rail.getBoundingClientRect();
    if (!rb.width) return;
    els.wires.setAttribute('viewBox', '0 0 ' + rb.width.toFixed(1) + ' ' + rb.height.toFixed(1));
    var pos = {};
    AG.forEach(function (a) {
      var d = $('.pr-disc', nodeEl[a.id]), w = d.offsetWidth, x = 0, y = 0, n = d;
      while (n && n !== els.rail) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      pos[a.id] = { x: x + w / 2, y: y + w / 2, r: w / 2, bottom: y + nodeEl[a.id].offsetHeight };
    });
    var ch = chain(), html = '';
    for (var i = 0; i < ch.length - 1; i++) {
      var a = ch[i], b = ch[i + 1], pa = pos[a.id], pb = pos[b.id];
      var skip = AG.indexOf(b) - AG.indexOf(a) > 1, rowBottom = pa.bottom;
      AG.forEach(function (x) { if (Math.abs(pos[x.id].y - pa.y) < 3) rowBottom = Math.max(rowBottom, pos[x.id].bottom); });
      var d = route(pa, pb, skip, rb.width, rowBottom);
      html += '<path class="pr-w-base' + (skip ? ' pr-skip' : '') + '" d="' + d + '"/>' +
        '<path class="pr-w-fill' + (a.humano ? ' pr-hum' : '') + '" pathLength="1" data-w="' + a.id + '" d="' + d + '"/>' +
        '<path class="pr-w-flow" data-wf="' + b.id + '" d="' + d + '"/>';
    }
    els.wires.innerHTML = html;
    paintWires();
  }
  function paintWires() {
    $$('[data-w]', els.wires).forEach(function (p) { p.classList.toggle('pr-on', S.st[p.dataset.w] === 'pronto'); });
    $$('[data-wf]', els.wires).forEach(function (p) { p.classList.toggle('pr-on', S.st[p.dataset.wf] === 'trab'); });
  }

  /* ---------- palco ---------- */
  function pillFor(a, st) {
    if (st === 'trab') return '<span class="pill ' + (a.humano ? 'human' : 'accent') + ' live"><i class="dot"></i>Trabalhando</span>';
    if (st === 'pronto') return '<span class="pill ' + (a.humano ? 'human' : 'ok') + '">' + ico('check') + 'Pronto · ' + esc(a.tempo) + '</span>';
    if (st === 'aguarda') return '<span class="pill human live"><i class="dot"></i>Aguarda uma pessoa</span>';
    if (st === 'fora') return '<span class="pill">Fora do pacote</span>';
    return '<span class="pill">Na fila · prévia da entrega</span>';
  }
  function paintStageHead() {
    var a = ag(S.sel), st = S.st[a.id];
    els.stage.dataset.kind = a.humano ? 'hum' : 'maq';
    if (els.stage.dataset.run !== a.id + st) {       /* a barra do topo do palco acompanha o agente que trabalha */
      els.stage.dataset.run = a.id + st;
      els.stage.classList.remove('pr-run');
      if (st === 'trab') { void els.stage.offsetWidth; els.stage.classList.add('pr-run'); }
    }
    els.stageNum.textContent = num(a);
    els.stageTtl.innerHTML = esc(a.nome) + ' <span>' + esc(a.curto) + '</span>';
    els.stagePill.innerHTML = pillFor(a, st);
    els.follow.hidden = !(S.run && S.fluxo === 'rodando' && !S.follow);
  }
  function renderStage(opts) {
    if (hooks && hooks.destroy) { try { hooks.destroy(); } catch (e) { } }
    hooks = null;
    var a = ag(S.sel), st = S.st[a.id];
    paintStageHead();
    var art = (ARTS[a.id] || ARTS.padrao)(a, st), banner = '';
    if (st === 'fora') {
      var fp = null;
      for (var i = D.pacotes.length - 1; i >= 0; i--) if (D.pacotes[i].agentes.indexOf(a.id) >= 0) fp = D.pacotes[i];
      banner = '<div class="pr-banner"><span><b>Fora do pacote ' + esc(pacote().nome) + '.</b> ' + (fp ? 'Entra a partir do ' + esc(fp.nome) + '.' : '') + '</span>' +
        (fp ? '<button class="btn sm ghost" data-pr-pk="' + fp.id + '">Ver com o ' + esc(fp.nome) + '</button>' : '') + '</div>';
    }
    els.art.dataset.st = st;
    els.art.dataset.kind = a.humano ? 'hum' : 'maq';
    els.art.innerHTML = banner + art.html;
    els.art.classList.remove('pr-in'); void els.art.offsetWidth; els.art.classList.add('pr-in');
    hooks = art.init ? (art.init(els.art, { st: st, fast: !!(opts && opts.fast) }) || null) : null;
    var est = 'Estimativa. Custos e tempos ainda não foram medidos por nós.';
    els.ficha.innerHTML = '<p class="pr-ficha-faz"><span class="mono">O que faz</span>' + esc(a.faz) + '</p>' +
      '<div class="pr-ficha-g">' +
      '<div class="pr-io"><span><small>Recebe</small><strong>' + esc(a.entra) + '</strong></span><i>' + SVG.arrow + '</i><span><small>Entrega</small><strong>' + esc(a.sai) + '</strong></span></div>' +
      '<div><small>Ferramenta</small><strong>' + esc(a.ferramenta) + '</strong></div>' +
      '<div><small>Custo</small><strong><span class="est" title="' + est + '">' + esc(a.custo) + '</span></strong></div>' +
      '<div><small>Tempo</small><strong><span class="est" title="' + est + '">' + esc(a.tempo) + '</span></strong></div>' +
      '</div>';
  }
  function select(id, opts) {
    if (!ag(id)) return;
    var old = S.sel; S.sel = id;
    if (old !== id && nodeEl[old]) nodeEl[old].setAttribute('aria-pressed', 'false');
    nodeEl[id].setAttribute('aria-pressed', 'true');
    renderStage(opts);
  }

  /* ---------- artefatos ---------- */
  var ARTS = {};
  ARTS.padrao = function (a) { return { html: '<div class="pr-a"><p class="lead">' + esc(a.sai) + '</p></div>' }; };

  ARTS.recepcao = function () {
    var im = D.imovel, n = D.ambientes.length;
    var ths = D.ambientes.map(function (m, i) {
      return '<figure class="pr-th media" style="--i:' + i + '">' + HB.ui.img(file('thumb', m.id), 'Foto: ' + m.nome) + '<figcaption>' + esc(m.nome) + '</figcaption>' + okb() + '</figure>';
    }).join('');
    var checks = [
      [n + ' fotos recebidas', 'Todas com boa luz'],
      ['Ficha do imóvel completa', [im.tipo, im.area + ' m²', im.quartos + ' quartos', im.vagas + ' vaga' + (im.vagas > 1 ? 's' : ''), HB.fmt.brl(im.preco)].join(' · ')],
      ['CRECI conferido', D.corretor.creci],
      ['Autorização do proprietário', 'Registrada para este imóvel']
    ].map(function (c, i) { return '<li style="--i:' + i + '">' + okb() + '<div><strong>' + esc(c[0]) + '</strong><small>' + esc(c[1]) + '</small></div></li>'; }).join('');
    return { html: '<div class="pr-a pr-a-rec"><div class="pr-ths">' + ths + '</div><div><div class="pr-ticket"><span class="mono">Pedido</span><b class="num">#' + pedido().id + '</b><span>aberto pelo WhatsApp</span></div><ul class="pr-checks">' + checks + '</ul></div></div>' };
  };

  ARTS.roteiro = function () {
    var nets = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']].filter(function (n) { return T.legendas[n[0]]; });
    if (!T.legendas[S.cap]) S.cap = nets[0][0];
    var words = T.narracao.split(/\s+/).length;
    function capHtml() {
      return '<div class="pr-cap-who"><i class="pr-av">' + initials(D.corretor.nome) + '</i>' + esc(D.corretor.marca) + '<small>legenda</small></div><p>' + esc(T.legendas[S.cap]) + '</p><div class="pr-tags">' + T.hashtags.map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('') + '</div>';
    }
    function mark(t) { return esc(t).replace(/CRECI-[A-Z]{2} [\d-]+(?:-[A-Z])?/g, function (m) { return '<mark>' + m + '</mark>'; }); }
    var html = '<div class="pr-a pr-a-rot"><div class="pr-script"><div class="pr-script-top"><span class="mono">Narração · ' + NARR_S + ' segundos</span><span class="mono num">' + words + ' palavras</span></div>' +
      '<p class="pr-type"><span class="pr-ghost" aria-hidden="true">' + esc(T.narracao) + '</span><span class="pr-typed"></span></p>' +
      '<div class="pr-script-ttl"><span class="mono">Título do vídeo e da página</span><strong>' + esc(T.titulo) + '</strong></div></div>' +
      '<div class="pr-caps"><div class="pr-tabs" role="tablist" aria-label="Legenda por rede">' + nets.map(function (n) { return '<button role="tab" data-pr-cap="' + n[0] + '" aria-selected="' + (n[0] === S.cap) + '">' + n[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pr-cap" role="tabpanel">' + capHtml() + '</div></div></div>';
    return {
      html: html,
      init: function (el, ctx) {
        var out = $('.pr-typed', el), txt = T.narracao, t0 = performance.now(), dur = ctx.fast ? 1050 : 2300, raf = 0, tm = 0, fin = false;
        function done() { if (fin) return; fin = true; out.innerHTML = mark(txt); }
        function frame(now) {
          var p = Math.min(1, (now - t0) / dur);
          if (p >= 1) { done(); return; }
          out.innerHTML = esc(txt.slice(0, Math.round(p * txt.length))) + '<i class="pr-caret"></i>';
          raf = requestAnimationFrame(frame);
        }
        if (REDUCED) done(); else { raf = requestAnimationFrame(frame); tm = setTimeout(done, dur + 400); }
        return {
          destroy: function () { cancelAnimationFrame(raf); clearTimeout(tm); },
          click: function (e) {
            var b = e.target.closest('[data-pr-cap]'); if (!b) return;
            S.cap = b.dataset.prCap;
            $$('[data-pr-cap]', el).forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
            $('.pr-cap', el).innerHTML = capHtml();
          }
        };
      }
    };
  };

  ARTS.voz = function () {
    var bars = wave(narrow() ? 52 : 84, 2.3), words = T.narracao.split(/\s+/);
    var html = '<div class="pr-a pr-a-voz"><div class="pr-player"><button class="pr-play" type="button" aria-label="Pausar a prévia">' + ico('pause') + '</button>' +
      '<div class="pr-wave" aria-hidden="true">' + bars.map(function (h, i) { return '<i style="--h:' + h.toFixed(2) + ';--i:' + i + '"></i>'; }).join('') + '</div>' +
      '<span class="pr-clock"><b>0:00</b> / ' + clock(NARR_S).replace(/^0/, '') + '</span></div>' +
      '<p class="pr-kara">' + words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' ') + '</p>' +
      '<div class="pr-voices"><div class="pr-voice pr-sel"><i>' + ico('mic') + '</i><div><strong>Voz padrão</strong><small>Português do Brasil, em uso neste pedido</small></div></div>' +
      '<div class="pr-voice"><i>' + ico('lock') + '</i><div><strong>Voz do corretor</strong><small>Voz clonada só com consentimento registrado</small></div></div></div>' +
      '<span class="pr-a-note">Prévia visual da narração. A demonstração não tem áudio.</span></div>';
    return {
      html: html,
      init: function (el) {
        var bs = $$('.pr-wave i', el), ws = $$('.pr-kara span', el), ck = $('.pr-clock b', el), btn = $('.pr-play', el);
        var t = 0, last = performance.now(), on = true, raf = 0, li = -1, lw = -1;
        function paint() {
          var p = t / NARR_S, bi = Math.floor(p * bs.length), wi = Math.floor(p * ws.length + 0.5);
          if (bi !== li) { bs.forEach(function (b, i) { b.classList.toggle('pr-past', i < bi); b.classList.toggle('pr-now', i === bi || i === bi + 1); }); li = bi; }
          if (wi !== lw) { ws.forEach(function (w, i) { w.classList.toggle('pr-past', i < wi); }); lw = wi; }
          ck.textContent = clock(Math.floor(t)).replace(/^0/, '');
        }
        function frame(now) {
          var dt = (now - last) / 1000; last = now;
          if (on) { t += dt; if (t >= NARR_S) t = 0; paint(); }
          raf = requestAnimationFrame(frame);
        }
        if (REDUCED) { t = NARR_S * 0.4; on = false; paint(); btn.innerHTML = ico('play'); }
        else raf = requestAnimationFrame(frame);
        return {
          destroy: function () { cancelAnimationFrame(raf); },
          click: function (e) {
            if (!e.target.closest('.pr-play')) return;
            on = !on; last = performance.now();
            btn.innerHTML = ico(on ? 'pause' : 'play');
            btn.setAttribute('aria-label', on ? 'Pausar a prévia' : 'Tocar a prévia');
            if (on && !raf) raf = requestAnimationFrame(frame);
          }
        };
      }
    };
  };

  ARTS.video = function () {
    var cells = D.ambientes.map(function (m, i) {
      return '<figure class="pr-cell" data-s="foto" data-id="' + m.id + '" style="--i:' + i + '"><div class="media">' + HB.ui.img(file('foto', m.id), 'Foto: ' + m.nome) + '</div>' +
        '<span class="pr-cell-tag">foto</span><figcaption>' + esc(m.nome) + '<small>' + two(i + 1) + '</small></figcaption></figure>';
    }).join('');
    var regra = (D.regras || []).filter(function (r) { return /alterad/i.test(r[0]); })[0];
    return {
      html: '<div class="pr-a pr-a-vid"><div class="pr-strip">' + cells + '</div><div class="pr-vid-foot"><span class="pill accent">Só movimento de câmera</span><span>' + esc(regra ? regra[0] + '.' : 'O imóvel não pode ser alterado.') + ' Cada foto vira um clipe vertical.</span></div></div>',
      init: function (el, ctx) {
        var tms = [], ran = false;
        function run(fast) {
          if (ran) return; ran = true;
          $$('.pr-cell', el).forEach(function (c, i) {
            var at = 320 + i * (fast ? 150 : 210);
            tms.push(setTimeout(function () { c.dataset.s = 'gerando'; }, REDUCED ? 0 : at));
            tms.push(setTimeout(function () {
              var m = $('.media', c);
              m.insertAdjacentHTML('beforeend', HB.ui.video(file('clip', c.dataset.id), { poster: file('clipPoster', c.dataset.id) }));
              c.dataset.s = 'clipe';
              $('.pr-cell-tag', c).textContent = 'clipe de 4 s';
            }, REDUCED ? 0 : at + 430));
          });
        }
        if (ctx.st === 'trab' || ctx.st === 'pronto') run(ctx.fast);
        return { destroy: function () { tms.forEach(clearTimeout); }, status: function (st) { if (st === 'trab' || st === 'pronto') run(true); } };
      }
    };
  };

  ARTS.avatar = function () {
    var ini = initials(D.corretor.nome), bars = '', n = 56, w = wave(n, 5.1);
    for (var i = 0; i < n; i++) {
      var len = 7 + w[i] * 17;
      bars += '<g transform="rotate(' + (i * 360 / n).toFixed(2) + ' 100 100)"><rect class="pr-orb-bar" style="--i:' + (i * 7 % 13) + '" x="98.6" y="' + (34 - len).toFixed(1) + '" width="2.800" height="' + len.toFixed(1) + '" rx="1.400"/></g>';
    }
    var regra = (D.regras || []).filter(function (r) { return /consentimento/i.test(r[0] + r[1]); })[0];
    var html = '<div class="pr-a pr-a-ava"><div class="pr-orb-wrap"><div class="pr-orb"><i class="pr-orb-ring"></i><i class="pr-orb-ring"></i><svg viewBox="0 0 200 200" aria-hidden="true">' + bars + '</svg>' +
      '<div class="pr-orb-core" role="img" aria-label="Apresentadora sintética PT-BR"><img src="' + HB.asset('avatar-apresentadora.jpg') + '" alt="Apresentadora sintética" onerror="this.remove()"><b>' + ini + '</b></div></div><span class="pr-orb-cap pill accent live"><i class="dot"></i>Fala PT-BR sincronizada</span></div>' +
      '<div class="pr-ava-side"><div class="pr-seal"><i class="pr-seal-ico">' + SVG.seal + '</i><div><span class="pr-consent-code">CONSENT-HAB-2026-001 · Regra #2</span><strong>Avatar 100% Sintético · Consentimento registrado</strong><small>Uso liberado com registro auditável e revogável. ' + (regra ? esc(regra[1].replace(/ para avatar.*$/, '.')) : 'Sem clonagem sem consentimento explícito.') + '</small></div></div>' +
      '<div class="pr-ava-player"><div class="media pr-ava-vid">' + HB.ui.video('apresentadora-habitese-flow.mp4', { poster: 'apresentadora-poster.jpg', attrs: 'controls data-pr-avvid' }) + '</div>' +
      '<div class="pr-ava-bar"><button type="button" class="btn sm" data-pr-avsound>' + ico('vol') + '<span>Ouvir apresentadora PT-BR</span></button><small>Prévia real gerada no Flow com áudio PT-BR</small></div></div>' +
      '</div></div>';
    return {
      html: html,
      init: function (el) {
        var v = $('[data-pr-avvid]', el), btn = $('[data-pr-avsound]', el);
        function syncBtn() {
          if (!v || !btn) return;
          var on = !v.muted && !v.paused;
          btn.innerHTML = ico(on ? 'vol' : 'mute') + '<span>' + (on ? 'Som PT-BR ligado' : 'Ouvir apresentadora PT-BR') + '</span>';
          btn.classList.toggle('human', on);
        }
        if (v) { v.addEventListener('volumechange', syncBtn); v.addEventListener('play', syncBtn); v.addEventListener('pause', syncBtn); }
        return {
          click: function (e) {
            if (!e.target.closest('[data-pr-avsound]') || !v) return;
            v.muted = !v.muted;
            if (!v.muted) { v.volume = 1; try { var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (er) { } }
            syncBtn();
          }
        };
      }
    };
  };

  function starts(dur) {
    var n = D.ambientes.length, m = S.man;
    if (m && m.length === n && m[n - 1] < dur) return m;
    return D.ambientes.map(function (_, i) { return i * dur / n; });
  }
  ARTS.editor = function () {
    var c = D.corretor, n = D.ambientes.length, eq = starts(TOUR_DUR), curReel = reelById(S.reel);
    function w(i, st, dur) { return (((i + 1 < n ? st[i + 1] : dur) - st[i]) / dur * 100).toFixed(2); }
    var clips = D.ambientes.map(function (m, i) { return '<button type="button" data-pr-seg="' + i + '" style="flex:' + w(i, eq, TOUR_DUR) + ' 1 0;background-image:url(' + HB.asset(file('thumb', m.id)) + ')" aria-label="Ir para ' + esc(m.nome) + '"><span>' + esc(m.nome) + '</span></button>'; }).join('');
    var caps = D.ambientes.map(function (m, i) { return '<span data-pr-capseg="' + i + '" style="flex:' + w(i, eq, TOUR_DUR) + ' 1 0">' + esc(m.legenda) + '</span>'; }).join('');
    var fmts = [['9x16', '9:16', 'Vertical'], ['1x1', '1:1', 'Quadrado'], ['16x9', '16:9', 'Horizontal']];
    var reelBtns = REELS.map(function (r) {
      return '<button type="button" class="pr-reel-btn" data-pr-reel="' + r.id + '" aria-pressed="' + (r.id === curReel.id) + '">' +
        '<b>' + (r.hasAudio ? ico('vol') : ico('play')) + esc(r.nome) + '</b><small>' + esc(r.sub) + '</small></button>';
    }).join('');
    var html = '<div class="pr-reel-bar"><div class="pr-reel-h"><span class="mono">Qual vídeo real assistir</span><span class="pr-reel-badge" data-pr-rtag>' + esc(curReel.tag) + '</span></div>' +
      '<div class="pr-reel-pick" role="group" aria-label="Escolher vídeo real da produção">' + reelBtns + '</div>' +
      '<div class="pr-consent-bar" data-pr-consent' + (curReel.consent ? '' : ' hidden') + '>' + ico('shield') + '<span><b>CONSENT-HAB-2026-001</b> · Avatar 100% Sintético (Regra #2) · Consentimento obrigatório registrado e auditável</span></div></div>' +
      '<div class="pr-a pr-a-ed" data-fmt="' + S.fmt + '" data-reel="' + curReel.id + '"><div class="pr-ed-col"><div class="pr-ed-view"><div class="pr-frame"><div class="pr-screen">' +
      HB.ui.video(reelSrc(curReel, S.fmt), { poster: reelPoster(curReel, S.fmt), attrs: 'data-v="main" controls' }) +
      '<div class="pr-ov pr-ov-brand"><i>' + SVG.home + '</i>' + esc(c.marca) + '</div>' +
      '<div class="pr-ov pr-ov-cap" aria-live="off"><span>' + esc(D.ambientes[0].legenda) + '</span></div>' +
      '<div class="pr-ov pr-ov-creci">' + esc(c.creci) + '</div><div class="pr-ov pr-ov-prog"><i></i></div></div></div></div>' +
      '<div class="pr-ed-ctrls"><div class="pr-fmt" role="group" aria-label="Formato do vídeo">' + fmts.map(function (f) { return '<button type="button" data-pr-fmt="' + f[0] + '" aria-pressed="' + (f[0] === S.fmt) + '" aria-label="' + f[2] + ', ' + f[1] + '" title="' + f[2] + '"><i></i>' + f[1] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="pr-sound-btn" data-pr-sound aria-pressed="' + (!S.muted) + '" title="Ligar ou desligar o som do vídeo">' + ico(S.muted ? 'mute' : 'vol') + '<span>' + (S.muted ? 'Som mudo' : 'Som ligado') + '</span></button></div></div>' +
      '<div class="pr-ed-side"><span class="mono"><span>Linha do tempo</span><span>escolha um clipe para pular</span></span>' +
      '<div class="pr-tl"><span class="mono">Clipes</span><div class="pr-tl-track pr-tl-clips">' + clips + '</div>' +
      '<span class="mono">Narração</span><div class="pr-tl-track pr-tl-wave" aria-hidden="true">' + wave(narrow() ? 56 : 72, 2.3).map(function (h) { return '<i style="--h:' + h.toFixed(2) + '"></i>'; }).join('') + '</div>' +
      '<span class="mono">Legenda</span><div class="pr-tl-track pr-tl-caps">' + caps + '</div>' +
      '<span class="mono">Marca</span><div class="pr-tl-track pr-tl-brand"><span>' + esc(c.marca) + ' · ' + esc(c.creci) + '</span></div><i class="pr-tl-head"></i></div>' +
      '<div class="pr-ed-out">' + fmts.map(function (f) { return '<span title="' + f[2] + '">' + okb() + f[0] + '.mp4</span>'; }).join('') + '</div></div></div>';
    return {
      html: html,
      init: function (el) {
        var box = $('.pr-a-ed', el), screen = $('.pr-screen', el), v = $('video[data-v="main"]', el), cap = $('.pr-ov-cap', el), prog = $('.pr-ov-prog i', el), head = $('.pr-tl-head', el);
        var track = $('.pr-tl-clips', el), segs = $$('[data-pr-seg]', el), cs = $$('[data-pr-capseg]', el);
        var sbtn = $('[data-pr-sound]', el), rtag = $('[data-pr-rtag]', el), consentBar = $('[data-pr-consent]', el);
        var t0 = performance.now(), raf = 0, cur = -1, lastDur = 0;
        function live(vd) { return vd && vd.readyState >= 2 && isFinite(vd.duration) && vd.duration > 0; }
        function paintSound() {
          var on = v && !v.muted;
          S.muted = !on;
          sbtn.setAttribute('aria-pressed', String(on));
          sbtn.innerHTML = ico(on ? 'vol' : 'mute') + '<span>' + (on ? 'Som ligado' : 'Ligar som') + '</span>';
        }
        function loadVideo(wantUnmute) {
          var r = reelById(S.reel), src = HB.asset(reelSrc(r, S.fmt)), post = HB.asset(reelPoster(r, S.fmt));
          box.dataset.fmt = S.fmt;
          box.dataset.reel = r.id;
          rtag.textContent = r.tag;
          consentBar.hidden = !r.consent;
          $$('[data-pr-fmt]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.prFmt === S.fmt)); });
          $$('[data-pr-reel]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.prReel === r.id)); });
          if (v.getAttribute('src') !== src) {
            var keepT = live(v) ? v.currentTime : 0;
            v.src = src;
            v.poster = post;
            v.load();
            if (r.id === 'casa' && keepT > 0.2) {
              v.addEventListener('loadedmetadata', function once() {
                v.removeEventListener('loadedmetadata', once);
                try { if (isFinite(v.duration) && v.duration > 0) v.currentTime = keepT % v.duration; } catch (e) { }
              });
            }
          }
          if (wantUnmute === true) { v.muted = false; v.volume = 1; }
          else if (wantUnmute === false) { v.muted = true; }
          else { v.muted = S.muted; }
          paintSound();
          try { var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
        }
        function layout(dur) {
          var st = starts(dur);
          segs.forEach(function (s, i) { s.style.flex = w(i, st, dur) + ' 1 0'; });
          cs.forEach(function (s, i) { s.style.flex = w(i, st, dur) + ' 1 0'; });
          lastDur = dur;
        }
        function frame(now) {
          var ok = live(v) && !v.paused, dur = live(v) ? v.duration : TOUR_DUR;
          var t = ok ? v.currentTime : ((now - t0) / 1000) % dur;
          if (Math.abs(dur - lastDur) > 0.05) layout(dur);
          var st = starts(dur), i = 0;
          for (var k = 0; k < st.length; k++) if (t >= st[k]) i = k;
          if (i !== cur) {
            cur = i;
            var r = reelById(S.reel);
            var txtCap = r.id === 'casa' ? D.ambientes[i].legenda : r.id === 'loteamento' ? 'Evolução time-lapse do loteamento' : r.id === 'apresentadora' ? 'Apresentadora PT-BR · Avatar sintético' : 'Modo econômico · CPU R$ 0';
            cap.innerHTML = '<span>' + esc(txtCap) + '</span>';
            screen.style.backgroundImage = 'url(' + HB.asset(file('foto', D.ambientes[i].id)) + ')';
            segs.forEach(function (s, k) { s.classList.toggle('pr-cur', k === i); });
            cs.forEach(function (s, k) { s.classList.toggle('pr-cur', k === i); });
          }
          var p = Math.min(1, t / dur);
          prog.style.width = (p * 100).toFixed(2) + '%';
          head.style.left = (track.offsetLeft + p * track.offsetWidth).toFixed(1) + 'px';
          raf = requestAnimationFrame(frame);
        }
        v.addEventListener('volumechange', paintSound);
        loadVideo();
        frame(performance.now());
        if (REDUCED) { cancelAnimationFrame(raf); raf = 0; }
        return {
          destroy: function () { cancelAnimationFrame(raf); },
          click: function (e) {
            var rl = e.target.closest('[data-pr-reel]');
            if (rl) {
              S.reel = rl.dataset.prReel;
              var picked = reelById(S.reel);
              cur = -1;
              loadVideo(picked.hasAudio ? true : undefined);
              HB.toast(picked.hasAudio ? 'Apresentadora PT-BR com som ativado' : 'Assistindo: ' + picked.nome);
              return;
            }
            var sb = e.target.closest('[data-pr-sound]');
            if (sb) {
              v.muted = !v.muted;
              if (!v.muted) { v.volume = 1; try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (er) { } }
              paintSound();
              return;
            }
            var f = e.target.closest('[data-pr-fmt]'); if (f) { S.fmt = f.dataset.prFmt; loadVideo(); return; }
            var s = e.target.closest('[data-pr-seg]');
            if (s) {
              var dur = live(v) ? v.duration : TOUR_DUR, at = starts(dur)[+s.dataset.prSeg] + 0.03;
              if (live(v)) { try { v.currentTime = at; } catch (er) { } }
              t0 = performance.now() - at * 1000;
              if (!raf) frame(performance.now()), cancelAnimationFrame(raf), raf = 0;
            }
          }
        };
      }
    };
  };

  ARTS.conferencia = function () {
    var metricsByRoom = {
      fachada: ['0,97', '0,06', '0,96'],
      sala: ['0,95', '0,08', '0,94'],
      cozinha: ['0,81 → 0,94', '0,22 → 0,09', '0,80 → 0,93'],
      quarto: ['0,96', '0,07', '0,95'],
      banheiro: ['0,94', '0,09', '0,93'],
      varanda: ['0,93', '0,10', '0,92']
    };
    var rows = (D.conferencia || []).map(function (r, i) {
      var m = find(D.ambientes, r[0]) || { nome: r[0], id: r[0] }, re = r[2] === 'refeito';
      var mt = metricsByRoom[m.id] || ['0,95', '0,08', '0,94'];
      return '<div class="pr-sim-row" data-r="' + esc(r[2]) + '" style="--i:' + i + ';--v:' + r[1] + '">' +
        '<div class="pr-pair"><span class="media">' + HB.ui.img(file('thumb', m.id), 'Foto original') + '</span>' + ico('arrow') + '<span class="media">' + poster(m.id, 'Clipe gerado') + '</span></div>' +
        '<div class="pr-sim-who"><strong>' + esc(m.nome) + '</strong>' + (re ? '<span class="pill crit">' + ico('redo') + 'barrado (alucinação) → refeito</span>' : '<small>' + ico('check') + 'confere com a foto</small>') +
        '<span class="pr-qg-nums">DINOv2 ' + mt[0] + ' · LPIPS ' + mt[1] + ' · SSIM ' + mt[2] + '</span></div>' +
        '<div class="pr-bar"><i></i></div><b class="num">' + HB.fmt.pct(r[1] * 100, 0) + '</b></div>';
    }).join('');
    var qgHeader = '<div class="pr-qg-banner"><div class="pr-qg-top"><span class="pill accent live"><i class="dot"></i>Quality Gate anti-alucinação</span>' +
      '<div class="pr-qg-pills"><code>DINOv2</code><code>LPIPS</code><code>SSIM</code></div></div>' +
      '<p>Cada quadro é comparado à foto original. Qualquer cena que deforme móveis, paredes ou arquitetura é barrada e reprocessada automaticamente antes da aprovação humana.</p>' +
      '<div class="pr-qg-guards"><span>' + ico('key') + '<code>idempotency_key: hab-' + pedido().id + '-v1</code><small>zero duplicidade</small></span>' +
      '<span>' + ico('shield') + '<b>Trava de custo: R$ 25/lote</b><small>corte automático de GPU</small></span></div></div>';
    var html = '<div class="pr-a pr-a-conf"><div class="pr-sim">' + qgHeader + '<div class="pr-sim-row pr-sim-head"><span>Foto e clipe</span><span>Ambiente · DINOv2 / LPIPS / SSIM</span><span>Fidelidade</span><span></span></div>' + rows + '</div>' +
      '<div class="pr-apv"><div class="pr-apv-v media">' + clipOver(file('tour'), file('tourPoster'), D.ambientes[0].id, 'Vídeo do imóvel') + '<div class="pr-stamp" hidden><div><b>APROVADO</b><span>Habitese · #' + pedido().id + '</span></div></div></div>' +
      '<button class="btn human" type="button" data-pr-act="aprovar">Aprovar vídeo</button><small></small></div></div>';
    return {
      html: html,
      init: function (el, ctx) {
        var btn = $('.pr-apv .btn', el), stamp = $('.pr-stamp', el), note = $('.pr-apv small', el);
        function paint(st, hit) {
          btn.disabled = st !== 'aguarda';
          btn.classList.toggle('pr-pulse', st === 'aguarda');
          btn.classList.toggle('pr-done', st === 'pronto');
          btn.innerHTML = st === 'aguarda' ? 'Aprovar vídeo' : st === 'pronto' ? ico('check') + 'Aprovado' : st === 'trab' ? 'Conferindo os clipes' : st === 'fora' ? 'Fora do pacote' : 'Na fila';
          note.textContent = st === 'pronto' ? 'Aprovado por uma pessoa da Habitese às ' + hour(S.tAprov == null ? S.t : S.tAprov) + '.' : 'Nenhum vídeo sai sem o clique de uma pessoa da Habitese.';
          stamp.hidden = st !== 'pronto';
          stamp.classList.toggle('pr-hit', !!hit);
        }
        paint(ctx.st, false);
        return { status: function (st) { paint(st, st === 'pronto'); } };
      }
    };
  };

  ARTS.site = function () {
    var c = D.corretor, im = D.imovel, addr = c.dominio + '/imoveis/' + im.slug;
    var page = '<div class="pr-pg"><div class="pr-pg-nav"><i>' + SVG.home + '</i>' + esc(c.marca) + '<span>' + esc(c.creci) + '</span></div>' +
      '<div class="pr-pg-hero media">' + HB.ui.img(file('foto', 'sala'), 'Sala do imóvel') + '<span class="pr-pg-play"><i>' + SVG.play + '</i>Ver o tour em vídeo</span></div>' +
      '<div class="pr-pg-body"><h3>' + esc(im.titulo) + '</h3><span class="pr-pg-price num">' + HB.fmt.brl(im.preco) + '</span>' +
      '<div class="pr-pg-facts"><span>' + im.area + ' m²</span><span>' + im.quartos + ' quartos</span><span>' + im.suites + ' suíte</span><span>' + im.vagas + ' vaga</span></div>' +
      '<p>' + esc(im.descricao) + '</p><span class="pr-pg-cta">Agendar visita pelo WhatsApp</span></div></div>';
    var feats = ['Título e descrição escritos pelo Roteirista', 'Dados do imóvel prontos para o Google', 'Vídeo aprovado embutido na página'];
    var html = '<div class="pr-a pr-a-site">' + HB.ui.browser(esc(addr), page) +
      '<div class="pr-site-side"><span class="mono">Como aparece na busca</span><div class="pr-serp"><div class="pr-serp-src"><i class="pr-av">' + initials(c.nome) + '</i><div>' + esc(c.marca) + '<small>' + esc(c.dominio) + ' › imoveis › ' + esc(im.bairro.toLowerCase()) + '</small></div></div>' +
      '<a href="#corretor" data-go="corretor">' + esc(T.titulo) + '</a><p>' + esc(im.descricao) + '</p></div>' +
      '<ul class="pr-mini">' + feats.map(function (f, i) { return '<li style="--i:' + i + '">' + okb() + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<button class="btn sm" type="button" data-go="corretor">Abrir o site do corretor ' + ico('arrow') + '</button></div></div>';
    return { html: html };
  };

  ARTS.redes = function () {
    var nets = [['instagram', 'Instagram Reels', 'ig', 'sala'], ['tiktok', 'TikTok', 'tt', 'varanda'], ['youtube', 'YouTube Shorts', 'yt', 'fachada']];
    var posts = nets.map(function (n, i) {
      return '<article class="pr-post" style="--i:' + i + '"><div class="media">' + poster(n[3], 'Capa do post') + '<div class="pr-net"><i>' + SVG[n[2]] + '</i>' + n[1] + '</div><span class="pr-ia">Rótulo de IA ligado</span>' +
        '<p>' + esc(T.legendas[n[0]] || '') + '</p></div><div class="pr-when"><i></i>Agendado<small>amanhã · 11h30</small></div></article>';
    }).join('');
    return { html: '<div class="pr-a pr-a-red"><div class="pr-posts">' + posts + '</div><div class="pr-red-foot"><span class="pill human">' + ico('user') + 'O corretor pode revisar antes</span><span>Em 48 horas o placar mostra qual rede rendeu mais.</span><button class="btn sm" type="button" data-go="redes">Abrir as redes ' + ico('arrow') + '</button></div></div>' };
  };

  ARTS.anuncios = function () {
    var a = D.anuncio, c = D.corretor;
    var html = '<div class="pr-a pr-a-ads"><div class="pr-ad"><div class="pr-ad-top"><i class="pr-av">' + initials(c.nome) + '</i><div><strong>' + esc(c.marca) + '</strong><small>Patrocinado</small></div></div><p>' + esc(a.texto) + '</p>' +
      '<div class="media">' + HB.ui.img(file('foto', 'varanda'), 'Imagem do anúncio') + '</div><div class="pr-ad-cta"><div><small>' + esc(c.dominio) + '</small><strong>' + esc(a.titulo) + '</strong></div><span>' + esc(a.cta) + '</span></div></div>' +
      '<div class="pr-ads-side"><div class="pr-paused"><i class="pr-switch" role="img" aria-label="Campanha desligada"></i><div><strong>Campanha pausada</strong><small>Nasce desligada. Só o cliente ativa e só ele paga.</small></div></div>' +
      '<dl class="kv"><dt>Objetivo</dt><dd>' + esc(a.objetivo) + '</dd><dt>Público</dt><dd>' + esc(a.publico) + '</dd><dt>Verba sugerida</dt><dd>' + HB.fmt.brl(a.verbaDia) + ' por dia, por ' + a.dias + ' dias</dd></dl>' +
      '<button class="btn sm pr-go" type="button" data-go="anuncios">Abrir os anúncios ' + ico('arrow') + '</button></div></div>';
    return { html: html };
  };

  ARTS.entrega = function () {
    var c = D.corretor, msgs = D.conversa || [], from = 0, out = '', i, k = 0;
    for (i = 0; i < msgs.length; i++) if (msgs[i].de === 'sistema') from = i + 1;
    var when = hour(S.fluxo === 'pronto' ? S.t : S.t + 130);
    for (i = from; i < msgs.length; i++) {
      var m = msgs[i]; if (m.de !== 'habitese') continue;
      if (m.link && !inPk('site')) continue;
      if (/post/i.test(m.txt || '') && !inPk('redes')) continue;
      var extra = '';
      if (m.video) extra = '<div class="pr-bub-v"><div class="media">' + clipOver(file('tour'), file('tourPoster'), D.ambientes[0].id, 'Vídeo do imóvel') + '</div><ul><li><i></i>vertical</li><li><i></i>quadrado</li><li><i></i>horizontal</li></ul></div>';
      if (m.link) extra = '<div class="pr-bub-link"><div class="media">' + HB.ui.img(file('thumb', 'sala'), '') + '</div><div><b>' + esc(D.imovel.titulo) + '</b><span>' + esc(m.link) + '</span></div></div>';
      out += '<div class="pr-bub" style="--i:' + k + '">' + extra + esc(m.txt) + '<time>' + when + '</time></div>';
      if (m.botoes) out += '<div class="pr-qr" style="--i:' + (k + 0.5) + '">' + m.botoes.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div>';
      k++;
    }
    var pack = [['Vídeo em três formatos', 'Vertical, quadrado e horizontal', true], ['Página do imóvel no ar', c.dominio, inPk('site')], ['Posts agendados', 'Instagram, TikTok e YouTube', inPk('redes')], ['Textos prontos', 'Título, legendas e hashtags', true], ['Campanha em rascunho', 'Pausada, para o cliente ativar', inPk('anuncios')]]
      .filter(function (p) { return p[2]; }).map(function (p, j) { return '<li style="--i:' + j + '">' + okb() + '<div><strong>' + esc(p[0]) + '</strong><small>' + esc(p[1]) + '</small></div></li>'; }).join('');
    var html = '<div class="pr-a pr-a-ent"><div class="pr-wa"><div class="pr-wa-top"><i class="pr-av">' + SVG.home + '</i><div><strong>' + esc(D.marca.nome) + '</strong><small>conta comercial · conversa com ' + esc(c.nome) + '</small></div></div><div class="pr-wa-body">' + out + '</div></div>' +
      '<div class="pr-pack"><span class="mono">O que o corretor recebe</span><h3>Tudo na mesma conversa, ' + esc(D.marca.prazo) + '</h3><ul>' + pack + '</ul></div></div>';
    return { html: html };
  };

  /* ---------- motor da demonstração ---------- */
  function runFrom(i) {
    var tk = S.run, ch = chain();
    if (!tk) return;
    if (i >= ch.length) { finish(); return; }
    var a = ch[i];
    setStatus(a.id, 'trab');
    paintHead();
    if (S.follow) select(a.id, { fast: true }); else paintStageHead();
    var t0 = performance.now(), tA = S.t, gA = S.gpu, dT = simDur(a), dG = gpuShare(a);
    (function tick(now) {
      if (tk !== S.run || S.st[a.id] !== 'trab') return;
      var p = Math.min(1, (now - t0) / STEP);
      S.t = tA + dT * p; S.gpu = gA + dG * p; paintMeters();
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    later(STEP, function () {
      if (tk !== S.run) return;
      S.t = tA + dT; S.gpu = gA + dG;
      if (a.id === 'conferencia') {
        S.next = i + 1;
        logAdd(a.id, logMsg(a));
        setStatus(a.id, 'aguarda');
        logAdd(a.id, 'Aguardando a aprovação de uma pessoa da Habitese.');
        setFluxo('aprovar');
        if (S.follow) later(120, function () { reveal($('.pr-apv .btn', els.art)); });
        return;
      }
      setStatus(a.id, 'pronto');
      logAdd(a.id, logMsg(a));
      runFrom(i + 1);
    });
  }
  /* garante que o elemento está à vista, descontando a barra do tour guiado */
  function reveal(el) {
    if (!el || !el.getBoundingClientRect || !root || root.hidden) return;
    var r = el.getBoundingClientRect(), tour = document.getElementById('hb-tour');
    var bottom = window.innerHeight - 16 - (tour && !tour.hidden ? tour.offsetHeight + 24 : 0), top = 72;
    var dy = r.bottom > bottom ? r.bottom - bottom : r.top < top ? r.top - top : 0;
    if (dy) window.scrollBy({ top: dy, behavior: REDUCED ? 'auto' : 'smooth' });
  }
  function finish() {
    S.run = null;
    setFluxo('pronto');
    paintStageHead();
    HB.toast('Entrega enviada para ' + D.corretor.nome);
  }
  function approve() {
    if (S.st.conferencia !== 'aguarda') return;
    var ch = chain(), idx = ch.indexOf(ag('conferencia'));
    if (!S.run) S.run = {};
    var tk = S.run;
    S.follow = true; S.tAprov = S.t;
    if (S.sel !== 'conferencia') select('conferencia');
    setStatus('conferencia', 'pronto');
    logAdd('conferencia', 'Vídeo aprovado pela Habitese.');
    setFluxo('rodando');
    HB.toast('Vídeo aprovado');
    later(1250, function () { if (tk === S.run) runFrom(idx + 1); });
  }
  function demo() {
    if (!root) return;
    cancel();
    S.run = {}; S.follow = true; S.tAprov = null;
    S.log = []; S.t = 0; S.gpu = 0; S.base = Date.now();
    AG.forEach(function (a) { S.st[a.id] = inPk(a.id) ? 'fila' : 'fora'; });
    paintNodes(); paintWires(); renderLog();
    setFluxo('rodando');
    var tk = S.run, r = els.line.getBoundingClientRect();
    if (!root.hidden && r.width && Math.abs(r.top - 70) > 24) els.line.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    later(350, function () { if (tk === S.run) runFrom(0); });
  }
  function rest(final) {
    preset(final);
    S.tAprov = final ? S.t : null;
    paintNodes(); drawWires(); renderLog(); paintHead();
    renderStage();
  }
  function setPacote(id) {
    if (!find(D.pacotes, id) || id === S.pk) return;
    S.pk = id;
    $$('[data-pr-pk]', els.pk).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.prPk === id)); });
    rest(false);
    setFluxo('aprovar');
    HB.toast('Linha religada para o pacote ' + pacote().nome);
  }

  /* ---------- montagem ---------- */
  function loadManifest() {
    /* tempos de início de cada ambiente no tour; sem o arquivo, a duração é dividida por igual */
    if (!window.fetch) return;
    try {
      fetch(HB.asset(file('manifest') || 'manifest.json')).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j) return;
        var ids = D.ambientes.map(function (m) { return m.id; }), keys = ['inicio', 'start', 'startTime', 'begin', 'from', 't', 'tempo', 'at'], found = null;
        function key(x) { return x && (x.id || x.room || x.ambiente || x.nome); }
        /* formato do render: tour['tour.mp4'] = [{room, start, fully_visible, end}]; a legenda troca no meio da fusão */
        var list = j.tour && (j.tour[file('tour')] || j.tour['tour.mp4']);
        if (Array.isArray(list)) {
          var direct = ids.map(function (id) {
            var it = list.filter(function (x) { return key(x) === id; })[0];
            if (!it || typeof it.start !== 'number') return null;
            return typeof it.fully_visible === 'number' ? (it.start + it.fully_visible) / 2 : it.start;
          });
          if (direct.every(function (v) { return v != null; })) { direct[0] = 0; S.man = direct; return; }
        }
        function val(o) { if (typeof o === 'number') return o; if (o && typeof o === 'object') for (var i = 0; i < keys.length; i++) if (typeof o[keys[i]] === 'number') return o[keys[i]]; return null; }
        (function walk(o, depth) {
          if (found || !o || typeof o !== 'object' || depth > 5) return;
          if (Array.isArray(o) && o.length === ids.length) {
            var byId = o.every(function (x) { return x && typeof x === 'object' && ids.indexOf(key(x)) >= 0; });
            var arr = ids.map(function (id, i) { var item = byId ? o.filter(function (x) { return key(x) === id; })[0] : o[i]; return val(item); });
            if (arr.every(function (v) { return v != null; }) && arr[0] < arr[arr.length - 1]) { found = arr; return; }
          } else if (!Array.isArray(o) && ids.every(function (id) { return id in o; })) {
            var arr2 = ids.map(function (id) { return val(o[id]); });
            if (arr2.every(function (v) { return v != null; }) && arr2[0] < arr2[arr2.length - 1]) { found = arr2; return; }
          }
          Object.keys(o).forEach(function (k) { walk(o[k], depth + 1); });
        })(j, 0);
        if (found) S.man = found;
      }).catch(function () { });
    } catch (e) { }
  }

  function mount(el) {
    root = el; D = HB.data; AG = D.agentes || []; T = textos();
    var p = pedido(), im = D.imovel, c = D.corretor;
    S.pk = find(D.pacotes, p.pacote) ? p.pacote : D.pacotes[0].id;
    calibrate();
    var est = 'Estimativa de custo de GPU. Ainda não medimos em produção.';
    var nodes = AG.map(function (a) {
      return '<li><button class="pr-node" type="button" data-id="' + a.id + '" data-kind="' + (a.humano ? 'hum' : 'maq') + '" aria-pressed="false">' +
        '<span class="pr-disc"><i class="pr-ring"></i><b>' + num(a) + '</b><i class="pr-badge"><span class="pr-b-ok">' + SVG.check + '</span><span class="pr-b-hum">' + SVG.user + '</span></i></span>' +
        '<span class="pr-node-txt"><strong>' + esc(a.nome) + '</strong><small></small><em>' + esc(a.sai) + '</em></span></button></li>';
    }).join('');
    el.innerHTML =
      '<header class="pr-head"><div class="pr-head-id"><div class="pr-head-thumb media">' + HB.ui.img(file('thumb', 'sala'), '') + '</div>' +
      '<div class="pr-head-txt"><span class="mono">Produção ao vivo · pedido #' + p.id + ' · ' + esc(c.marca) + '</span><h1>' + esc(im.titulo) + '</h1>' +
      '<div class="row"><span class="pill accent" data-pr="pacote"></span><span class="pill" data-pr="estado" role="status"></span>' +
      '<span class="pill pr-guard-pill" title="Chave de idempotência para evitar cobrança duplicada">' + ico('key') + 'idempotency_key: hab-' + p.id + '-v1</span>' +
      '<span class="pill pr-guard-pill" title="Corte automático de GPU antes de estourar orçamento">' + ico('shield') + 'Trava: R$ 25/lote · DINOv2+LPIPS+SSIM</span></div></div></div>' +
      '<div class="pr-head-actions"><button class="btn" type="button" data-demo="producao" data-pr="rodar">' + ico('play') + '<span>Rodar a produção</span></button>' +
      '<button class="btn human pr-pulse" type="button" data-pr="aprovar" data-pr-act="aprovar">Aprovar vídeo</button></div></header>' +

      '<section class="pr-line" data-pr="line" aria-label="Linha de produção"><div class="pr-line-top"><div class="pr-line-ttl"><h2>Linha de produção</h2><span class="pr-count" data-pr="count"></span></div>' +
      '<div class="pr-meters"><div class="pr-meter"><span class="mono">Tempo</span><b data-pr="tempo">00:00</b></div>' +
      '<div class="pr-meter"><span class="mono">GPU</span><b class="est" data-pr="gpu" title="' + est + '">R$ 0,00</b></div></div>' +
      '<div class="pr-pk" data-pr="pk"><span class="mono">Pacote</span><div class="chips" role="group" aria-label="Pacote do pedido">' +
      D.pacotes.map(function (k) { return '<button type="button" data-pr-pk="' + k.id + '" aria-pressed="' + (k.id === S.pk) + '">' + esc(k.nome) + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="pr-rail" data-pr="rail"><svg class="pr-wires" data-pr="wires" aria-hidden="true"></svg><ol class="pr-nodes">' + nodes +
      '<li class="pr-legend"><b>Clique num agente para ver o que ele entrega.</b><span><i></i>A máquina faz</span><span><i class="pr-l-hum"></i>Uma pessoa decide</span><span><i class="pr-l-out"></i>Fora do pacote</span></li></ol></div></section>' +

      '<div class="pr-work"><section class="pr-stage" data-pr="stage" aria-label="Saída do agente"><div class="pr-stage-top"><span class="pr-stage-num" data-pr="stageNum"></span>' +
      '<div class="pr-stage-ttl"><span class="mono">Saída do agente</span><h2 data-pr="stageTtl"></h2></div>' +
      '<button class="pr-follow" type="button" data-pr="follow" data-pr-act="seguir" hidden>Acompanhar ao vivo</button><span data-pr="stagePill"></span>' +
      '<div class="pr-stage-nav"><button type="button" data-pr-nav="-1" aria-label="Agente anterior">' + ico('prev') + '</button><button type="button" data-pr-nav="1" aria-label="Próximo agente">' + ico('next') + '</button></div></div>' +
      '<div class="pr-art" data-pr="art"></div><div class="pr-ficha" data-pr="ficha"></div></section>' +
      '<aside class="pr-log" aria-label="Registro da produção"><div class="pr-log-top"><h3>Registro da produção</h3><span class="mono">#' + p.id + '</span></div><ol class="pr-log-list" data-pr="log" aria-live="polite"></ol></aside></div>' +
      '<p class="mono pr-foot">' + esc(c.nome) + ', o CRECI e o pedido #' + p.id + ' são fictícios. Imagens ilustrativas de uma cena 3D. Custos e tempos são estimativas ainda não medidas.</p>';

    $$('[data-pr]', el).forEach(function (n) { els[n.dataset.pr] = n; });
    $$('.pr-node', el).forEach(function (b) { nodeEl[b.dataset.id] = b; });

    el.addEventListener('error', function (e) {
      var t = e.target; if (!t || t.tagName !== 'IMG') return;
      if (t.dataset.fb && !t.dataset.fbUsed) { t.dataset.fbUsed = '1'; t.src = t.dataset.fb; } else t.classList.add('pr-miss');
    }, true);
    el.addEventListener('click', function (e) {
      var n = e.target.closest('.pr-node');
      if (n) {
        if (S.run && S.fluxo === 'rodando') S.follow = false;
        select(n.dataset.id);
        if (narrow()) els.stage.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      var k = e.target.closest('[data-pr-pk]'); if (k) { setPacote(k.dataset.prPk); return; }
      var act = e.target.closest('[data-pr-act]');
      if (act) {
        if (act.dataset.prAct === 'aprovar') approve();
        if (act.dataset.prAct === 'seguir') { S.follow = true; var w = working(); if (w) select(w.id, { fast: true }); else paintStageHead(); }
        return;
      }
      var nav = e.target.closest('[data-pr-nav]');
      if (nav) {
        var i = (AG.indexOf(ag(S.sel)) + (+nav.dataset.prNav) + AG.length) % AG.length;
        if (S.run && S.fluxo === 'rodando') S.follow = false;
        select(AG[i].id);
        return;
      }
      if (hooks && hooks.click) hooks.click(e);
    });

    var ext = HB.state.fluxo && HB.state.fluxo.producao;
    rest(ext === 'pronto');
    HB.state.fluxo = HB.state.fluxo || {};
    if (!ext || ext === 'parado') HB.state.fluxo.producao = S.fluxo;
    if (HB.state.fluxo.anuncio == null) HB.state.fluxo.anuncio = 'rascunho';

    HB.on('fluxo', function () {
      if (S.emitting || !root) return;
      var v = HB.state.fluxo && HB.state.fluxo.producao;
      if (!v || v === S.fluxo) return;
      if (v === 'pronto') rest(true);
      else if (v === 'aprovar' && !S.run) rest(false);
    });

    HB.on('route', function (id) {
      if (!root) return;
      $$('video', root).forEach(function (vd) {
        try { if (id === 'producao') { var pr = vd.play(); if (pr && pr.catch) pr.catch(function () { }); } else vd.pause(); } catch (e) { }
      });
    });

    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { drawWires(); }); ro.observe(els.rail); }
    else window.addEventListener('resize', drawWires);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawWires).catch(function () { });
    loadManifest();
  }

  HB.register('producao', {
    mount: mount,
    show: function () { if (root) drawWires(); },
    demo: demo
  });
})();
