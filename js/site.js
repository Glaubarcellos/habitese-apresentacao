/* Habitese v2 — módulo Site: a landing page que o corretor vê.
   Rota `site`, prefixo de classe `st-`. Tudo que é número ou texto de negócio vem de HB.data. */
(function () {
  'use strict';
  var HB = window.HB;
  if (!HB) return;

  var D, C, I, AMB, root;
  var S = { idx: -1, demoIdx: 0, timers: [], anims: [], intro: false, heroOn: true, tick: null, urls: [], tour: null, lb: null };
  var REDUCED = false;
  try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

  var REAL_DEMOS = [
    {
      id: 'loteamento',
      tab: 'Terreno → Loteamento',
      title: 'Terreno vazio → Loteamento pronto',
      kicker: 'Evolução de obra · Google Flow (Veo 3.1)',
      video: 'loteamento-flow.mp4',
      poster: 'loteamento-poster.jpg',
      desc: 'Da terra nua ao empreendimento entregue: três fotos reais da obra viram um vídeo contínuo de alto impacto para lançamentos, loteadoras e construtoras.',
      chips: ['Google Flow (Veo 3.1)', '3 fases reais em sequência', 'Ideal para lançamentos'],
      photosLabel: 'As 3 fotos reais (antes, obra e depois) — clique para ampliar',
      photos: [
        { file: 'loteamento-1-terreno.jpg', cap: '1. Antes · Terreno vazio' },
        { file: 'loteamento-2-obra.jpg', cap: '2. Obra · Infraestrutura em andamento' },
        { file: 'loteamento-3-pronto.jpg', cap: '3. Depois · Loteamento pronto' }
      ]
    },
    {
      id: 'casa',
      tab: 'Casa → Tour cinema',
      title: 'Fotos da casa → Tour cinematográfico',
      kicker: 'Tour residencial · Google Flow (Veo 3.1)',
      video: 'casa-tour-flow.mp4',
      poster: 'casa-1-fachada.jpg',
      desc: 'Fachada e living ganham câmera suave em movimento contínuo preservando arquitetura, acabamentos e luz natural — sem inventar móveis.',
      chips: ['Movimento suave de câmera', 'Fidelidade arquitetônica', 'Pronto para Reels e site'],
      photosLabel: 'Fotos reais usadas no tour — clique para ampliar',
      photos: [
        { file: 'casa-1-fachada.jpg', cap: 'Foto real · Fachada da casa' },
        { file: 'casa-2-living.jpg', cap: 'Foto real · Living integrado' }
      ]
    },
    {
      id: 'apresentadora',
      tab: 'Apresentadora PT-BR',
      title: 'Apresentadora sintética falando em PT-BR',
      kicker: 'Áudio nativo em português · Com som',
      video: 'apresentadora-habitese-flow.mp4',
      poster: 'apresentadora-poster.jpg',
      seal: 'Avatar 100% sintético (Regra #2)',
      desc: 'Apresentação falada em português natural gerada a partir de uma única foto-base sintética. Rosto e voz de corretores reais só entram com autorização expressa.',
      chips: ['Áudio em PT-BR habilitado', '1 foto-base sintética', 'Consentimento LGPD garantido'],
      photosLabel: 'Foto-base sintética de referência — clique para ampliar',
      photos: [
        { file: 'avatar-apresentadora.jpg', cap: 'Foto-base · Avatar 100% sintético (Regra #2)' }
      ]
    },
    {
      id: 'economico',
      tab: 'Modo R$ 0 GPU (FFmpeg)',
      title: 'Modo econômico R$ 0 de GPU (FFmpeg nas fotos)',
      kicker: 'Comparativo real · 100% fidelidade sem deformação',
      video: 'tour-fotos-kenburns.mp4',
      poster: 'casa-2-living.jpg',
      desc: 'Comparativo real usando apenas FFmpeg (zoom e pan suaves) direto sobre as fotos originais: fidelidade arquitetônica 100% sem deformação e custo R$ 0,00 de GPU.',
      chips: ['R$ 0,00 de GPU', '100% fidelidade arquitetônica', 'Renderização em segundos'],
      photosLabel: 'Fotos originais preservadas pixel a pixel — clique para ampliar',
      photos: [
        { file: 'casa-1-fachada.jpg', cap: 'Original · Fachada preservada 100%' },
        { file: 'casa-2-living.jpg', cap: 'Original · Living preservado 100%' }
      ]
    }
  ];

  /* ---------- utilitários ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nm(kind, id) { var t = (D.assets && D.assets[kind]) || ''; return t.replace('{id}', id); }
  function pic(name, alt, eager) { return '<img src="' + HB.asset(name) + '" alt="' + esc(alt || '') + '"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">'; }
  function pk(id) { for (var i = 0; i < D.pacotes.length; i++) if (D.pacotes[i].id === id) return D.pacotes[i]; return null; }
  function firstWith(agent) { for (var i = 0; i < D.pacotes.length; i++) if (D.pacotes[i].agentes.indexOf(agent) >= 0) return D.pacotes[i]; return null; }
  function initials(n) { return String(n).split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase(); }
  function q(sel, r) { return (r || root).querySelector(sel); }
  function qa(sel, r) { return Array.prototype.slice.call((r || root).querySelectorAll(sel)); }
  function later(fn, ms) { var t = setTimeout(fn, ms); S.timers.push(t); return t; }
  function play(v) { if (!v || REDUCED) return; try { var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function anim(el, frames, opts) {
    if (!el || !el.animate || REDUCED) return null;
    try { var a = el.animate(frames, opts); S.anims.push(a); return a; } catch (e) { return null; }
  }
  function specs() { return I.area + ' m², ' + I.quartos + ' quartos, ' + I.vagas + (I.vagas > 1 ? ' vagas' : ' vaga'); }
  function legenda(rede) {
    var r = D.roteiro, l = r && r.legendas;
    if (l && l[rede]) return l[rede];
    var dif = (I.diferenciais || []).map(function (d, k) { return k ? d.charAt(0).toLowerCase() + d.slice(1) : d; });
    var ass = C.nome + ', ' + C.creci + '.', base = I.quartos + ' quartos, ' + I.area + ' m², na ' + I.bairro;
    if (rede === 'tiktok') return 'Tour pelo ' + I.tipo.toLowerCase() + ' de ' + I.quartos + ' quartos na ' + I.bairro + '. ' + (dif[2] ? dif[2].charAt(0).toUpperCase() + dif[2].slice(1) + '. ' : '') + ass;
    if (rede === 'youtube') return 'Tour: ' + I.tipo.toLowerCase() + ' de ' + I.quartos + ' quartos e ' + I.area + ' m² na ' + I.bairro + ', ' + I.cidade + '. ' + C.marca + ', ' + C.creci + '.';
    return dif.slice(0, 2).join(', ') + '. ' + base + '. Quer visitar? Chama no direct. ' + ass;
  }
  function narracao() { var r = D.roteiro; return (r && r.narracao) || I.descricao; }

  var IC = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.3 8c.3-.3.8-.2 1 .2l.7 1.4c.1.3.1.6-.2.9l-.5.5c.6 1.1 1.5 2 2.6 2.6l.5-.5c.3-.3.6-.3.9-.2l1.4.7c.4.2.5.7.2 1l-.7.7c-.5.5-1.2.6-1.9.4a8.5 8.5 0 0 1-5.1-5.1c-.2-.7-.1-1.4.4-1.9Z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5m-4.5 4.5L12 5l4.5 4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 10.5 5-2.5v8l-5-2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    page: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 9h17M7 13h6m-6 3h9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10v4m3.5-7v10M12 4v16m3.5-13v10M19 10v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    posts: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 3v3m8-3v3M4 10h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m9.5 15 1.8 1.8 3.4-3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4l3 .5V9.5zM7 9.5 18 5v14L7 14.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 15v3.5h2.5V16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13m8-13v13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    id: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 16c.6-1.5 1.7-2.2 3-2.2s2.4.7 3 2.2M14 10h4m-4 3.5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="9.7" y="13" width="4.6" height="3.8" rx=".8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.6 13v-1a1.4 1.4 0 0 1 2.8 0v1" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    sign: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16c2-5 3.5-8 5-8s-.5 8 1 8 1.5-4 3-4 .5 3 2 3 1.5-1.5 5-2M4 20h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    volOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h4l5 4V5.5l-5 4H4Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M16.5 8.8a4.5 4.5 0 0 1 0 6.4M19.2 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    volOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h4l5 4V5.5l-5 4H4Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m16.5 9.5 4.5 5m0-5-4.5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M10.5 8v5M8 10.5h5M15 15l5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 5 6.5v5.3c0 4.3 2.9 7.8 7 8.7 4.1-.9 7-4.4 7-8.7V6.5L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12.2 2 2 4.2-4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function ico(n, cls) { return '<span class="st-ico' + (cls ? ' ' + cls : '') + '">' + IC[n] + '</span>'; }

  /* selo de marca e CRECI que vai por cima de todo vídeo */
  function brandTag(cls, marca, creci) {
    return '<div class="st-brand ' + (cls || '') + '"><span class="st-av">' + esc(initials(C.nome)) + '</span><span class="st-brand-t"><b data-st="marca">' + esc(marca || C.marca) + '</b><small data-st="creci">' + esc(creci || C.creci) + '</small></span></div>';
  }

  /* ---------- 1. hero ---------- */
  function tplHero() {
    var ess = pk('essencial') || D.pacotes[0];
    var a0 = AMB[0];
    var strip = AMB.map(function (a, i) {
      return '<li class="st-th" data-i="' + i + '"><span class="media">' + pic(nm('thumb', a.id), 'Foto ' + (i + 1) + ': ' + a.nome, true) + '</span></li>';
    }).join('');
    var bars = AMB.map(function () { return '<i><b></b></i>'; }).join('');
    var phone = HB.ui.phone(
      '<img class="st-ph-still" alt="" decoding="async">' +
      HB.ui.video(D.assets.tour, { poster: D.assets.tourPoster, autoplay: !REDUCED, attrs: 'class="st-ph-video" aria-label="Vídeo tour do imóvel de exemplo"' }) +
      '<div class="st-ph-ui">' +
      '<div class="st-ph-bars" aria-hidden="true">' + bars + '</div>' +
      '<div class="st-ph-top">' + brandTag('st-on-video') +
      '<button type="button" class="hb-media-btn st-sound-btn" data-st-sound aria-pressed="false" aria-label="Ativar som do vídeo" title="Ativar ou desativar som">' + IC.volOff + '<span>Som</span></button></div>' +
      '<div class="st-ph-foot"><p class="st-cap" aria-live="off">' + esc(a0.legenda) + '</p>' +
      '<span class="st-ph-meta">' + esc(I.bairro + ', ' + I.cidade) + ' <b>' + HB.fmt.brl(I.preco) + '</b></span></div>' +
      '</div>');

    var flPage = '<div class="st-fl st-fl-page" data-fl="0">' +
      '<div class="st-fl-bar"><i></i><i></i><i></i><span>' + esc(C.dominio) + '</span></div>' +
      '<div class="media st-fl-img">' + pic(nm('foto', 'sala'), 'Página do imóvel no site da corretora', true) + '</div>' +
      '<div class="st-fl-body"><b>' + esc(I.titulo) + '</b><span class="st-fl-row"><strong>' + HB.fmt.brl(I.preco) + '</strong><span class="pill ok"><span class="dot"></span>Página no ar</span></span></div>' +
      '</div>';
    var flPost = '<div class="st-fl st-fl-post" data-fl="1">' +
      '<div class="st-fl-h"><span class="st-fl-k">Post agendado</span></div>' +
      '<div class="media st-fl-img">' + pic(nm('thumb', 'varanda'), 'Post com o vídeo do imóvel', true) + '<span class="st-playdot">' + IC.play + '</span><span class="st-fl-when">amanhã, 11h30</span></div>' +
      '<p>' + esc(legenda('instagram')) + '</p>' +
      '<div class="st-fl-nets"><span>Instagram</span><span>TikTok</span><span>YouTube</span></div>' +
      '</div>';
    var flAd = '<div class="st-fl st-fl-ad" data-fl="2">' +
      '<div class="st-fl-h"><span class="st-fl-k">Anúncio em rascunho</span></div>' +
      '<b>' + esc(D.anuncio.titulo) + '</b>' +
      '<small>' + esc(D.anuncio.objetivo) + ', ' + HB.fmt.brl(D.anuncio.verbaDia) + ' por dia</small>' +
      '<div class="st-fl-sw"><i class="st-switch" aria-hidden="true"></i><span>Pausado. Só você ativa.</span></div>' +
      '</div>';

    return '<section class="st-hero" id="st-hero" aria-labelledby="st-h1">' +
      '<div class="st-wrap st-hero-grid">' +
      '<div class="st-hero-copy">' +
      '<h1 class="st-h1" id="st-h1"><span>Mande as fotos.</span> Receba o vídeo, a página e os anúncios do imóvel prontos.</h1>' +
      '<p class="st-sub">Para corretores e imobiliárias. Você manda as fotos pelo WhatsApp e a entrega chega <b>' + esc(D.marca.prazo) + '</b>. Planos a partir de <b>' + HB.fmt.brl(ess.preco) + ' ' + esc(ess.unidade) + '</b>.</p>' +
      '<div class="st-cta">' +
      '<button class="btn st-btn-lg" data-go="pedido">' + IC.wa + 'Quero começar pelo WhatsApp</button>' +
      '<button class="btn ghost st-btn-lg" data-go="producao">Ver como funciona por dentro</button>' +
      '</div>' +
      '<button type="button" class="st-hero-watch" data-st-watch="explicativo">' +
      '<span class="st-hero-watch-ic">' + IC.play + '</span>' +
      '<span><b>Assistir explicativo</b> · vídeo real em PT-BR com áudio</span>' +
      '</button>' +
      '</div>' +
      '<div class="st-feed">' +
      '<p class="st-feed-l"><span><b>' + AMB.length + ' fotos</b> entram aqui</span><span class="st-feed-o">e viram tudo isso' + IC.arrow + '</span></p>' +
      '<ol class="st-strip" aria-label="As ' + AMB.length + ' fotos enviadas pelo corretor">' + strip + '</ol>' +
      '</div>' +
      '<div class="st-stage">' +
      '<div class="st-glow" aria-hidden="true"></div>' +
      '<div class="st-phone-w">' + phone + '</div>' +
      flPage + flPost + flAd +
      '</div>' +
      '<svg class="st-track" aria-hidden="true"><path class="st-track-bg"/><path class="st-track-fg"/><circle class="st-track-end" r="5"/></svg>' +
      '</div>' +
      '</section>';
  }

  /* ---------- 2. faixa de prova ---------- */
  function tplProof() {
    var pickIdx = [0, 3, 2, 1], args = D.argumentos || [];
    var items = pickIdx.map(function (i) { return args[i]; }).filter(Boolean).map(function (a, n) {
      return '<li class="st-pf' + (n === 0 ? ' st-pf-big' : '') + '"><b class="st-num num">' + esc(a[0]) + '</b><p>' + esc(a[1]) + '</p>' +
        '<a href="' + esc(a[3]) + '" target="_blank" rel="noopener">' + esc(a[2]) + '</a></li>';
    }).join('');
    return '<section class="st-proof" aria-label="Dados de mercado"><div class="st-wrap"><ul class="st-proof-l">' + items + '</ul></div></section>';
  }

  /* ---------- 2b. na prática: vídeos reais Google Flow (Veo 3.1) + FFmpeg ---------- */
  function demoPhotosHtml(demo) {
    return demo.photos.map(function (ph, idx) {
      return '<button type="button" class="st-photo-card" data-lb-demo="' + esc(demo.id) + '" data-lb-idx="' + idx + '" aria-label="Ampliar foto: ' + esc(ph.cap) + '">' +
        '<span class="media st-photo-media">' + pic(ph.file, ph.cap) +
        '<span class="st-photo-zoom" aria-hidden="true">' + IC.zoom + '</span></span>' +
        '<span class="st-photo-cap">' + esc(ph.cap) + '</span>' +
        '</button>';
    }).join('');
  }
  function demoChipsHtml(demo) {
    return demo.chips.map(function (ch) { return '<span class="st-demo-chip">' + esc(ch) + '</span>'; }).join('');
  }
  function tplReal() {
    var d0 = REAL_DEMOS[0];
    var pills = REAL_DEMOS.map(function (d, i) {
      return '<button type="button" role="tab" class="st-demo-pill" data-real-demo="' + i + '" aria-selected="' + (i === 0) + '">' +
        '<span class="st-demo-pill-n num">0' + (i + 1) + '</span><span>' + esc(d.tab) + '</span></button>';
    }).join('');

    return '<section class="st-sec st-real" id="st-real" aria-labelledby="st-real-h">' +
      '<div class="st-wrap">' +
      '<header class="st-head st-real-head">' +
      '<span class="pill accent live"><span class="dot"></span>Gerado agora · Google Flow (Veo 3.1) + FFmpeg</span>' +
      '<h2 class="st-h2" id="st-real-h">Na prática: vídeos reais gerados agora com Google Flow (Veo 3.1) + FFmpeg</h2>' +
      '<p class="st-lead">Nada de maquete ou promessa futura. Assista ao vídeo explicativo com áudio em português e compare quatro entregas reais geradas a partir de fotos.</p>' +
      '</header>' +

      /* Destaque 1: Vídeo Explicativo principal em PT-BR */
      '<article class="st-real-exp" id="st-real-exp">' +
      '<div class="st-real-exp-stage">' +
      '<div class="st-real-player-frame">' +
      HB.ui.player('habitese-explicativo.mp4', { poster: 'casa-1-fachada.jpg', cls: 'st-real-video', label: 'Vídeo explicativo do Habitese com áudio em PT-BR', attrs: 'id="st-exp-video"' }) +
      '<span class="st-video-badge">' + IC.volOn + 'Áudio PT-BR</span>' +
      '</div>' +
      '</div>' +
      '<div class="st-real-exp-copy">' +
      '<span class="pill ok"><span class="dot"></span>Vídeo explicativo · Áudio PT-BR</span>' +
      '<h3>Entenda o Habitese em um vídeo real do início ao fim</h3>' +
      '<p>Produzido com o mesmo fluxo que entrega o material dos corretores: imagens reais animadas no Google Flow (Veo 3.1) e finalização automática em FFmpeg.</p>' +
      '<div class="st-real-summary" aria-label="Resumo de produção">' +
      '<div class="st-real-stat"><span class="mono">Geração IA</span><b>80 créditos no Google Flow PRO</b></div>' +
      '<div class="st-real-stat"><span class="mono">Edição final</span><b>R$ 0,00 em edição FFmpeg</b></div>' +
      '</div>' +
      '<div class="st-real-actions">' +
      '<button type="button" class="btn" data-st-play-exp>' + IC.play + 'Assistir explicativo com áudio</button>' +
      '<button type="button" class="btn ghost sm" data-lb-src="' + esc(HB.asset('casa-1-fachada.jpg')) + '" data-lb-cap="Foto real de referência · Fachada da casa">' + IC.zoom + 'Ver foto original</button>' +
      '</div>' +
      '</div>' +
      '</article>' +

      /* Destaque 2: Seletor animado de 4 demonstrações reais */
      '<div class="st-real-demos" id="st-real-demos">' +
      '<div class="st-real-demos-head">' +
      '<div><h3 class="st-h3">Quatro cenários reais para comparar</h3>' +
      '<p class="muted">Troque de demonstração para ver o vídeo no palco e clique em qualquer foto real para ampliar.</p></div>' +
      '</div>' +
      '<div class="st-demo-nav" role="tablist" aria-label="Quatro demonstrações reais de vídeo">' + pills + '</div>' +
      '<div class="st-demo-stage" id="st-demo-stage">' +
      '<div class="st-demo-video-col">' +
      '<div class="st-real-player-frame st-demo-frame" id="st-demo-frame">' +
      HB.ui.player(d0.video, { poster: d0.poster, cls: 'st-real-video', label: d0.title, attrs: 'id="st-demo-video"' }) +
      '</div>' +
      '</div>' +
      '<div class="st-demo-info" id="st-demo-info">' +
      '<div class="st-demo-meta">' +
      '<span class="pill accent" id="st-demo-kicker"><span class="dot"></span>' + esc(d0.kicker) + '</span>' +
      '<span class="st-demo-seal" id="st-demo-seal" hidden>' + IC.shield + '<span></span></span>' +
      '</div>' +
      '<h4 class="st-demo-title" id="st-demo-title">' + esc(d0.title) + '</h4>' +
      '<p class="st-demo-desc" id="st-demo-desc">' + esc(d0.desc) + '</p>' +
      '<div class="st-demo-chips" id="st-demo-chips">' + demoChipsHtml(d0) + '</div>' +
      '<div class="st-demo-photos-wrap">' +
      '<p class="st-demo-photos-label" id="st-demo-photos-label">' + esc(d0.photosLabel) + '</p>' +
      '<div class="st-demo-photos" id="st-demo-photos" data-count="' + d0.photos.length + '">' + demoPhotosHtml(d0) + '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '</div>' +
      '</section>';
  }

  /* ---------- 3. da foto ao vídeo ---------- */
  function tplF2v() {
    var tabs = AMB.map(function (a, i) {
      return '<button type="button" role="tab" class="st-tab" data-amb="' + i + '" aria-selected="' + (i === 1) + '"><span class="media">' + pic(nm('thumb', a.id), '') + '</span><span>' + esc(a.nome) + '</span></button>';
    }).join('');
    var a = AMB[1] || AMB[0];
    var regra = (D.regras && D.regras[2]) || ['', ''];
    return '<section class="st-sec st-ink st-f2v" id="st-f2v"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">Da foto ao vídeo</h2><p class="st-lead">Escolha um ambiente. De um lado, a foto como você mandou. Do outro, o clipe que sai dela.</p></header>' +
      '<div class="st-f2v-grid">' +
      '<div class="st-tabs" role="tablist" aria-label="Ambientes do imóvel">' + tabs + '</div>' +
      '<figure class="st-shot st-shot-photo"><div class="media" id="st-f2v-photo">' + pic(nm('foto', a.id), 'Foto: ' + a.nome) +
      '<button type="button" class="hb-media-btn st-zoom-btn" data-st-f2v-zoom aria-label="Ampliar foto do ambiente">' + IC.zoom + '<span>Ampliar</span></button></div>' +
      '<figcaption><span class="st-tag">Foto parada</span>a que você mandou</figcaption></figure>' +
      '<div class="st-f2v-arrow" aria-hidden="true">' + IC.arrow + '</div>' +
      '<figure class="st-shot st-shot-clip"><div class="media" id="st-f2v-clip">' +
      HB.ui.video(nm('clip', a.id), { poster: nm('clipPoster', a.id), autoplay: false, attrs: 'data-st-auto aria-label="Clipe em movimento"' }) +
      '<div class="st-ov"><div class="st-ov-top">' + brandTag('st-on-video st-brand-sm') +
      '<button type="button" class="hb-media-btn st-sound-btn" data-st-sound aria-pressed="false" aria-label="Ativar som do clipe" title="Ativar ou desativar som">' + IC.volOff + '<span>Som</span></button></div>' +
      '<p class="st-cap" id="st-f2v-cap">' + esc(a.legenda) + '</p></div>' +
      '</div><figcaption><span class="st-tag st-tag-live"><i></i>Clipe em movimento</span>com legenda, marca e CRECI</figcaption></figure>' +
      '</div>' +
      '<p class="st-f2v-rule">' + ico('home') + '<span><b>' + esc(regra[0]) + '.</b> ' + esc(String(regra[1]).split('. ')[0]) + '.</span></p>' +
      tplTry() +
      '</div></section>';
  }

  function tplTry() {
    var player = HB.ui.phone(
      '<canvas class="st-try-cv" id="st-try-cv" width="540" height="1140" role="img" aria-label="Prévia do tour em vídeo"></canvas>' +
      '<div class="st-ph-ui">' +
      '<div class="st-ph-bars" id="st-try-bars" aria-hidden="true"></div>' +
      brandTag('st-on-video') +
      '<div class="st-ph-foot"><p class="st-cap" id="st-try-cap"></p><span class="st-ph-meta" id="st-try-count"></span></div>' +
      '</div>');
    return '<div class="st-try" id="st-try">' +
      '<div class="st-try-copy">' +
      '<h3 class="st-h3">Teste com as suas fotos</h3>' +
      '<p class="st-lead">Escolha algumas fotos de um imóvel. O tour monta aqui, na hora, com a sua marca por cima.</p>' +
      '<label class="st-drop" id="st-drop" for="st-file">' +
      '<input class="st-file" id="st-file" type="file" accept="image/*" multiple>' +
      ico('up') + '<span><b>Escolher fotos</b><small>ou arraste as imagens para cá</small></span></label>' +
      '<div class="st-fields">' +
      '<label class="field">Sua marca<input type="text" id="st-in-marca" maxlength="32" placeholder="' + esc(C.marca) + '" autocomplete="off"></label>' +
      '<label class="field">CRECI<input type="text" id="st-in-creci" maxlength="22" placeholder="' + esc(C.creci) + '" autocomplete="off"></label>' +
      '<label class="field st-field-w">Legenda<input type="text" id="st-in-cap" maxlength="46" placeholder="' + esc(I.quartos + ' quartos com varanda na ' + I.bairro) + '" autocomplete="off"></label>' +
      '</div>' +
      '<p class="st-priv">' + ico('lock') + '<span>As fotos ficam só no seu navegador. Nada é enviado.</span></p>' +
      '</div>' +
      '<div class="st-try-out">' +
      '<div class="st-try-phone">' + player + '</div>' +
      '<div class="st-try-side">' +
      '<span class="pill accent" id="st-try-status"><span class="dot"></span>Exemplo com as fotos da demonstração</span>' +
      '<ul class="st-try-thumbs" id="st-try-thumbs" aria-label="Fotos no tour"></ul>' +
      '<p class="st-try-note">Prévia com movimento de câmera feita no navegador. No pedido de verdade, cada foto vira um clipe e uma pessoa da Habitese confere antes da entrega.</p>' +
      '<button type="button" class="btn ghost sm" id="st-try-reset" hidden>Voltar ao exemplo</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  /* ---------- 4. o que você recebe ---------- */
  function incl(agent) {
    var p = firstWith(agent);
    if (!p) return '';
    return D.pacotes[0] === p ? 'Em todos os pacotes' : 'A partir do ' + p.nome;
  }
  function tplGet() {
    var cap = AMB[1] ? AMB[1].legenda : '';
    function frame(cls, file, poster, label, ratio) {
      return '<figure class="st-fmt ' + cls + '"><div class="media">' + HB.ui.video(file, { poster: poster, autoplay: false, attrs: 'data-st-auto aria-label="Vídeo tour, formato ' + label.toLowerCase() + '"' }) +
        '<div class="st-ov">' + brandTag('st-on-video st-brand-xs') + '<p class="st-cap">' + esc(cap) + '</p></div>' +
        '<figcaption class="st-fmt-k">' + label + ' <span class="num">' + ratio + '</span></figcaption></div></figure>';
    }
    var tVideo = '<article class="st-get st-get-video st-ink">' +
      '<div class="st-get-mock st-fmts">' +
      frame('st-fmt-v', D.assets.tour, D.assets.tourPoster, 'Vertical', '9:16') +
      frame('st-fmt-h', D.assets.tourWide, D.assets.tourWidePoster, 'Horizontal', '16:9') +
      '<div class="st-fmt-row">' + frame('st-fmt-q', D.assets.tour, D.assets.tourPoster, 'Quadrado', '1:1') +
      '<dl class="st-fmt-use"><div><dt>Vertical</dt><dd>Reels, TikTok e Shorts</dd></div><div><dt>Quadrado</dt><dd>feed do Instagram</dd></div><div><dt>Horizontal</dt><dd>YouTube e a página do imóvel</dd></div></dl></div>' +
      '</div>' +
      '<div class="st-get-t"><h3>Vídeo tour</h3><p>Cada foto vira um clipe. O vídeo sai com narração, legenda, a sua marca e o seu CRECI, em três formatos.</p><span class="st-incl">' + incl('video') + '</span></div>' +
      '</article>';

    var url = C.dominio + ' › imoveis › ' + I.slug;
    var pageInner = '<div class="st-pg">' +
      '<div class="media st-pg-hero">' + pic(nm('foto', 'sala'), 'Foto da sala na página do imóvel') + '<span class="st-playdot st-playdot-lg">' + IC.play + '</span></div>' +
      '<div class="st-pg-body"><div><b>' + esc(I.titulo) + '</b><span>' + esc(specs()) + '</span></div>' +
      '<div class="st-pg-buy"><strong>' + HB.fmt.brl(I.preco) + '</strong><span class="st-pg-btn">' + IC.wa + 'Agendar visita</span></div></div>' +
      '</div>';
    var tPage = '<article class="st-get st-get-page">' +
      '<div class="st-get-mock st-serp-w">' +
      '<div class="st-serp">' +
      '<div class="st-serp-q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.500 4.500" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc((I.tipo + ' ' + I.quartos + ' quartos ' + I.bairro).toLowerCase()) + '</span></div>' +
      '<div class="st-serp-r"><div class="st-serp-site"><span class="st-av">' + esc(initials(C.nome)) + '</span><span><b>' + esc(C.marca) + '</b><small>' + esc(url) + '</small></span></div>' +
      '<span class="st-serp-t">' + esc(I.titulo) + ' | ' + esc(C.marca) + '</span>' +
      '<p>' + esc(I.descricao) + '</p>' +
      '<div class="st-serp-chips"><span>' + HB.fmt.brl(I.preco) + '</span><span>' + I.area + ' m²</span><span>Com vídeo</span></div></div>' +
      '</div>' +
      HB.ui.browser(esc(C.dominio + '/imoveis/' + I.slug), pageInner) +
      '</div>' +
      '<div class="st-get-t"><h3>Página do imóvel no Google</h3><p>Cada imóvel ganha uma página no seu site, com título, descrição e dados prontos para a busca, e o vídeo embutido.</p><span class="st-incl">' + incl('site') + '</span></div>' +
      '</article>';

    var wave = '';
    var hs = [34, 62, 48, 86, 58, 100, 72, 44, 90, 64, 38, 78, 96, 52, 70, 42, 84, 60, 36, 74, 54];
    for (var w = 0; w < hs.length; w++) wave += '<i style="--h:' + hs[w] + '%;--d:' + (-(w * 137 % 900)) + 'ms"></i>';
    var fala = String(narracao()).split('. ')[0] + '.';
    var tAv = '<article class="st-get st-get-av">' +
      '<div class="st-get-mock st-av-stage"><div class="media st-av-bg">' + pic(nm('foto', 'varanda'), '') + '</div>' +
      '<div class="st-av-ring"><div class="st-wave" aria-hidden="true">' + wave + '</div></div>' +
      '<p class="st-av-cap">Seu apresentador, com a sua autorização</p>' +
      '<p class="st-av-sub"><span>' + esc(fala) + '</span></p>' +
      '</div>' +
      '<div class="st-get-t"><h3>Apresentador do imóvel</h3><p>Um apresentador em vídeo narra o imóvel. Rosto e voz só entram com o seu consentimento, que você pode retirar quando quiser.</p>' +
      '<div class="st-get-foot"><span class="st-incl">' + incl('avatar') + '</span>' +
      '<button type="button" class="st-link-btn" data-st-watch="apresentadora">' + IC.volOn + 'Ouvir em PT-BR</button></div></div>' +
      '</article>';

    var nets = [['Instagram Reels', 'instagram', 'sala'], ['TikTok', 'tiktok', 'varanda'], ['YouTube Shorts', 'youtube', 'cozinha']];
    var posts = nets.map(function (n, i) {
      return '<div class="st-post st-post-' + i + '"><div class="st-post-h"><span class="st-av">' + esc(initials(C.nome)) + '</span><b>' + n[0] + '</b></div>' +
        '<div class="media">' + pic(nm('clipPoster', n[2]), 'Post em ' + n[0]) + '<span class="st-ai">Conteúdo de IA</span></div>' +
        '<p>' + esc(legenda(n[1])) + '</p>' +
        '<span class="pill accent"><span class="dot"></span>Agendado, 11h30</span></div>';
    }).join('');
    var tPosts = '<article class="st-get st-get-posts">' +
      '<div class="st-get-mock st-posts">' + posts + '</div>' +
      '<div class="st-get-t"><h3>Posts agendados</h3><p>Uma legenda para cada rede, com o rótulo de conteúdo de IA ligado. Você revisa antes, se quiser.</p><span class="st-incl">' + incl('redes') + '</span></div>' +
      '</article>';

    var an = D.anuncio;
    var tAd = '<article class="st-get st-get-ad">' +
      '<div class="st-get-mock st-ad-w">' +
      '<div class="st-ad"><div class="st-ad-h"><span class="st-av">' + esc(initials(C.nome)) + '</span><span><b>' + esc(C.marca) + '</b><small>Patrocinado</small></span></div>' +
      '<p class="st-ad-tx">' + esc(an.texto) + '</p>' +
      '<div class="media">' + pic(nm('foto', 'varanda'), 'Criativo do anúncio') + '</div>' +
      '<div class="st-ad-f"><span><small>WhatsApp</small><b>' + esc(an.titulo) + '</b></span><span class="st-ad-cta">' + esc(an.cta) + '</span></div></div>' +
      '<div class="st-ad-state"><div><i class="st-switch" aria-hidden="true"></i><b>Campanha pausada</b></div>' +
      '<span>' + HB.fmt.brl(an.verbaDia) + ' por dia, ' + an.dias + ' dias. Só você ativa e paga.</span></div>' +
      '</div>' +
      '<div class="st-get-t"><h3>Anúncio em rascunho</h3><p>A campanha chega montada no Meta e no Google, com público, criativo e verba sugerida. Ela nasce pausada.</p><span class="st-incl">' + incl('anuncios') + '</span></div>' +
      '</article>';

    return '<section class="st-sec st-gets" id="st-gets"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">O que você recebe por imóvel</h2><p class="st-lead">Cinco entregas, todas feitas a partir das mesmas fotos.</p></header>' +
      '<div class="st-get-grid">' + tVideo + tPage + tAv + tPosts + tAd + '</div>' +
      '</div></section>';
  }

  /* ---------- 5. três passos ---------- */
  function bubble(m) {
    if (!m) return '';
    if (m.de === 'sistema') return '<div class="st-b-sys">' + esc(m.txt) + '</div>';
    var h = '';
    if (m.fotos) h += '<div class="st-b-fotos">' + m.fotos.map(function (id) { return '<span class="media">' + pic(nm('thumb', id), '') + '</span>'; }).join('') + '</div>';
    if (m.video) h += '<div class="media st-b-video">' + pic(D.assets.tourWidePoster, 'Vídeo do imóvel') + '<span class="st-playdot">' + IC.play + '</span></div>';
    if (m.link) h += '<div class="st-b-link"><span class="media">' + pic(nm('thumb', 'sala'), '') + '</span><span><b>' + esc(I.titulo) + '</b><small>' + esc(C.dominio) + '</small></span></div>';
    if (m.txt) h += '<p>' + esc(m.txt) + '</p>';
    if (m.botoes) h += '<div class="st-b-btns">' + m.botoes.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</div>';
    return '<div class="st-b ' + (m.de === 'cliente' ? 'st-b-me' : 'st-b-them') + '">' + h + '</div>';
  }
  function tplSteps() {
    var cv = D.conversa || [];
    var steps = [
      ['Mande as fotos', 'Do jeito que estão no seu celular, na conversa com a Habitese.', [0, 1, 2, 3]],
      ['Confirme os dados do imóvel', 'A recepção pergunta só o que falta e registra a autorização do proprietário.', [4, 5, 6, 7]],
      ['Receba tudo no mesmo chat', 'Vídeo, link da página e posts agendados, ' + D.marca.prazo + '.', [8, 9, 10, 11]]
    ];
    var html = steps.map(function (s, i) {
      return '<li class="st-step"><div class="st-chat" aria-hidden="true"><div class="st-chat-h"><span class="st-av">' + esc(D.marca.nome.charAt(0)) + '</span><span><b>' + esc(D.marca.nome) + '</b><small>conta comercial</small></span></div>' + s[2].map(function (k) { return bubble(cv[k]); }).join('') + '</div>' +
        '<div class="st-step-t"><span class="st-step-n num">' + (i + 1) + '</span><div><h3>' + s[0] + '</h3><p>' + esc(s[1]) + '</p></div></div></li>';
    }).join('');
    return '<section class="st-sec st-steps" id="st-steps"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">Três passos, tudo pelo WhatsApp</h2><p class="st-lead">Sem aplicativo novo e sem painel para aprender.</p></header>' +
      '<ol class="st-step-l">' + html + '</ol>' +
      '</div></section>';
  }

  /* ---------- 6. a conta ---------- */
  function tplConta() {
    var an = D.ancora, full = firstWith('anuncios') || D.pacotes[D.pacotes.length - 1], pro = pk('profissional');
    var nums = (String(an.texto).match(/R\$\s*[\d.]+/g) || []).map(function (s) { return parseInt(s.replace(/\D/g, ''), 10); });
    var lo = nums[0], hi = nums[1] || nums[0];
    var rows = an.itens.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    var bars = '', diff = '';
    if (lo && hi) {
      bars = '<div class="st-bars" role="img" aria-label="Comparação: separado de ' + HB.fmt.brl(lo) + ' a ' + HB.fmt.brl(hi) + ' por mês, pacote ' + HB.fmt.brl(full.preco) + ' por mês">' +
        '<div class="st-bar st-bar-a"><span>Separado</span><i style="--w:' + (lo / hi * 100).toFixed(1) + '%"><u></u></i><b class="num">' + HB.fmt.brl(lo) + ' a ' + HB.fmt.brl(hi) + '</b></div>' +
        '<div class="st-bar st-bar-b"><span>Habitese</span><i style="--w:' + (full.preco / hi * 100).toFixed(1) + '%"></i><b class="num">' + HB.fmt.brl(full.preco) + '</b></div>' +
        '</div>';
      diff = '<p class="st-diff">De <b class="num">' + HB.fmt.brl(lo - full.preco) + '</b> a <b class="num">' + HB.fmt.brl(hi - full.preco) + '</b> a menos por mês.</p>';
    }
    return '<section class="st-sec st-conta" id="st-conta"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">A conta</h2><p class="st-lead">Cada peça contratada separada, contra o pacote que já traz todas.</p></header>' +
      '<div class="st-conta-grid">' +
      '<div class="st-rc"><p class="st-rc-h">Contratando separado</p><dl>' + rows + '</dl>' +
      '<div class="st-rc-total"><span>Por mês</span><b class="num">' + (lo ? HB.fmt.brl(lo) + ' a ' + HB.fmt.brl(hi) : esc(an.texto)) + '</b></div></div>' +
      '<div class="st-pack"><p class="st-pack-k">Com a Habitese, no pacote ' + esc(full.nome) + '</p>' +
      '<p class="st-pack-p"><b class="num">' + HB.fmt.brl(full.preco) + '</b><span>' + esc(full.unidade) + '</span></p>' +
      '<p class="st-pack-d">Vídeo, site, apresentador, posts e anúncios em rascunho, em até ' + full.imoveisMes + ' imóveis por mês.</p>' +
      bars + diff +
      (pro ? '<p class="st-pack-alt">Sem os anúncios, o ' + esc(pro.nome) + ' sai por ' + HB.fmt.brl(pro.preco) + ' ' + esc(pro.unidade) + '.</p>' : '') +
      '</div>' +
      '</div>' +
      '<p class="mono st-fonte">' + esc(String(an.fonte).replace(/\s*\([^)]*\)/g, '')) + ' A verba de anúncio fica fora do pacote.</p>' +
      '</div></section>';
  }

  /* ---------- 7. pacotes ---------- */
  function tplPlans() {
    var feats = [['video', 'video', 'Vídeo'], ['site', 'page', 'Página'], ['avatar', 'voice', 'Apresentador'], ['redes', 'posts', 'Posts'], ['anuncios', 'ad', 'Anúncio']];
    var cards = D.pacotes.map(function (p) {
      var lights = feats.map(function (f) { var on = p.agentes.indexOf(f[0]) >= 0; return '<li class="' + (on ? 'on' : '') + '">' + IC[f[1]] + '<span>' + f[2] + (on ? '' : ' <i>(não incluso)</i>') + '</span></li>'; }).join('');
      var itens = p.itens.map(function (t) { return '<li>' + IC.check + '<span>' + esc(t) + '</span></li>'; }).join('');
      return '<article class="st-plan' + (p.destaque ? ' st-plan-top' : '') + '">' +
        (p.destaque ? '<span class="st-plan-flag">Recomendado</span>' : '') +
        '<h3>' + esc(p.nome) + '</h3>' +
        '<p class="st-plan-p"><b class="num">' + HB.fmt.brl(p.preco) + '</b><span>' + esc(p.unidade) + '</span></p>' +
        '<p class="st-plan-r">' + esc(p.resumo) + '</p>' +
        '<ul class="st-lights" aria-label="Entregas do pacote">' + lights + '</ul>' +
        '<ul class="st-plan-i">' + itens + '</ul>' +
        '<button class="btn ' + (p.destaque ? 'st-btn-mint' : 'dark') + '" data-go="pedido" data-st-pacote="' + esc(p.id) + '">' + IC.wa + 'Escolher ' + esc(p.nome) + '</button>' +
        '</article>';
    }).join('');
    return '<section class="st-sec st-plans" id="st-plans"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">Pacotes</h2><p class="st-lead">Escolha pelo número de imóveis que você divulga por mês.</p></header>' +
      '<div class="st-plan-grid">' + cards + '</div>' +
      '<div class="st-plan-foot"><p><b>' + HB.fmt.brl(D.implantacao.preco) + '</b> ' + esc(D.implantacao.regra.charAt(0).toLowerCase() + D.implantacao.regra.slice(1)) + '</p>' +
      '<p class="mono">Preços sugeridos pela pesquisa de mercado, a definir.</p></div>' +
      '</div></section>';
  }

  /* ---------- 8. IA com responsabilidade ---------- */
  function tplRules() {
    var pickR = [[0, 'id'], [2, 'home'], [3, 'sign'], [5, 'pause']];
    var seals = pickR.map(function (pr, n) {
      var r = (D.regras || [])[pr[0]]; if (!r) return '';
      var base = String(r[2]).toUpperCase() + '  •  ', reps = Math.max(1, Math.round(56 / base.length)), ring = '';
      for (var k = 0; k < reps; k++) ring += base;
      var fs = Math.max(8.5, Math.min(11.5, 376 / (ring.length * 0.66)));
      return '<li class="st-seal"><svg class="st-seal-svg" viewBox="0 0 160 160" aria-hidden="true">' +
        '<defs><path id="st-arc-' + n + '" d="M80 80m-61 0a61 61 0 1 1 122 0a61 61 0 1 1-122 0"/></defs>' +
        '<circle cx="80" cy="80" r="77" class="st-seal-o"/><circle cx="80" cy="80" r="45" class="st-seal-i"/>' +
        '<text class="st-seal-tx" style="font-size:' + fs.toFixed(1) + 'px"><textPath href="#st-arc-' + n + '" textLength="376" lengthAdjust="spacing">' + esc(ring) + '</textPath></text>' +
        '<g transform="translate(56 56) scale(2)" class="st-seal-g">' + IC[pr[1]].replace(/<\/?svg[^>]*>/g, '') + '</g></svg>' +
        '<h3>' + esc(r[0]) + '</h3><p>' + esc(r[1]) + '</p><small class="st-seal-base">' + esc(r[2]) + '</small></li>';
    }).join('');
    return '<section class="st-sec st-rules" id="st-rules"><div class="st-wrap">' +
      '<header class="st-head"><h2 class="st-h2">IA com responsabilidade</h2><p class="st-lead">Quatro regras que valem para todo pedido, sem exceção.</p></header>' +
      '<ul class="st-seal-l">' + seals + '</ul>' +
      '</div></section>';
  }

  /* ---------- 9. perguntas e chamada final ---------- */
  function tplFaq() {
    var R = D.regras || [], rg = function (i) { return (R[i] && R[i][1]) || ''; };
    var conf = (D.agentes || []).filter(function (a) { return a.id === 'conferencia'; })[0];
    var qs = [
      ['A IA muda alguma coisa no meu imóvel?', 'Não. ' + rg(2)],
      ['Em quanto tempo eu recebo?', 'A entrega chega pelo WhatsApp ' + D.marca.prazo + '. Antes disso, ' + (conf ? 'a conferência compara cada clipe com a foto original e uma pessoa da Habitese aprova o vídeo.' : 'uma pessoa da Habitese aprova o vídeo.')],
      ['O agente publica ou anuncia sozinho?', 'Os posts ficam agendados e você pode revisar as legendas antes. ' + rg(5)],
      ['Quem paga a verba dos anúncios?', 'Você, direto para o Meta e o Google. A verba fica fora do pacote e a campanha só roda depois que você ativa.'],
      ['O apresentador usa o meu rosto e a minha voz?', 'Só se você autorizar. ' + rg(3) + ' Sem autorização, a narração usa uma voz padrão.'],
      ['Meu CRECI aparece no material?', rg(0)],
      ['Preciso instalar ou aprender alguma ferramenta?', 'Não. O pedido, a aprovação das legendas e a entrega acontecem na conversa do WhatsApp.']
    ];
    var list = qs.map(function (x, i) { return '<details class="st-q"' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(x[0]) + '</span><i aria-hidden="true"></i></summary><p>' + esc(x[1]) + '</p></details>'; }).join('');
    return '<section class="st-sec st-faq" id="st-faq"><div class="st-wrap st-faq-grid">' +
      '<header class="st-head"><h2 class="st-h2">Perguntas frequentes</h2><p class="st-lead">O que vale saber antes do primeiro pedido.</p></header>' +
      '<div class="st-q-l">' + list + '</div>' +
      '</div></section>';
  }
  function tplEnd() {
    var ess = pk('essencial') || D.pacotes[0];
    return '<section class="st-end st-ink" id="st-end">' +
      '<div class="media st-end-bg">' + HB.ui.video(D.assets.tourWide, { poster: D.assets.tourWidePoster, autoplay: false, attrs: 'data-st-auto aria-hidden="true" tabindex="-1"' }) + '</div>' +
      '<div class="st-wrap st-end-in"><h2 class="st-h1">Seu próximo imóvel sai com vídeo, página e anúncio.</h2>' +
      '<p class="st-sub">Mande as fotos hoje e receba ' + esc(D.marca.prazo) + '. A partir de ' + HB.fmt.brl(ess.preco) + ' ' + esc(ess.unidade) + '.</p>' +
      '<div class="st-cta"><button class="btn st-btn-lg st-btn-mint" data-go="pedido">' + IC.wa + 'Quero começar pelo WhatsApp</button>' +
      '<button class="btn ghost st-btn-lg" data-go="producao">Ver como funciona por dentro</button></div></div>' +
      '</section>' +
      '<footer class="st-foot"><div class="st-wrap"><span class="st-foot-b">' + esc(D.marca.nome) + '</span><span>' + esc(D.marca.slogan) + '</span>' +
      '<p class="mono">Demonstração. A corretora ' + esc(C.nome) + ' e o CRECI são fictícios. Vídeos da seção "Na prática" gerados com Google Flow (Veo 3.1) e FFmpeg.</p></div></footer>';
  }

  function tplLightbox() {
    return '<div class="st-lb" id="st-lb" role="dialog" aria-modal="true" aria-label="Visualização ampliada da foto" hidden>' +
      '<div class="st-lb-backdrop" data-lb-close></div>' +
      '<div class="st-lb-panel">' +
      '<button type="button" class="st-lb-close" data-lb-close aria-label="Fechar ampliação">' + IC.close + '</button>' +
      '<button type="button" class="st-lb-nav st-lb-prev" data-lb-step="-1" aria-label="Foto anterior" hidden>' + IC.prev + '</button>' +
      '<figure class="st-lb-fig">' +
      '<img id="st-lb-img" alt="" decoding="async">' +
      '<figcaption class="st-lb-bar"><span id="st-lb-cap"></span><span class="mono" id="st-lb-count"></span></figcaption>' +
      '</figure>' +
      '<button type="button" class="st-lb-nav st-lb-next" data-lb-step="1" aria-label="Próxima foto" hidden>' + IC.next + '</button>' +
      '</div></div>';
  }

  /* ---------- hero: sincronia entre fotos, vídeo e legenda ---------- */
  function setRoom(i, silent) {
    if (i === S.idx) return;
    S.idx = i;
    var a = AMB[i]; if (!a) return;
    var cap = q('#st-hero .st-cap'); if (cap) cap.textContent = a.legenda;
    qa('#st-hero .st-ph-bars > i').forEach(function (b, k) { b.className = k < i ? 'done' : (k === i ? 'on' : ''); });
    qa('#st-hero .st-th').forEach(function (t, k) { t.classList.toggle('on', k === i); });
    if (S.noVideo) { var still = q('#st-hero .st-ph-still'); if (still) still.src = HB.asset(nm('foto', a.id)); }
    if (!silent && !S.intro && S.heroOn) fly(i, 620);
  }
  function fly(i, dur) {
    if (REDUCED) return;
    var grid = q('.st-hero-grid'), th = qa('#st-hero .st-th')[i], ph = q('#st-hero .phone');
    if (!grid || !th || !ph || !grid.animate) return;
    var g = grid.getBoundingClientRect(), a = th.getBoundingClientRect(), b = ph.getBoundingClientRect();
    if (!a.width || !b.width) return;
    var im = th.querySelector('img'), ghost = document.createElement('span');
    ghost.className = 'st-ghost';
    ghost.style.cssText = 'left:' + (a.left - g.left) + 'px;top:' + (a.top - g.top) + 'px;width:' + a.width + 'px;height:' + a.height + 'px;' + (im && im.currentSrc && !im.hasAttribute('data-miss') ? 'background-image:url("' + im.currentSrc + '")' : '');
    grid.appendChild(ghost);
    var stacked = a.bottom < b.top + 20;
    var tx = stacked ? (b.left + b.width / 2) - (a.left + a.width / 2) : (b.left + 26) - a.left;
    var ty = stacked ? (b.top + 40) - a.top : Math.max(b.top + 60, Math.min(b.bottom - 120, a.top)) - a.top;
    var an = ghost.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 0.95 },
      { transform: 'translate(' + tx * 0.7 + 'px,' + ty * 0.7 + 'px) scale(.8)', opacity: 0.95, offset: 0.7 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.45)', opacity: 0 }
    ], { duration: dur || 620, easing: 'cubic-bezier(.5,0,.25,1)' });
    S.anims.push(an);
    var done = function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); };
    an.onfinish = done; an.oncancel = done;
  }
  function layoutTrack() {
    var grid = q('.st-hero-grid'), strip = q('.st-strip'), ph = q('#st-hero .phone'), svg = q('.st-track');
    if (!grid || !strip || !ph || !svg) return;
    var g = grid.getBoundingClientRect(), s = strip.getBoundingClientRect(), p = ph.getBoundingClientRect();
    if (!g.width || !p.width) return;
    svg.setAttribute('viewBox', '0 0 ' + g.width + ' ' + g.height);
    var x1, y1, x2, y2, d;
    if (s.bottom < p.top + 20) { /* empilhado: da fileira para o topo do celular */
      x1 = s.left + s.width / 2 - g.left; y1 = s.bottom - g.top + 6; x2 = p.left + p.width / 2 - g.left; y2 = p.top - g.top - 2;
      d = 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + (y1 + (y2 - y1) * 0.6) + ' ' + x2 + ' ' + (y1 + (y2 - y1) * 0.4) + ' ' + x2 + ' ' + y2;
    } else {
      x1 = s.right - g.left + 10; y1 = s.top + s.height / 2 - g.top; x2 = p.left - g.left - 2;
      y2 = Math.max(p.top + 90, Math.min(p.bottom - 90, s.top + s.height / 2)) - g.top;
      var dx = (x2 - x1) * 0.5;
      d = 'M' + x1 + ' ' + y1 + 'C' + (x1 + dx) + ' ' + y1 + ' ' + (x2 - dx) + ' ' + y2 + ' ' + x2 + ' ' + y2;
    }
    qa('path', svg).forEach(function (pt) { pt.setAttribute('d', d); });
    var c = svg.querySelector('circle'); c.setAttribute('cx', x2); c.setAttribute('cy', y2);
  }
  function stopIntro() {
    S.timers.forEach(clearTimeout); S.timers = [];
    S.anims.forEach(function (a) { try { a.cancel(); } catch (e) { } }); S.anims = [];
    qa('.st-ghost').forEach(function (gh) { if (gh.parentNode) gh.parentNode.removeChild(gh); });
    S.intro = false;
  }
  /* a sequência de abertura: as fotos aparecem, entram no celular, o vídeo começa e as entregas saltam em volta */
  function runIntro() {
    stopIntro();
    var v = q('.st-ph-video');
    if (REDUCED) { S.idx = -1; setRoom(0, true); return; }
    S.intro = true;
    S.idx = -1; setRoom(0, true);
    var ths = qa('#st-hero .st-th'), pop = 'cubic-bezier(.2,1.25,.35,1)';
    ths.forEach(function (t, i) {
      anim(t, [{ opacity: 0, transform: 'translateY(14px) scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 80 + i * 70, easing: pop, fill: 'backwards' });
    });
    anim(q('.st-track-fg'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 700, fill: 'backwards' });
    var dim = q('#st-hero .phone-screen');
    anim(dim, [{ filter: 'brightness(.35) saturate(.6)' }, { filter: 'brightness(.35) saturate(.6)', offset: 0.6 }, { filter: 'none' }], { duration: 1700, easing: 'ease-out' });
    ths.forEach(function (t, i) { later(function () { fly(i, 560); }, 820 + i * 130); });
    later(function () { if (v) { try { v.currentTime = 0; } catch (e) { } play(v); } S.t0 = Date.now(); }, 1250);
    qa('#st-hero .st-fl').forEach(function (f, i) {
      anim(f, [{ opacity: 0, transform: 'translateY(22px) scale(.82)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 1750 + i * 190, easing: pop, fill: 'backwards' });
    });
    later(function () { S.intro = false; }, 2900);
  }
  function heroClock() {
    var v = q('.st-ph-video');
    if (S.tick) clearInterval(S.tick);
    S.t0 = Date.now();
    S.tick = setInterval(function () {
      if (HB.current() !== 'site' || S.intro) return;
      var n = AMB.length, i;
      if (v && !S.noVideo && v.duration > 0 && isFinite(v.duration)) {
        if (S.seg !== v.duration) { S.seg = v.duration; q('#st-hero').style.setProperty('--st-seg', (v.duration / n).toFixed(2) + 's'); }
        i = Math.min(n - 1, Math.floor(v.currentTime / v.duration * n));
      }
      else if (REDUCED) return;
      else i = Math.floor((Date.now() - S.t0) / 2400) % n;
      setRoom(i);
    }, 200);
  }

  /* ---------- na prática: seletor de 4 demos, áudio exclusivo e lightbox ---------- */
  function syncSoundBtn(btn, muted) {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(!muted));
    btn.setAttribute('aria-label', muted ? 'Ativar som do vídeo' : 'Desativar som do vídeo');
    btn.innerHTML = (muted ? IC.volOff : IC.volOn) + '<span>' + (muted ? 'Som' : 'Com som') + '</span>';
  }
  function stopOtherAudio(exceptVideo) {
    qa('video').forEach(function (v) {
      if (v === exceptVideo) return;
      if (v.classList.contains('hb-player')) {
        try { if (!v.paused) v.pause(); } catch (e) { }
      } else if (!v.muted) {
        v.muted = true;
        var host = v.closest('.phone-screen, .media');
        if (host) syncSoundBtn(host.querySelector('[data-st-sound]'), true);
      }
    });
  }
  function pickRealDemo(i, autoPlay) {
    var d = REAL_DEMOS[i]; if (!d) return;
    S.demoIdx = i;
    qa('.st-demo-pill').forEach(function (b, k) { b.setAttribute('aria-selected', String(k === i)); });
    var v = q('#st-demo-video'), frame = q('#st-demo-frame'), info = q('#st-demo-info');
    var kicker = q('#st-demo-kicker'), seal = q('#st-demo-seal'), title = q('#st-demo-title'), desc = q('#st-demo-desc');
    var chips = q('#st-demo-chips'), plabel = q('#st-demo-photos-label'), photos = q('#st-demo-photos');
    if (v) {
      try { v.pause(); } catch (e) { }
      v.poster = HB.asset(d.poster);
      v.src = HB.asset(d.video);
      v.setAttribute('aria-label', d.title);
      try { v.load(); } catch (e) { }
      if (autoPlay) {
        stopOtherAudio(v);
        v.muted = false;
        try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
      }
    }
    if (kicker) kicker.innerHTML = '<span class="dot"></span>' + esc(d.kicker);
    if (seal) {
      if (d.seal) { seal.hidden = false; var sp = seal.querySelector('span'); if (sp) sp.textContent = d.seal; }
      else { seal.hidden = true; }
    }
    if (title) title.textContent = d.title;
    if (desc) desc.textContent = d.desc;
    if (chips) chips.innerHTML = demoChipsHtml(d);
    if (plabel) plabel.textContent = d.photosLabel;
    if (photos) { photos.setAttribute('data-count', String(d.photos.length)); photos.innerHTML = demoPhotosHtml(d); }
    anim(frame, [{ opacity: 0.4, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
    anim(info, [{ opacity: 0.45, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
  }
  function updateLightbox() {
    var lb = S.lb; if (!lb || !lb.items.length) return;
    var item = lb.items[lb.idx];
    var img = q('#st-lb-img'), cap = q('#st-lb-cap'), cnt = q('#st-lb-count');
    var prev = q('.st-lb-prev'), next = q('.st-lb-next');
    if (img) { img.removeAttribute('data-miss'); img.src = item.src; img.alt = item.cap || ''; }
    if (cap) cap.textContent = item.cap || '';
    if (cnt) cnt.textContent = lb.items.length > 1 ? (lb.idx + 1) + ' / ' + lb.items.length : '';
    var multi = lb.items.length > 1;
    if (prev) prev.hidden = !multi;
    if (next) next.hidden = !multi;
    anim(img, [{ opacity: 0.35, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
  }
  function openLightbox(items, idx, opener) {
    var lbEl = q('#st-lb'); if (!lbEl || !items || !items.length) return;
    S.lb = { items: items, idx: Math.max(0, Math.min(items.length - 1, idx || 0)), opener: opener || document.activeElement };
    lbEl.hidden = false;
    updateLightbox();
    var closeBtn = q('.st-lb-close', lbEl);
    if (closeBtn) { try { closeBtn.focus(); } catch (e) { } }
  }
  function closeLightbox() {
    var lbEl = q('#st-lb'); if (!lbEl || lbEl.hidden) return;
    lbEl.hidden = true;
    var opener = S.lb && S.lb.opener;
    S.lb = null;
    if (opener && opener.focus) { try { opener.focus(); } catch (e) { } }
  }
  function stepLightbox(delta) {
    if (!S.lb || S.lb.items.length < 2) return;
    S.lb.idx = (S.lb.idx + delta + S.lb.items.length) % S.lb.items.length;
    updateLightbox();
  }

  /* ---------- da foto ao vídeo ---------- */
  function pickAmb(i) {
    var a = AMB[i]; if (!a) return;
    qa('.st-tab').forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); });
    var ph = q('#st-f2v-photo img'), box = q('#st-f2v-clip'), v = box && box.querySelector('video'), cap = q('#st-f2v-cap');
    if (ph) { ph.removeAttribute('data-miss'); ph.alt = 'Foto: ' + a.nome; ph.src = HB.asset(nm('foto', a.id)); }
    if (v) { v.poster = HB.asset(nm('clipPoster', a.id)); v.src = HB.asset(nm('clip', a.id)); try { v.load(); } catch (e) { } play(v); }
    if (cap) cap.textContent = a.legenda;
    anim(q('#st-f2v-photo'), [{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    anim(box, [{ opacity: 0.35, transform: 'scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }

  /* ---------- teste com as suas fotos: tour em canvas ---------- */
  var PER = 2600, FADE = 650;
  function tourLoad(list, own) {
    var T = { own: !!own, slides: [], t0: 0, last: -1 };
    list.forEach(function (it) {
      var s = { cap: it.cap, img: new Image(), ok: false, bad: false };
      s.img.decoding = 'async';
      s.img.onload = function () { s.ok = true; if (REDUCED) tourFrame(true); };
      s.img.onerror = function () { s.bad = true; tourCheck(T); };
      s.img.src = it.url;
      T.slides.push(s);
    });
    S.tour = T; T.t0 = performance.now();
    var bars = q('#st-try-bars'); if (bars) bars.innerHTML = T.slides.map(function () { return '<i><b></b></i>'; }).join('');
    var th = q('#st-try-thumbs');
    if (th) th.innerHTML = list.map(function (it, i) { return '<li><span class="media"><img src="' + esc(it.thumb || it.url) + '" alt="Foto ' + (i + 1) + '" decoding="async"></span></li>'; }).join('');
    var stt = q('#st-try-status'), rs = q('#st-try-reset');
    if (stt) stt.innerHTML = '<span class="dot"></span>' + (own ? 'Seu tour com ' + list.length + (list.length > 1 ? ' fotos' : ' foto') : 'Exemplo com as fotos da demonstração');
    if (rs) rs.hidden = !own;
    tourText(); tourFrame(true); tourLoop();
  }
  function tourCheck(T) {
    if (T !== S.tour || !T.own) return;
    if (T.slides.every(function (s) { return s.bad; })) { HB.toast('Não consegui abrir essas imagens. Tente JPG ou PNG.'); tourExample(); }
  }
  function tourExample() {
    freeUrls();
    tourLoad(AMB.map(function (a) { return { url: HB.asset(nm('foto', a.id)), thumb: HB.asset(nm('thumb', a.id)), cap: a.legenda }; }), false);
  }
  function freeUrls() { S.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) { } }); S.urls = []; }
  function tourFiles(files) {
    var imgs = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); }).slice(0, 12);
    if (!imgs.length) { HB.toast('Escolha arquivos de imagem.'); return; }
    freeUrls();
    var list = imgs.map(function (f) { var u = URL.createObjectURL(f); S.urls.push(u); return { url: u, cap: null }; });
    tourLoad(list, true);
    HB.toast(list.length > 1 ? list.length + ' fotos no tour' : '1 foto no tour');
    var out = q('.st-try-out');
    if (out && window.innerWidth < 900) { try { out.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (e) { } }
  }
  function tourText() {
    var T = S.tour; if (!T) return;
    var m = q('#st-in-marca'), c = q('#st-in-creci'), box = q('#st-try');
    var marca = (m && m.value.trim()) || (T.own ? 'Sua marca aqui' : C.marca), creci = (c && c.value.trim()) || (T.own ? 'CRECI' : C.creci);
    var bm = q('[data-st="marca"]', box), bc = q('[data-st="creci"]', box), av = q('.st-av', box);
    if (bm) bm.textContent = marca; if (bc) bc.textContent = creci; if (av) av.textContent = initials(marca);
    T.last = -1;
    if (REDUCED || !S.tourOn) tourFrame(true);
  }
  function tourCaption(i) {
    var T = S.tour, s = T.slides[i], inp = q('#st-in-cap'), typed = inp && inp.value.trim();
    var cap = q('#st-try-cap'), cnt = q('#st-try-count');
    if (cap) cap.textContent = typed || s.cap || 'Seu imóvel em vídeo';
    if (cnt) cnt.innerHTML = 'Foto <b>' + (i + 1) + '</b> de ' + T.slides.length;
    qa('#st-try-bars > i').forEach(function (b, k) { b.className = k < i ? 'done' : (k === i ? 'on' : ''); });
    qa('#st-try-thumbs > li').forEach(function (l, k) { l.classList.toggle('on', k === i); });
  }
  function drawSlide(ctx, W, H, s, k, u, alpha) {
    ctx.globalAlpha = alpha;
    if (!s.ok) {
      var gr = ctx.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2a3440'); gr.addColorStop(1, '#151b22');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); return;
    }
    var iw = s.img.naturalWidth, ih = s.img.naturalHeight, base = Math.max(W / iw, H / ih);
    var e = u < 0 ? 0 : (u > 1 ? 1 : u); e = e * e * (3 - 2 * e); /* suaviza início e fim do movimento */
    var z = 1.1, px = 0, py = 0, mode = k % 4;
    if (mode === 0) { z = 1.02 + 0.14 * e; }
    else if (mode === 1) { z = 1.1; px = -0.75 + 1.5 * e; }
    else if (mode === 2) { z = 1.18 - 0.14 * e; py = -0.3 + 0.3 * e; }
    else { z = 1.1; px = 0.75 - 1.5 * e; }
    var w = iw * base * z, h = ih * base * z, ex = (w - W) / 2, ey = (h - H) / 2;
    ctx.drawImage(s.img, -ex + px * ex, -ey + py * ey, w, h);
  }
  function tourFrame(force) {
    var T = S.tour, cv = q('#st-try-cv'); if (!T || !cv) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var W = cv.width, H = cv.height, n = T.slides.length, total = n * PER;
    var tt = REDUCED ? 0 : ((performance.now() - T.t0) % total), i = Math.floor(tt / PER) % n, loc = tt - i * PER;
    ctx.globalAlpha = 1; ctx.fillStyle = '#10151a'; ctx.fillRect(0, 0, W, H);
    drawSlide(ctx, W, H, T.slides[i], i, (loc + FADE) / (PER + FADE), 1);
    if (n > 1 && loc > PER - FADE) { var f = (loc - (PER - FADE)) / FADE; drawSlide(ctx, W, H, T.slides[(i + 1) % n], (i + 1) % n, (f * FADE) / (PER + FADE), f); }
    ctx.globalAlpha = 1;
    if (i !== T.last || force) {
      T.last = i; tourCaption(i);
      var bar = qa('#st-try-bars > i')[i], fill = bar && bar.firstChild;
      if (fill && fill.animate && !REDUCED) { try { fill.animate([{ transform: 'scaleX(' + (loc / PER) + ')' }, { transform: 'scaleX(1)' }], { duration: PER - loc, fill: 'forwards' }); } catch (e) { } }
    }
  }
  function tourLoop() {
    if (S.raf || REDUCED) return;
    var step = function () {
      S.raf = 0;
      if (!S.tourOn || HB.current() !== 'site' || document.hidden) return;
      tourFrame(false);
      S.raf = requestAnimationFrame(step);
    };
    S.raf = requestAnimationFrame(step);
  }

  /* ---------- montagem ---------- */
  function wire() {
    /* imagem ou vídeo que faltar some e deixa o degradê da moldura */
    root.addEventListener('error', function (e) {
      var t = e.target; if (!t || !t.tagName) return;
      if (t.tagName === 'IMG') t.setAttribute('data-miss', '');
      if (t.tagName === 'VIDEO' && t.classList.contains('st-ph-video') && !S.noVideo) {
        S.noVideo = true; q('#st-hero').classList.add('st-novideo');
        var still = q('.st-ph-still'), a = AMB[Math.max(0, S.idx)]; if (still && a) still.src = HB.asset(nm('foto', a.id));
      }
    }, true);
    root.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG') t.removeAttribute('data-miss'); }, true);

    root.addEventListener('click', function (e) {
      var tab = e.target.closest('.st-tab'); if (tab) { pickAmb(Number(tab.dataset.amb)); return; }
      var dp = e.target.closest('.st-demo-pill'); if (dp) { pickRealDemo(Number(dp.dataset.realDemo), true); return; }
      var snd = e.target.closest('[data-st-sound]');
      if (snd) {
        var host = snd.closest('.phone-screen, .media'), vid = host && host.querySelector('video');
        if (vid) {
          var nextMuted = !vid.muted;
          if (!nextMuted) stopOtherAudio(vid);
          vid.muted = nextMuted;
          syncSoundBtn(snd, nextMuted);
          if (!nextMuted) { try { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (er) { } }
        }
        return;
      }
      if (e.target.closest('[data-st-play-exp]')) {
        var ev = q('#st-exp-video');
        if (ev) {
          stopOtherAudio(ev);
          ev.muted = false;
          try { var ep = ev.play(); if (ep && ep.catch) ep.catch(function () { }); } catch (er) { }
          try { ev.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (er) { }
        }
        return;
      }
      var watch = e.target.closest('[data-st-watch]');
      if (watch) {
        var what = watch.dataset.stWatch;
        if (what === 'explicativo') {
          var exp = q('#st-real-exp'), expv = q('#st-exp-video');
          if (exp) { try { exp.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (er) { } }
          if (expv) { stopOtherAudio(expv); expv.muted = false; try { var wp = expv.play(); if (wp && wp.catch) wp.catch(function () { }); } catch (er) { } }
        } else if (what === 'apresentadora') {
          var sec = q('#st-real-demos');
          if (sec) { try { sec.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (er) { } }
          pickRealDemo(2, true);
        }
        return;
      }
      var lbDemo = e.target.closest('[data-lb-demo]');
      if (lbDemo) {
        var did = lbDemo.dataset.lbDemo, di = Number(lbDemo.dataset.lbIdx) || 0;
        var found = REAL_DEMOS.filter(function (x) { return x.id === did; })[0];
        if (found) openLightbox(found.photos.map(function (p) { return { src: HB.asset(p.file), cap: p.cap }; }), di, lbDemo);
        return;
      }
      var lbSrc = e.target.closest('[data-lb-src]');
      if (lbSrc) { openLightbox([{ src: lbSrc.dataset.lbSrc, cap: lbSrc.dataset.lbCap || '' }], 0, lbSrc); return; }
      var fz = e.target.closest('[data-st-f2v-zoom]');
      if (fz) {
        var curTab = q('.st-tab[aria-selected="true"]'), idx = curTab ? Number(curTab.dataset.amb) : 0;
        openLightbox(AMB.map(function (a) { return { src: HB.asset(nm('foto', a.id)), cap: a.nome + ' · ' + a.legenda }; }), idx, fz);
        return;
      }
      if (e.target.closest('[data-lb-close]')) { closeLightbox(); return; }
      var stp = e.target.closest('[data-lb-step]'); if (stp) { stepLightbox(Number(stp.dataset.lbStep)); return; }
      var th = e.target.closest('#st-hero .st-th');
      if (th) { var v = q('.st-ph-video'), i = Number(th.dataset.i); if (v && v.duration > 0 && isFinite(v.duration)) { try { v.currentTime = i / AMB.length * v.duration + 0.05; } catch (er) { } play(v); } S.t0 = Date.now() - i * 2400; setRoom(i); return; }
      var pb = e.target.closest('[data-st-pacote]'); if (pb) { HB.state.pacote = pb.dataset.stPacote; HB.emit('pacote', HB.state.pacote); return; }
      if (e.target.closest('#st-try-reset')) { var fi = q('#st-file'); if (fi) fi.value = ''; tourExample(); }
    });
    q('.st-tabs').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var tabs = qa('.st-tab'), cur = tabs.indexOf(document.activeElement); if (cur < 0) return;
      e.preventDefault();
      var nx = (cur + ((e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1) + tabs.length) % tabs.length;
      tabs[nx].focus(); pickAmb(nx);
    });
    var dnav = q('.st-demo-nav');
    if (dnav) {
      dnav.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var pills = qa('.st-demo-pill'), cur = pills.indexOf(document.activeElement); if (cur < 0) return;
        e.preventDefault();
        var nx = (cur + (e.key === 'ArrowRight' ? 1 : -1) + pills.length) % pills.length;
        pills[nx].focus(); pickRealDemo(nx, true);
      });
    }
    ['#st-exp-video', '#st-demo-video'].forEach(function (sel) {
      var pv = q(sel); if (!pv) return;
      var fr = pv.closest('.st-real-player-frame');
      pv.addEventListener('play', function () { stopOtherAudio(pv); if (fr) fr.classList.add('is-playing'); });
      pv.addEventListener('pause', function () { if (fr) fr.classList.remove('is-playing'); });
      pv.addEventListener('ended', function () { if (fr) fr.classList.remove('is-playing'); });
    });
    document.addEventListener('keydown', function (e) {
      var lbEl = q('#st-lb'); if (!lbEl || lbEl.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    });

    var file = q('#st-file'), drop = q('#st-drop');
    file.addEventListener('change', function () { tourFiles(file.files); });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer) tourFiles(e.dataTransfer.files); });
    ['#st-in-marca', '#st-in-creci', '#st-in-cap'].forEach(function (id) { var el = q(id); if (el) el.addEventListener('input', tourText); });

    /* só toca o que está na tela */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var t = en.target;
          if (t.tagName === 'VIDEO') { if (en.isIntersecting) play(t); else { try { t.pause(); } catch (e) { } } }
          else if (t.id === 'st-try-cv') { S.tourOn = en.isIntersecting; if (S.tourOn) tourLoop(); }
          else if (t.id === 'st-hero') { S.heroOn = en.isIntersecting; }
        });
      }, { threshold: 0.12 });
      qa('video[data-st-auto]').forEach(function (v) { io.observe(v); });
      io.observe(q('#st-try-cv')); io.observe(q('#st-hero'));
    } else { S.tourOn = true; qa('video[data-st-auto]').forEach(play); }
    if (REDUCED) qa('video').forEach(function (v) { v.removeAttribute('autoplay'); v.controls = true; });

    var relayout = function () { if (HB.current() === 'site') layoutTrack(); };
    window.addEventListener('resize', relayout);
    if ('ResizeObserver' in window) { try { new ResizeObserver(relayout).observe(q('.st-hero-grid')); } catch (e) { } }
    if (document.fonts && document.fonts.ready) { try { document.fonts.ready.then(relayout); } catch (e) { } }
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.tourOn) tourLoop(); });
    /* ao sair do Site, nada continua tocando escondido */
    HB.on('route', function (id) {
      if (id === 'site') return;
      stopIntro();
      closeLightbox();
      qa('video').forEach(function (v) { try { v.pause(); } catch (e) { } });
    });
  }

  HB.register('site', {
    mount: function (el) {
      root = el; D = HB.data; C = D.corretor; I = D.imovel; AMB = D.ambientes || [];
      el.classList.add('st-root');
      el.innerHTML = '<div class="st-page">' + tplHero() + tplProof() + tplReal() + tplF2v() + tplGet() + tplSteps() + tplConta() + tplPlans() + tplRules() + tplFaq() + tplEnd() + '</div>' + tplLightbox();
      wire();
      tourExample();
      heroClock();
      S.first = true;
    },
    show: function () {
      if (!root) return;
      layoutTrack();
      var v = q('.st-ph-video'); play(v);
      if (S.tourOn) tourLoop();
      if (S.first) { S.first = false; requestAnimationFrame(function () { layoutTrack(); runIntro(); }); }
    },
    demo: function () {
      if (!root) return;
      var feed = q('.st-feed'), top = 0;
      if (feed) { /* no celular a fileira fica abaixo da dobra: a rolagem para nela */
        var r = feed.getBoundingClientRect(), y = r.top + window.pageYOffset, ph = q('#st-hero .phone').getBoundingClientRect();
        if (ph.bottom + window.pageYOffset > window.innerHeight) top = Math.max(0, y - 76);
      }
      try { window.scrollTo({ top: top, behavior: REDUCED ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, top); }
      layoutTrack();
      stopIntro();
      later(runIntro, Math.abs(window.pageYOffset - top) > 40 ? 520 : 60);
    }
  });
})();
