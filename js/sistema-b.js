/* Habitese v2 — módulo sistema-b: Site do corretor, Redes sociais e Anúncios.
   Rotas: corretor, redes, anuncios. Prefixo de classe: sb-. Lê tudo de HB.data. */
(function () {
  'use strict';
  var HB = window.HB; if (!HB) return;
  var D = HB.data, F = HB.fmt;
  var RM = false;
  try { RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

  /* ------------------------------------------------------------------ utilitários */
  var roots = {};
  var timers = { corretor: [], redes: [], anuncios: [] };
  function later(view, fn, ms) { var t = setTimeout(fn, RM ? 0 : ms); timers[view].push(t); return t; }
  function clearT(view) { timers[view].forEach(clearTimeout); timers[view] = []; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mil(v) { return Math.round(v / 1000) + ' mil'; }

  var ICON = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    play: '<path d="M8 5.5v13l11-6.500z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    more: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
    bookmark: '<path d="M6 4h12v17l-6-4.500L6 21z"/>',
    share: '<path d="M14 5l7 6-7 6v-4c-5 0-8 1.5-10 5 0-6 3-10 10-10z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.800a3.5 3.5 0 0 1 0 6.400M18 14.500a6.5 6.5 0 0 1 3.5 5.5"/>',
    inbox: '<path d="M4 13l2.5-8h11L20 13v6H4zM4 13h5a3 3 0 0 0 6 0h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    up: '<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.400l-1.2 5a2 2 0 0 1-1.9 1.600H7"/>',
    down: '<g transform="rotate(180 12 12)"><path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.400l-1.2 5a2 2 0 0 1-1.9 1.600H7"/></g>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    pin: '<path d="M12 21s-6-5.5-6-10.500a6 6 0 0 1 12 0C18 15.5 12 21 12 21z"/><circle cx="12" cy="10.5" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    cam: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    spark: '<path d="M12 3l1.8 5.200L19 10l-5.2 1.800L12 17l-1.8-5.200L5 10l5.2-1.800z"/><path d="M19 16v4M17 18h4"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.500v5l4.5-2.500z" fill="currentColor" stroke="none"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    vol: '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/>',
    mute: '<path d="M11 5L6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/><path d="M22 9l-6 6M16 9l6 6"/>',
    shield: '<path d="M12 3l8 3.2v5.8c0 4.6-3.2 8-8 9.8-4.8-1.8-8-5.2-8-9.8V6.2z"/><path d="M9 12.2l2.2 2.2 4.3-4.6"/>'
  };
  function ic(n, cls) { return '<svg class="sb-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[n] || '') + '</svg>'; }

  /* Textos do roteirista. Procura em HB.data o objeto que tem `legendas`; se o núcleo não
     expuser (hoje a chave `roteiro` aparece duas vezes em data.js e a segunda vence),
     monta os textos a partir da ficha do imóvel, sem inventar dado novo. */
  function textos() {
    var t = null, k, im = D.imovel, c = D.corretor;
    for (k in D) { if (D[k] && typeof D[k] === 'object' && !Array.isArray(D[k]) && D[k].legendas) t = D[k]; }
    t = t || {};
    var ass = c.nome + ', ' + c.creci + '.';
    var dif = im.diferenciais || [];
    return {
      titulo: t.titulo || im.titulo,
      legendas: t.legendas || {
        instagram: dif.slice(0, 3).join(', ') + '. ' + im.quartos + ' quartos, ' + im.area + ' m², na ' + im.bairro + '. Quer visitar? Chama no direct. ' + ass,
        tiktok: 'Tour pelo ' + im.tipo.toLowerCase() + ' de ' + im.quartos + ' quartos na ' + im.bairro + ', ' + (dif[2] || '').toLowerCase() + '. ' + ass,
        youtube: 'Tour: ' + im.tipo.toLowerCase() + ' de ' + im.quartos + ' quartos e ' + im.area + ' m² na ' + im.bairro + ', ' + im.cidade + '. ' + c.marca + ', ' + c.creci + '.'
      },
      hashtags: t.hashtags || ['#' + im.bairro.toLowerCase(), '#imoveis' + im.uf.toLowerCase(), '#' + im.quartos + 'quartos', '#tourdeimovel']
    };
  }
  var T = textos();
  var C = D.corretor, IM = D.imovel, AMB = D.ambientes || [];
  var INICIAIS = C.nome.split(' ').map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase();
  var HANDLE = C.dominio.split('.')[0];
  var URL_IMOVEL = C.dominio + '/imoveis/' + IM.slug;
  var CONSULTA = 'apartamento 3 quartos tijuca';
  var PEDIDO = (function () {
    var p = (D.pedidos || []).filter(function (x) { return x.cliente === C.marca && x.etapa !== 'entregue'; })[0];
    return p || (D.pedidos || [])[0] || { id: '', imovel: IM.titulo };
  })();
  var HORARIO = (function () {
    var h = '11h30';
    (D.conversa || []).forEach(function (m) { var r = m.txt && /agendei.*?(\d{1,2}h\d{0,2})/i.exec(m.txt); if (r) h = r[1]; });
    return h;
  })();
  function amb(id) { for (var i = 0; i < AMB.length; i++) if (AMB[i].id === id) return AMB[i]; return { id: id, nome: id, legenda: '' }; }
  function foto(id) { return HB.asset('foto-' + id + '.jpg'); }
  function thumb(id) { return HB.asset('thumb-' + id + '.jpg'); }

  function rodape(extra) {
    return '<p class="mono sb-foot">' + esc(C.marca) + ' · ' + esc(C.creci) + ' · ' + extra + '</p>';
  }
  /* imagem que faltar some e deixa o degradê de .media */
  function guardImgs(el) {
    el.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);
    el.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = ''; }, true);
  }
  function playAll(el, on) {
    $$('video', el).forEach(function (v) {
      try { if (on) { var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); } catch (e) { }
    });
  }
  HB.on('route', function (id) {
    Object.keys(roots).forEach(function (k) { playAll(roots[k], k === id); });
  });
  /* legenda do tour trocando conforme o ambiente que está na tela */
  function legendaTour(video, alvo) {
    if (!video || !alvo || !AMB.length) return;
    function upd() {
      var d = video.duration, i = -1;
      if (d && isFinite(d)) i = Math.min(AMB.length - 1, Math.floor(video.currentTime / d * AMB.length));
      if (alvo.dataset.i !== String(i)) { alvo.dataset.i = String(i); alvo.textContent = i < 0 ? '' : AMB[i].legenda; }
    }
    video.addEventListener('timeupdate', upd); video.addEventListener('loadedmetadata', upd); upd();
  }
  function contar(node, ate, ms, fmt) {
    fmt = fmt || F.int;
    if (RM || !ms) { node.textContent = fmt(ate); return; }
    var t0 = null;
    function passo(t) {
      if (t0 == null) t0 = t;
      var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      node.textContent = fmt(Math.round(ate * e));
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  function digitar(view, node, txt, cb) {
    if (RM) { node.textContent = txt; if (cb) cb(); return; }
    var i = 0; node.textContent = ''; node.classList.add('sb-typing');
    (function passo() {
      i = Math.min(txt.length, i + 3); node.textContent = txt.slice(0, i);
      if (i < txt.length) later(view, passo, 22); else { node.classList.remove('sb-typing'); if (cb) cb(); }
    })();
  }

  /* ================================================================== SITE DO CORRETOR */
  var COR_GAL = [
    { id: 'casa-fachada', src: 'casa-1-fachada.jpg', nome: 'Fachada', legenda: 'Fachada arquitetônica contemporânea · Foto real' },
    { id: 'casa-living', src: 'casa-2-living.jpg', nome: 'Living', legenda: 'Living integrado com iluminação natural · Foto real' },
    { id: 'lote-pronto', src: 'loteamento-3-pronto.jpg', nome: 'Loteamento', legenda: 'Loteamento pronto com infraestrutura completa · Foto real' },
    { id: 'sala', src: 'foto-sala.jpg', nome: 'Sala', legenda: amb('sala').legenda || 'Sala integrada à varanda' },
    { id: 'cozinha', src: 'foto-cozinha.jpg', nome: 'Cozinha', legenda: amb('cozinha').legenda || 'Cozinha com ilha' },
    { id: 'varanda', src: 'foto-varanda.jpg', nome: 'Varanda', legenda: amb('varanda').legenda || 'Varanda com vista livre' }
  ];
  var COR_VIDS = [
    { id: 'casa', nome: 'Tour real da casa', src: 'casa-tour-flow.mp4', poster: 'tour-wide-poster.jpg', tag: 'Tour real · Flow 16:9', audio: false },
    { id: 'apresentadora', nome: 'Apresentadora PT-BR', src: 'apresentadora-habitese-flow.mp4', poster: 'apresentadora-poster.jpg', tag: 'Áudio PT-BR · CONSENT-HAB-2026-001', audio: true },
    { id: 'loteamento', nome: 'Loteamento time-lapse', src: 'loteamento-flow.mp4', poster: 'loteamento-poster.jpg', tag: 'Time-lapse · Flow 16:9', audio: false }
  ];
  var EXEMPLOS = [ /* vitrine da página inicial: usa fotos reais + exemplos da maquete */
    { capa: 'casa-1-fachada.jpg', titulo: IM.titulo, bairro: IM.bairro, area: IM.area, quartos: IM.quartos, vagas: IM.vagas, preco: IM.preco, novo: true },
    { capa: 'casa-2-living.jpg', titulo: 'Casa contemporânea com living integrado', bairro: 'Barra da Tijuca', area: 240, quartos: 4, vagas: 3, preco: 1850000 },
    { capa: 'loteamento-3-pronto.jpg', titulo: 'Lotes prontos em condomínio arborizado', bairro: 'Recreio', area: 360, quartos: 0, vagas: 0, preco: 420000 },
    { capa: 'thumb-quarto.jpg', titulo: 'Apartamento com suíte perto da praça', bairro: 'Grajaú', area: 85, quartos: 2, vagas: 1, preco: 640000 },
    { capa: 'thumb-fachada.jpg', titulo: 'Apartamento em prédio com portaria 24 h', bairro: 'Tijuca', area: 74, quartos: 2, vagas: 1, preco: 590000 },
    { capa: 'thumb-banheiro.jpg', titulo: 'Quarto e sala pronto para morar', bairro: 'Andaraí', area: 45, quartos: 1, vagas: 0, preco: 330000 }
  ];

  function siteTopo() {
    return '<header class="sb-site-top">' +
      '<div class="sb-site-brand"><i aria-hidden="true">' + INICIAIS + '</i><div><b>' + esc(C.marca) + '</b><small>' + esc(C.creci) + '</small></div></div>' +
      '<nav aria-hidden="true"><span>Comprar</span><span>Alugar</span><span>Bairros</span><span>Sobre</span></nav>' +
      '<span class="sb-site-tel">' + ic('chat') + esc(C.whatsapp) + '</span></header>';
  }
  function siteRodape() {
    return '<footer class="sb-site-foot"><b>' + esc(C.marca) + '</b><span>' + esc(C.nome) + ', corretora de imóveis · ' + esc(C.creci) + '</span><span>' + esc(C.cidade) + ' · ' + esc(C.whatsapp) + '</span></footer>';
  }
  function mapaBairro() {
    return '<svg class="sb-map" viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa ilustrativo da ' + esc(IM.bairro) + ': o imóvel fica a 300 metros do metrô">' +
      '<rect width="640" height="280" fill="#edeee6"/>' +
      '<path d="M150 -10 L262 -10 L236 86 L128 70z" fill="#d3e5cb"/><path d="M470 196 L560 180 L584 290 L486 290z" fill="#d3e5cb"/>' +
      '<path d="M-10 236 C120 214 210 250 330 226 S540 150 650 168" fill="none" stroke="#bcd9ea" stroke-width="9" stroke-linecap="round"/>' +
      '<g fill="none" stroke="#fff" stroke-linecap="round">' +
      '<path d="M-10 62 L650 132" stroke-width="7"/><path d="M-10 190 L650 248" stroke-width="7"/>' +
      '<path d="M96 -10 L60 290" stroke-width="7"/><path d="M262 -10 L214 290" stroke-width="7"/><path d="M446 -10 L404 290" stroke-width="7"/><path d="M566 -10 L536 290" stroke-width="7"/>' +
      '<path d="M-10 18 L650 60" stroke-width="5"/><path d="M178 -10 L140 290" stroke-width="5"/><path d="M346 -10 L306 290" stroke-width="5"/>' +
      '</g>' +
      '<path d="M-10 118 L650 186" fill="none" stroke="#f8e3a6" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M-10 118 L650 186" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="10 10" opacity=".8"/>' +
      '<text x="318" y="46" class="sb-map-area">' + esc(IM.bairro.toUpperCase()) + '</text>' +
      '<path d="M372 101 L352 148 L262 139" fill="none" stroke="#1b2a4a" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>' +
      '<g transform="translate(262 139)"><circle r="13" fill="#fff" stroke="#1b2a4a" stroke-width="2"/><text y="4.5" text-anchor="middle" class="sb-map-m">M</text></g>' +
      '<text x="244" y="170" text-anchor="end" class="sb-map-l">Metrô</text>' +
      '<g transform="translate(330 151)"><rect x="-24" y="-10" width="48" height="19" rx="9.5" fill="#1b2a4a"/><text y="4" text-anchor="middle" class="sb-map-d">300 m</text></g>' +
      '<g transform="translate(372 101)"><circle r="26" fill="#c4622d" opacity=".16"/><path d="M0 4C-9 -8 -13 -14 -13 -21a13 13 0 0 1 26 0C13 -14 9 -8 0 4z" fill="#c4622d" stroke="#fff" stroke-width="2"/><circle cy="-21" r="4.5" fill="#fff"/></g>' +
      '</svg>';
  }

  function paginaImovel() {
    var ini = COR_GAL[0];
    var thumbs = COR_GAL.map(function (a, i) {
      return '<button type="button" class="media" data-foto-idx="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Ver foto: ' + esc(a.nome) + '"><img src="' + HB.asset(a.src) + '" alt="" loading="lazy"><span>' + esc(a.nome) + '</span></button>';
    }).join('');
    var vidBtns = COR_VIDS.map(function (v, i) {
      return '<button type="button" data-cor-vid="' + v.id + '" aria-pressed="' + (i === 0) + '">' + ic(v.audio ? 'vol' : 'play') + esc(v.nome) + '</button>';
    }).join('');
    var fichas = [[IM.area + ' m²', 'Área'], [IM.quartos, 'Quartos'], [IM.suites, 'Suíte' + (IM.suites > 1 ? 's' : '')], [IM.vagas, 'Vaga' + (IM.vagas > 1 ? 's' : '')], [F.brl(IM.condominio), 'Condomínio'], [F.brl(IM.iptu), 'IPTU']]
      .map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    var difs = IM.diferenciais.map(function (d) { return '<li>' + ic('check') + esc(d) + '</li>'; }).join('');
    return '<div class="sb-mock sb-site" data-site="imovel">' + siteTopo() +
      '<div class="sb-site-body">' +
      '<p class="sb-crumb sb-rv" style="--i:0">Imóveis <i>›</i> ' + esc(IM.cidade) + ' <i>›</i> ' + esc(IM.bairro) + '</p>' +
      '<div class="sb-gal sb-rv" style="--i:1">' +
        '<div class="sb-gal-main media"><img data-gal-img src="' + HB.asset(ini.src) + '" alt="' + esc(ini.legenda) + '">' +
          '<span class="sb-gal-cap" data-gal-cap>' + esc(ini.legenda) + '</span><span class="sb-gal-n" data-gal-n>1 de ' + COR_GAL.length + '</span></div>' +
        '<div class="sb-gal-thumbs">' + thumbs + '</div>' +
      '</div>' +
      '<div class="sb-site-cols">' +
        '<div class="sb-site-main">' +
          '<div class="sb-rv" style="--i:2"><h2 class="sb-site-h">' + esc(IM.titulo) + '</h2>' +
            '<p class="sb-site-loc">' + ic('pin') + esc(IM.bairro) + ', ' + esc(IM.cidade) + ' · ' + esc(IM.uf) + '</p>' +
            '<p class="sb-price-in">' + F.brl(IM.preco) + '</p></div>' +
          '<div class="sb-fichas sb-rv" style="--i:3">' + fichas + '</div>' +
          '<section class="sb-rv" style="--i:4"><div class="sb-vid-head"><h3 class="sb-site-h3">Tour em vídeo</h3>' +
            '<button type="button" class="sb-cor-snd" data-cor-sound aria-pressed="false">' + ic('mute') + '<span>Ligar som</span></button></div>' +
            '<div class="sb-cor-vpick" role="group" aria-label="Escolher vídeo no site do corretor">' + vidBtns + '</div>' +
            '<div class="sb-site-video media">' + HB.ui.video(COR_VIDS[0].src, { poster: COR_VIDS[0].poster, attrs: 'controls data-cor-player' }) +
              '<span class="sb-vtag" data-cor-vtag>' + ic('play') + esc(COR_VIDS[0].tag) + '</span>' +
              '<span class="sb-vbrand"><b>' + esc(C.marca) + '</b> ' + esc(C.creci) + '</span></div></section>' +
          '<section class="sb-rv" style="--i:5"><h3 class="sb-site-h3">Sobre o imóvel</h3><p class="sb-site-p">' + esc(IM.descricao) + '</p>' +
            '<ul class="sb-difs">' + difs + '</ul></section>' +
          '<section class="sb-rv" style="--i:6"><h3 class="sb-site-h3">Localização</h3><div class="sb-map-wrap">' + mapaBairro() + '<span class="sb-map-note">Localização aproximada</span></div></section>' +
        '</div>' +
        '<aside class="sb-site-aside sb-rv" style="--i:3">' +
          '<div class="sb-price"><span>Venda</span><b>' + F.brl(IM.preco) + '</b><small>Condomínio ' + F.brl(IM.condominio) + ' · IPTU ' + F.brl(IM.iptu) + '</small></div>' +
          '<button type="button" class="sb-wa" data-wa>' + ic('chat') + 'Conversar no WhatsApp</button>' +
          '<form class="sb-form" data-visita novalidate>' +
            '<b>Agende uma visita</b>' +
            '<label><span>Nome</span><input class="sb-in" type="text" name="nome" autocomplete="off" placeholder="Seu nome"></label>' +
            '<label><span>WhatsApp</span><input class="sb-in" type="text" name="fone" inputmode="tel" autocomplete="off" placeholder="(21) 9 0000-0000"></label>' +
            '<label><span>Melhor dia</span><select class="sb-in" name="dia"><option>Sábado de manhã</option><option>Sábado à tarde</option><option>Dia de semana, depois das 18h</option></select></label>' +
            '<button type="submit" class="sb-form-btn">Pedir visita</button>' +
            '<p class="sb-form-ok" data-visita-ok hidden>' + ic('check') + 'Pedido registrado. Nesta demonstração nada é enviado.</p>' +
          '</form>' +
          '<div class="sb-agent"><i aria-hidden="true">' + INICIAIS + '</i><div><b>' + esc(C.nome) + '</b><small>Corretora de imóveis · <span>' + esc(C.creci) + '</span></small></div></div>' +
        '</aside>' +
      '</div></div>' + siteRodape() + '</div>';
  }

  function paginaInicial() {
    var cards = EXEMPLOS.map(function (x, i) {
      var linha = x.area + ' m²' + (x.quartos ? ' · ' + x.quartos + (x.quartos > 1 ? ' quartos' : ' quarto') : ' · lote pronto') + (x.vagas ? ' · ' + x.vagas + (x.vagas > 1 ? ' vagas' : ' vaga') : '');
      return '<button type="button" class="sb-lst" data-lst="' + i + '" data-busca="' + esc((x.titulo + ' ' + x.bairro).toLowerCase()) + '">' +
        '<span class="sb-lst-img media"><img src="' + HB.asset(x.capa) + '" alt="" loading="lazy"><em>' + ic('play') + 'Tour em vídeo</em>' + (x.novo ? '<u>Novo</u>' : '') + '</span>' +
        '<span class="sb-lst-b"><b>' + F.brl(x.preco) + '</b><span class="sb-lst-t">' + esc(x.titulo) + '</span><small>' + ic('pin') + esc(x.bairro) + ' · ' + linha + '</small></span></button>';
    }).join('');
    return '<div class="sb-mock sb-site" data-site="home">' + siteTopo() +
      '<div class="sb-hero media"><img src="' + HB.asset('casa-1-fachada.jpg') + '" alt="">' +
        '<div class="sb-hero-in"><p class="sb-hero-k">' + esc(C.cidade) + ' · Zona Norte</p><h2>Seu próximo endereço na ' + esc(IM.bairro) + ' e arredores</h2>' +
        '<p>Todo imóvel com tour em vídeo, para você visitar antes de sair de casa.</p>' +
        '<form class="sb-search" data-busca-form><span class="sb-search-seg"><b>Comprar</b><span>Alugar</span></span>' +
          '<label>' + ic('search') + '<input class="sb-in" type="text" name="q" placeholder="Bairro ou tipo de imóvel" autocomplete="off" aria-label="Buscar por bairro ou tipo de imóvel"></label>' +
          '<button type="submit">Buscar</button></form></div></div>' +
      '<div class="sb-site-body"><div class="sb-lst-h"><h3 class="sb-site-h3">Imóveis em destaque</h3><span data-busca-n>' + EXEMPLOS.length + ' imóveis</span></div>' +
      '<div class="sb-lst-grid">' + cards + '</div>' +
      '<p class="sb-lst-vazio" data-busca-vazio hidden>Nenhum imóvel com esse termo. Tente o nome de um bairro.</p></div>' + siteRodape() + '</div>';
  }

  function paginaGoogle() {
    function generico(nome, url, tit, desc) {
      return '<article class="sb-res sb-dim" aria-hidden="true"><div class="sb-res-src"><i></i><div><b>' + nome + '</b><span>' + url + '</span></div></div>' +
        '<span class="sb-res-t">' + tit + '</span><p>' + desc + '</p></article>';
    }
    var rich = [F.brl(IM.preco), IM.quartos + ' quartos', IM.area + ' m²', IM.vagas + (IM.vagas > 1 ? ' vagas' : ' vaga')].join(' · ');
    return '<div class="sb-mock sb-serp">' +
      '<div class="sb-serp-top"><span class="sb-serp-logo">Google</span>' +
        '<div class="sb-serp-q"><span>' + CONSULTA + '</span>' + ic('x') + '<i></i>' + ic('search') + '</div></div>' +
      '<div class="sb-serp-tabs" aria-hidden="true"><b>Todas</b><span>Imagens</span><span>Vídeos</span><span>Maps</span><span>Notícias</span></div>' +
      '<div class="sb-serp-list">' +
        generico('Portal de imóveis', 'https://www.portal-exemplo.com.br › venda › rj › tijuca', 'Apartamentos com 3 quartos à venda na Tijuca, Rio de Janeiro', 'Encontre apartamentos de 3 quartos à venda na Tijuca. Filtre por preço, área e número de vagas e fale com o anunciante.') +
        '<article class="sb-res sb-ours">' +
          '<div class="sb-res-src"><i class="sb-fav">' + INICIAIS + '</i><div><b>' + esc(C.marca) + '</b><span>https://' + esc(C.dominio) + ' › imoveis › ' + esc(IM.slug) + '</span></div>' + ic('more') + '</div>' +
          '<div class="sb-res-row"><div class="sb-res-txt">' +
            '<a href="#corretor" class="sb-res-t" data-ver-imovel><em class="sb-n">1</em>' + esc(T.titulo) + '</a>' +
            '<p>' + esc(IM.descricao) + '</p>' +
            '<p class="sb-res-rich"><em class="sb-n">2</em>' + rich + '</p></div>' +
            '<div class="sb-res-vid media"><img src="' + HB.asset('tour-wide-poster.jpg') + '" alt=""><i>' + ic('play') + '</i><span>0:14</span><em class="sb-n">3</em></div></div>' +
        '</article>' +
        generico('Classificados da cidade', 'https://www.classificados-exemplo.com.br › imoveis › tijuca', 'Apartamento 3 quartos Tijuca: ofertas de imóveis', 'Anúncios de apartamentos na Tijuca e região. Veja fotos, compare valores de condomínio e agende uma visita.') +
      '</div></div>';
  }

  function jsonld() {
    var url = 'https://' + URL_IMOVEL;
    return {
      '@context': 'https://schema.org', '@type': 'RealEstateListing',
      name: T.titulo, url: url, description: IM.descricao, image: url + '/sala.jpg',
      offers: { '@type': 'Offer', price: IM.preco, priceCurrency: 'BRL', availability: 'https://schema.org/InStock' },
      mainEntity: {
        '@type': IM.tipo === 'Apartamento' ? 'Apartment' : 'Residence',
        numberOfBedrooms: IM.quartos, numberOfBathroomsTotal: IM.banheiros,
        floorSize: { '@type': 'QuantitativeValue', value: IM.area, unitCode: 'MTK' },
        address: { '@type': 'PostalAddress', addressLocality: IM.cidade, addressRegion: IM.uf, addressCountry: 'BR' },
        amenityFeature: IM.diferenciais
      },
      video: { '@type': 'VideoObject', name: 'Tour: ' + IM.titulo, thumbnailUrl: url + '/tour.jpg', contentUrl: url + '/tour.mp4' },
      provider: { '@type': 'RealEstateAgent', name: C.marca, identifier: C.creci, telephone: C.whatsapp }
    };
  }
  function pintarJson(txt) {
    return txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(\d+(?:\.\d+)?)\b/g, function (m, s, colon, n) {
        if (s) return colon ? '<span class="sb-jk">' + s + '</span>' + colon : '<span class="sb-js">' + s + '</span>';
        return '<span class="sb-jn">' + n + '</span>';
      });
  }

  var SEO = [
    ['Título', T.titulo.length + ' caracteres, com bairro e diferencial'],
    ['Descrição', IM.descricao.length + ' caracteres, tirada da ficha'],
    ['Dados estruturados de imóvel', 'RealEstateListing com preço, área e quartos'],
    ['Mapa do site', 'sitemap.xml atualizado com a página nova'],
    ['Imagem de compartilhamento', '1200 × 630, com a foto da sala e o preço'],
    ['Peso da página', 'Fotos comprimidas, vídeo carrega depois do texto']
  ];
  var VISOES = [['imovel', 'Página do imóvel', URL_IMOVEL], ['home', 'Página inicial do site', C.dominio], ['google', 'Como aparece no Google', 'google.com/search?q=' + CONSULTA.replace(/ /g, '+')]];

  function corretorHTML() {
    var ag = (D.agentes || []).filter(function (a) { return a.id === 'site'; })[0] || {};
    var chips = VISOES.map(function (v, i) { return '<button type="button" data-visao="' + v[0] + '" aria-pressed="' + (i === 0) + '">' + v[1] + '</button>'; }).join('');
    var panes = '<div class="sb-pane" data-pane="imovel">' + HB.ui.browser(URL_IMOVEL, paginaImovel()) + '</div>' +
      '<div class="sb-pane" data-pane="home" hidden>' + HB.ui.browser(C.dominio, paginaInicial()) + '</div>' +
      '<div class="sb-pane" data-pane="google" hidden>' + HB.ui.browser(VISOES[2][2], paginaGoogle()) +
        '<ul class="sb-legenda"><li><em class="sb-n">1</em>Título e descrição escritos pelo roteirista</li><li><em class="sb-n">2</em>Preço e ficha lidos dos dados estruturados</li><li><em class="sb-n">3</em>Miniatura do vídeo tour</li>' +
        '<li class="sb-legenda-n">Simulação de resultado. Posição e formato quem decide é o Google.</li></ul></div>';
    var itens = SEO.map(function (s, i) {
      return '<li class="is-ok" data-seo="' + i + '"><i class="sb-ck">' + ic('check') + '</i><div><b>' + s[0] + '</b><small>' + s[1] + '</small></div><span class="sb-ck-s">Pronto</span></li>';
    }).join('');
    var CIRC = 2 * Math.PI * 30;
    return '<header class="view-head"><h1>Site do corretor</h1>' +
      '<p class="lead">Cada imóvel aprovado ganha uma página no site da corretora, com o vídeo embutido e os dados que o Google lê.</p></header>' +
      '<div class="sb-bar"><div class="chips" role="group" aria-label="Visão do site">' + chips + '</div>' +
        '<button class="btn sm ghost" data-demo="corretor">' + ic('play') + 'Ver o agente publicar</button></div>' +
      '<div class="sb-cor">' +
        '<div class="sb-cor-stage">' + panes + '</div>' +
        '<aside class="sb-cor-side" aria-label="O que o agente publicou">' +
          '<div class="card sb-pub"><div class="sb-pub-h"><h3>O que o agente publicou</h3><span class="pill ok" data-pub><span class="dot"></span>No ar</span></div>' +
            '<div class="sb-stack-pills"><span class="pill accent">Astro</span><span class="pill ok">Cloudflare Pages · R$ 0</span><span class="pill sky">Schema RealEstateListing</span></div>' +
            '<ul class="sb-check">' + itens + '</ul>' +
            '<p class="sb-pub-f">' + ic('clock') + 'Publicação em ' + esc(ag.tempo || '1 min') + ' · ' + esc(ag.ferramenta || '') + '</p></div>' +
          '<div class="card sb-perf"><svg class="sb-ring" viewBox="0 0 76 76" role="img" aria-label="Meta de desempenho: nota 90 ou mais">' +
              '<circle cx="38" cy="38" r="30" class="sb-ring-bg"/><circle cx="38" cy="38" r="30" class="sb-ring-fg" data-ring stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + (CIRC * 0.1).toFixed(1) + '" transform="rotate(-90 38 38)"/>' +
              '<text x="38" y="43" text-anchor="middle">90+</text></svg>' +
            '<div><div class="sb-perf-h"><b>Desempenho no celular</b><span class="pill">Meta</span></div>' +
            '<small>Nota 90 ou mais no teste de velocidade do Google. A medição entra com o primeiro site no ar.</small></div></div>' +
          '<details class="card sb-json"><summary><span>' + ic('arrow') + 'Dados estruturados (JSON-LD)</span><code>RealEstateListing</code></summary>' +
            '<pre tabindex="0"><code>' + pintarJson(JSON.stringify(jsonld(), null, 2)) + '</code></pre>' +
            '<button type="button" class="btn sm ghost" data-copiar>' + ic('copy') + 'Copiar</button></details>' +
        '</aside></div>' +
      rodape('corretora, CRECI e números de exemplo');
  }

  var corPane = 'imovel';
  function setPane(id) {
    var el = roots.corretor; if (!el) return;
    corPane = id;
    $$('[data-visao]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.visao === id)); });
    $$('.sb-pane', el).forEach(function (p) { p.hidden = p.dataset.pane !== id; });
    playAll(el, HB.current() === 'corretor');
  }
  function setSeo(i, st) {
    var li = $('[data-seo="' + i + '"]', roots.corretor); if (!li) return;
    li.className = 'is-' + st;
    $('.sb-ck-s', li).textContent = st === 'ok' ? 'Pronto' : st === 'run' ? 'Publicando' : 'Na fila';
  }
  function setPub(on) {
    var p = $('[data-pub]', roots.corretor);
    p.className = on ? 'pill ok' : 'pill accent live';
    p.innerHTML = '<span class="dot"></span>' + (on ? 'No ar' : 'Publicando');
  }
  function bindCorretor(el) {
    guardImgs(el);
    var player = $('[data-cor-player]', el), sbtn = $('[data-cor-sound]', el), vtag = $('[data-cor-vtag]', el);
    function syncSound() {
      if (!player || !sbtn) return;
      var on = !player.muted;
      sbtn.setAttribute('aria-pressed', String(on));
      sbtn.innerHTML = ic(on ? 'vol' : 'mute') + '<span>' + (on ? 'Som ligado' : 'Ligar som') + '</span>';
    }
    if (player) player.addEventListener('volumechange', syncSound);
    el.addEventListener('click', function (e) {
      var v = e.target.closest('[data-visao]'); if (v) { setPane(v.dataset.visao); return; }
      var cv = e.target.closest('[data-cor-vid]');
      if (cv && player) {
        var picked = COR_VIDS.filter(function (x) { return x.id === cv.dataset.corVid; })[0] || COR_VIDS[0];
        $$('[data-cor-vid]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b === cv)); });
        player.src = HB.asset(picked.src);
        player.poster = HB.asset(picked.poster);
        player.load();
        if (picked.audio) { player.muted = false; player.volume = 1; }
        syncSound();
        if (vtag) vtag.innerHTML = ic(picked.audio ? 'vol' : 'play') + esc(picked.tag);
        try { var pr = player.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (er) { }
        HB.toast(picked.audio ? 'Apresentadora PT-BR no site com áudio ligado' : 'Assistindo: ' + picked.nome);
        return;
      }
      if (e.target.closest('[data-cor-sound]') && player) {
        player.muted = !player.muted;
        if (!player.muted) { player.volume = 1; try { var p2 = player.play(); if (p2 && p2.catch) p2.catch(function () { }); } catch (er) { } }
        syncSound();
        return;
      }
      var t = e.target.closest('[data-foto-idx]');
      if (t) {
        var idx = +t.dataset.fotoIdx, a = COR_GAL[idx] || COR_GAL[0], img = $('[data-gal-img]', el);
        $$('[data-foto-idx]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b === t)); });
        img.src = HB.asset(a.src); img.alt = a.legenda;
        img.classList.remove('sb-swap'); void img.offsetWidth; img.classList.add('sb-swap');
        $('[data-gal-cap]', el).textContent = a.legenda;
        $('[data-gal-n]', el).textContent = (idx + 1) + ' de ' + COR_GAL.length;
        return;
      }
      if (e.target.closest('[data-wa]')) { HB.toast('No site real, abre o WhatsApp de ' + C.nome); return; }
      var l = e.target.closest('[data-lst]');
      if (l) { if (l.dataset.lst === '0') setPane('imovel'); else HB.toast('Imóvel de exemplo da vitrine'); return; }
      if (e.target.closest('[data-ver-imovel]')) { e.preventDefault(); setPane('imovel'); return; }
      if (e.target.closest('[data-copiar]')) {
        var txt = JSON.stringify(jsonld(), null, 2);
        try { navigator.clipboard.writeText(txt).then(function () { HB.toast('JSON-LD copiado'); }, function () { HB.toast('Selecione o texto para copiar'); }); }
        catch (err) { HB.toast('Selecione o texto para copiar'); }
      }
    });
    el.addEventListener('submit', function (e) {
      e.preventDefault();
      if (e.target.matches('[data-visita]')) { $('[data-visita-ok]', el).hidden = false; HB.toast('Pedido de visita registrado'); }
    });
    var q = $('[data-busca-form] input', el);
    function filtrar() {
      var termo = q.value.trim().toLowerCase(), n = 0;
      $$('[data-lst]', el).forEach(function (c) { var ok = !termo || c.dataset.busca.indexOf(termo) >= 0; c.hidden = !ok; if (ok) n++; });
      $('[data-busca-n]', el).textContent = n + (n === 1 ? ' imóvel' : ' imóveis');
      $('[data-busca-vazio]', el).hidden = n > 0;
    }
    q.addEventListener('input', filtrar);
  }
  function demoCorretor() {
    var el = roots.corretor; if (!el) return;
    clearT('corretor');
    setPane('imovel');
    var ring = $('[data-ring]', el), CIRC = 2 * Math.PI * 30, site = $('[data-site="imovel"]', el);
    SEO.forEach(function (s, i) { setSeo(i, 'wait'); });
    setPub(false);
    ring.style.transition = 'none'; ring.setAttribute('stroke-dashoffset', CIRC.toFixed(1));
    site.classList.remove('sb-build'); void site.offsetWidth; site.classList.add('sb-build');
    SEO.forEach(function (s, i) {
      later('corretor', function () { setSeo(i, 'run'); }, 250 + i * 480);
      later('corretor', function () { setSeo(i, 'ok'); }, 250 + i * 480 + 400);
    });
    later('corretor', function () {
      setPub(true);
      ring.style.transition = ''; ring.setAttribute('stroke-dashoffset', (CIRC * 0.1).toFixed(1));
      site.classList.remove('sb-build');
      HB.toast('Página do imóvel no ar');
    }, 250 + SEO.length * 480 + 250);
  }

  HB.register('corretor', {
    mount: function (el) { roots.corretor = el; el.classList.add('sb-view'); el.innerHTML = corretorHTML(); bindCorretor(el); },
    show: function (el) { playAll(el, true); },
    demo: demoCorretor
  });

  /* ================================================================== REDES SOCIAIS */
  var PL = D.placar || { linhas: [], colunas: [] };
  var PECAS_916 = [
    { id: 'casa', nome: 'Tour Casa 9:16', video: 'tour.mp4', poster: 'tour-poster.jpg', audio: false, sub: 'Tour vertical real' },
    { id: 'loteamento', nome: 'Loteamento 9:16', video: 'loteamento-vertical.mp4', poster: 'loteamento-poster.jpg', audio: false, sub: 'Time-lapse 9:16' },
    { id: 'apresentadora', nome: 'Apresentadora 9:16 com som', video: 'apresentadora-vertical.mp4', poster: 'apresentadora-poster.jpg', audio: true, sub: 'Áudio PT-BR · CONSENT-HAB-2026-001' }
  ];
  var REDES = [
    { id: 'instagram', nome: (PL.linhas[0] || ['Instagram Reels'])[0], curto: 'IG', video: 'tour.mp4', poster: 'tour-poster.jpg', tour: true, campo: 'is_ai_generated=true', rotulo: 'Informações de IA' },
    { id: 'tiktok', nome: (PL.linhas[1] || [0, 'TikTok'])[0] || 'TikTok', curto: 'TT', video: 'loteamento-vertical.mp4', poster: 'loteamento-poster.jpg', tour: false, campo: 'is_aigc: true', rotulo: 'Gerado por IA' },
    { id: 'youtube', nome: (PL.linhas[2] || ['YouTube Shorts'])[0], curto: 'YT', video: 'apresentadora-vertical.mp4', poster: 'apresentadora-poster.jpg', tour: false, campo: 'containsSyntheticMedia: true', rotulo: 'Conteúdo alterado ou sintético' }
  ];
  /* vencedor: quem trouxe mais conversas (última coluna); desempate por salvamentos */
  var VENC = (function () {
    var best = 0;
    PL.linhas.forEach(function (l, i) { var b = PL.linhas[best]; if (l[3] > b[3] || (l[3] === b[3] && l[2] > b[2])) best = i; });
    return best;
  })();
  var NOVA_LEGENDA = (function () {
    var l = PL.linhas[VENC] || [], dif = IM.diferenciais;
    return l[2] + ' pessoas salvaram este apartamento na ' + IM.bairro + '. Ele continua disponível: ' + IM.quartos + ' quartos, ' + IM.area + ' m², ' + (dif[2] || '').toLowerCase() + '. Chama no direct para visitar. ' + C.nome + ', ' + C.creci + '.';
  })();
  var redes = { aprovado: false, repost: false };

  function uiRede(r) {
    var cap = esc(T.legendas[r.id] || '');
    var selo = '<div class="sb-creci"><b>' + esc(C.marca) + '</b>' + esc(C.creci) + '</div>';
    var sub = '<div class="sb-sub" data-sub>' + (r.tour ? '' : esc(amb('sala').legenda)) + '</div>';
    var av = '<i class="sb-av">' + INICIAIS + '</i>';
    if (r.id === 'instagram') {
      return '<div class="sb-ui sb-ig">' +
        '<div class="sb-ui-top"><b>Reels</b>' + ic('cam') + '</div>' + selo + sub +
        '<div class="sb-rail">' + ic('heart') + ic('chat') + ic('send') + ic('more') + '<i class="sb-audio"></i></div>' +
        '<div class="sb-info"><div class="sb-who">' + av + '<b>' + HANDLE + '</b><span class="sb-follow">Seguir</span></div>' +
          '<div class="sb-ailabel">' + ic('spark') + r.rotulo + '</div><p class="sb-capline">' + cap + '</p>' +
          '<div class="sb-sound">' + ic('music') + '<span>Áudio original · ' + HANDLE + '</span></div></div>' +
        '<div class="sb-nav">' + ic('home') + ic('search') + ic('plus') + ic('film', 'on') + ic('user') + '</div></div>';
    }
    if (r.id === 'tiktok') {
      return '<div class="sb-ui sb-tt">' +
        '<div class="sb-ui-top"><span>Seguindo</span><b>Para você</b>' + ic('search') + '</div>' + selo + sub +
        '<div class="sb-rail"><span class="sb-tt-av">' + av + '<em>' + ic('plus') + '</em></span>' + ic('heart') + ic('chat') + ic('bookmark') + ic('share') + '<i class="sb-disc"></i></div>' +
        '<div class="sb-info"><div class="sb-who"><b>@' + HANDLE + '</b></div><p class="sb-capline">' + cap + ' <span class="sb-tagline">' + esc(T.hashtags.slice(0, 3).join(' ')) + '</span></p>' +
          '<div class="sb-ailabel sb-chip">' + ic('spark') + r.rotulo + '</div>' +
          '<div class="sb-sound">' + ic('music') + '<span>som original · ' + HANDLE + '</span></div></div>' +
        '<div class="sb-nav sb-nav-l"><span class="on">' + ic('home') + 'Início</span><span>' + ic('users') + 'Amigos</span><span class="sb-tt-plus">' + ic('plus') + '</span><span>' + ic('inbox') + 'Mensagens</span><span>' + ic('user') + 'Perfil</span></div></div>';
    }
    return '<div class="sb-ui sb-yt">' +
      '<div class="sb-ui-top"><b>Shorts</b><span class="sb-ui-acts">' + ic('search') + ic('more') + '</span></div>' + selo + sub +
      '<div class="sb-rail sb-rail-l"><span>' + ic('up') + 'Gostei</span><span>' + ic('down') + 'Não gostei</span><span>' + ic('chat') + 'Comentar</span><span>' + ic('share') + 'Enviar</span><i class="sb-audio"></i></div>' +
      '<div class="sb-info"><div class="sb-who">' + av + '<b>@' + HANDLE + '</b><span class="sb-follow sb-sub-btn">Inscrever-se</span></div>' +
        '<p class="sb-capline">' + cap + '</p><div class="sb-ailabel">' + ic('spark') + r.rotulo + '</div></div>' +
      '<div class="sb-nav sb-nav-l"><span>' + ic('home') + 'Início</span><span class="on">' + ic('film') + 'Shorts</span><span class="sb-yt-plus">' + ic('plus') + '</span><span>' + ic('users') + 'Inscrições</span><span>' + ic('user') + 'Você</span></div></div>';
  }
  function postHTML(r) {
    return '<article class="sb-post" data-rede="' + r.id + '">' +
      '<div class="sb-ph media"' + (r.tour ? ' data-ph-tour' : '') + '>' + HB.ui.video(r.video, { poster: r.poster }) + '<div class="sb-shade"></div>' + uiRede(r) +
        '<button type="button" class="sb-ph-snd" data-rede-sound aria-pressed="false" title="Ligar ou desligar o som deste celular">' + ic('mute') + '</button></div>' +
      '<div class="sb-post-meta">' +
        '<div class="sb-post-h"><h3>' + esc(r.nome) + '</h3><span class="pill human" data-appr-pill><span class="dot"></span>Aguarda aprovação</span></div>' +
        '<p class="sb-cap">' + esc(T.legendas[r.id] || '') + '</p>' +
        '<p class="sb-tags">' + T.hashtags.map(esc).join(' ') + '</p>' +
        '<div class="sb-post-rows">' +
          '<div class="sb-prow">' + ic('clock') + '<span>Amanhã, às ' + HORARIO + '</span></div>' +
          '<div class="sb-prow sb-ai" title="Selo obrigatório validado na Fase 0. Ligado em todo vídeo gerado; o cliente não consegue desligar."><span class="sb-switch on" role="switch" aria-checked="true" aria-disabled="true" aria-label="Conteúdo de IA, ligado e travado"><i></i></span><span>Selo IA obrigatório</span>' + ic('lock') + '<code>' + r.campo + '</code></div>' +
        '</div></div></article>';
  }

  /* semana da cliente: [dia 0-6, faixa 0-1, tipo, título, miniatura, redes] */
  var DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  var HOJE = 1, AMANHA = 2, DIA_REPOST = 4;
  var FAIXAS = [HORARIO, '19h'];
  function semanaHTML() {
    var outro = (D.pedidos || []).filter(function (p) { return p.cliente === C.marca && p.etapa === 'entregue'; })[0];
    var evs = [];
    if (outro) {
      evs.push({ d: 0, f: 0, t: outro.imovel, th: 'fachada', redes: ['IG', 'TT', 'YT'], st: 'pub' });
      evs.push({ d: 2, f: 1, t: outro.imovel, th: 'fachada', redes: ['TT'], st: 'ok', tag: 'Repost do vencedor' });
    }
    evs.push({ d: AMANHA, f: 0, t: PEDIDO.imovel, th: 'sala', redes: ['IG', 'TT', 'YT'], st: 'appr' });
    evs.push({ d: DIA_REPOST, f: 0, t: PEDIDO.imovel, th: 'sala', redes: [REDES[VENC].curto], st: 'slot', tag: 'Repost do vencedor' });
    evs.sort(function (x, y) { return x.d - y.d || x.f - y.f; });
    var h = '<div class="sb-week" aria-label="Posts da semana">';
    h += '<span class="sb-wk-corner"></span>';
    DIAS.forEach(function (d, i) { h += '<span class="sb-wk-d' + (i === HOJE ? ' is-hoje' : '') + '" style="grid-column:' + (i + 2) + '">' + d + (i === HOJE ? '<em>hoje</em>' : i === AMANHA ? '<em>amanhã</em>' : '') + '</span>'; });
    FAIXAS.forEach(function (f, i) {
      h += '<span class="sb-wk-band' + (i === 0 ? ' is-best' : '') + '" style="grid-row:' + (i + 2) + '"></span>';
      h += '<span class="sb-wk-t' + (i === 0 ? ' is-best' : '') + '" style="grid-row:' + (i + 2) + '"><b>' + f + '</b>' + (i === 0 ? '<em>melhor horário</em>' : '') + '</span>';
    });
    evs.forEach(function (e) {
      var st = { pub: ['ok', 'Publicado'], ok: ['ok', 'Agendado'], appr: ['human', 'Aguarda aprovação'], slot: ['', 'Depois do placar'] }[e.st];
      h += '<div class="sb-ev is-' + e.st + '"' + (e.st === 'appr' ? ' data-appr-ev' : '') + (e.st === 'slot' ? ' data-repost-ev' : '') + ' style="grid-column:' + (e.d + 2) + ';grid-row:' + (e.f + 2) + '">' +
        '<span class="sb-ev-when">' + DIAS[e.d] + ' · ' + FAIXAS[e.f] + '</span>' +
        '<span class="sb-ev-th media"><img src="' + thumb(e.th) + '" alt="" loading="lazy"></span>' +
        '<span class="sb-ev-b"><b>' + esc(e.tag || e.t) + '</b><span class="sb-ev-nets">' + e.redes.map(function (n) { return '<i>' + n + '</i>'; }).join('') + '</span>' +
        '<small data-ev-st class="' + st[0] + '">' + st[1] + '</small></span></div>';
    });
    return h + '</div>';
  }

  function barraSVG(col) {
    var max = Math.max.apply(null, PL.linhas.map(function (l) { return l[col]; })) || 1;
    var RH = 46, MAXP = 72, h = PL.linhas.length * RH;
    var s = '<svg class="sb-pl-svg" width="100%" height="' + h + '" role="img" aria-label="' + esc(PL.colunas[col]) + ' por rede">';
    PL.linhas.forEach(function (l, i) {
      var p = Math.max(2, l[col] / max * MAXP).toFixed(1), y = i * RH, win = i === VENC, top = l[col] === max;
      s += '<g class="sb-pl-row' + (win ? ' is-win' : '') + '" tabindex="0" data-tip="' + esc(l[0] + ': ' + F.int(l[col]) + ' ' + PL.colunas[col].toLowerCase() + (top ? ' (maior da coluna)' : '')) + '" aria-label="' + esc(l[0] + ', ' + F.int(l[col]) + ' ' + PL.colunas[col].toLowerCase()) + '">' +
        '<rect x="0" y="' + y + '" width="100%" height="' + RH + '" fill="transparent"/>' +
        '<text x="0" y="' + (y + 13) + '" class="sb-pl-n">' + esc(l[0]) + '</text>' +
        '<g class="sb-pl-bar" style="--d:' + (i * 90) + 'ms"><rect x="0" y="' + (y + 21) + '" width="' + p + '%" height="14" rx="4"/><rect x="0" y="' + (y + 21) + '" width="4" height="14"/></g>' +
        '<text x="' + p + '%" dx="8" y="' + (y + 33) + '" class="sb-pl-v" data-val="' + l[col] + '">' + F.int(l[col]) + '</text></g>';
    });
    return s + '</svg>';
  }
  function placarHTML() {
    var l = PL.linhas[VENC] || [], r = REDES[VENC];
    var maisViews = 0; PL.linhas.forEach(function (x, i) { if (x[1] > PL.linhas[maisViews][1]) maisViews = i; });
    var motivo = 'Mais conversas no WhatsApp (' + l[3] + ') e ' + F.int(l[2]) + ' salvamentos.' +
      (maisViews !== VENC ? ' O ' + PL.linhas[maisViews][0] + ' teve mais visualizações, mas é a conversa que vira visita.' : '');
    var graf = [1, 2, 3].map(function (c) {
      return '<figure class="sb-pl-m' + (c === 3 ? ' is-key' : '') + '"><figcaption>' + esc(PL.colunas[c]) + (c === 3 ? '<span>critério do vencedor</span>' : '') + '</figcaption>' + barraSVG(c) + '</figure>';
    }).join('');
    var tabela = '<details class="sb-pl-tab"><summary>Ver como tabela</summary><div class="tw"><table><thead><tr>' + PL.colunas.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      PL.linhas.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td class="num">' + F.int(x[1]) + '</td><td class="num">' + F.int(x[2]) + '</td><td class="num">' + F.int(x[3]) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
    return '<section class="card sb-placar" data-placar>' +
      '<div class="sb-sec-h"><div><h2>Placar de 48 horas</h2><p class="muted">' + esc(PEDIDO.imovel) + '. O agente compara as três redes e propõe o próximo post.</p></div>' +
        '<button type="button" class="btn sm ghost" data-replay>' + ic('play') + 'Rodar o placar</button></div>' +
      '<div class="sb-pl-grid"><div class="sb-pl-charts">' + graf + '<div class="sb-tip" data-tip-box hidden></div></div>' +
        '<div class="sb-win"><span class="sb-win-th media"><img src="' + HB.asset(r.poster) + '" alt=""></span>' +
          '<div class="sb-win-b"><div class="sb-win-h"><span class="pill accent">' + ic('trophy') + 'Vencedor</span><h3>' + esc(l[0]) + '</h3></div>' +
          '<p>' + esc(motivo) + '</p></div>' +
          '<button type="button" class="btn" data-repost>Repostar o vencedor com legenda nova</button>' +
          '<div class="sb-nova" data-nova hidden><span class="mono">Nova legenda sugerida</span><p data-nova-txt></p>' +
            '<p class="sb-nova-st">' + ic('clock') + '<span>Na agenda: ' + DIAS[DIA_REPOST].toLowerCase() + ', às ' + HORARIO + '. A ' + esc(C.nome.split(' ')[0]) + ' aprova antes de sair.</span></p></div>' +
        '</div></div>' + tabela + '</section>';
  }

  function redesHTML() {
    var pecaBtns = PECAS_916.map(function (p, i) {
      return '<button type="button" data-peca="' + p.id + '" aria-pressed="' + (i === 0) + '">' + ic(p.audio ? 'vol' : 'play') + esc(p.nome) + '</button>';
    }).join('');
    return '<header class="view-head"><h1>Redes sociais</h1>' +
      '<p class="lead">Uma legenda para cada rede, o rótulo oficial de IA travado ligado e o melhor horário da conta. Nada sai sem o aceite da corretora.</p></header>' +
      '<div class="sb-ai-bar"><span class="pill accent">' + ic('shield') + 'Selos oficiais de IA (Fase 0)</span>' +
        '<div class="sb-ai-flags"><span>Instagram <code>is_ai_generated=true</code></span><span>TikTok <code>is_aigc: true</code></span><span>YouTube <code>containsSyntheticMedia: true</code></span></div></div>' +
      '<div class="sb-appr" data-appr="0">' +
        '<div class="sb-appr-l"><span class="pill human" data-appr-main><span class="dot"></span>Aguardando aprovação do cliente</span>' +
          '<p><b>3 posts</b> de ' + esc(PEDIDO.imovel) + ', para amanhã às ' + HORARIO + '.</p></div>' +
        '<div class="sb-appr-r"><button type="button" class="btn human" data-aprovar>' + ic('check') + 'Aprovar os 3 posts</button>' +
          '<button type="button" class="btn sm ghost" data-desfazer hidden>Desfazer</button></div></div>' +
      '<div class="sb-peca-bar"><span class="mono">Peça 9:16 nos celulares</span><div class="chips" role="group" aria-label="Trocar vídeo nos celulares">' + pecaBtns + '</div></div>' +
      '<div class="sb-posts">' + REDES.map(postHTML).join('') + '</div>' +
      '<section class="card sb-cal"><div class="sb-sec-h"><div><h2>Semana da ' + esc(C.nome.split(' ')[0]) + '</h2><p class="muted">Posts da cliente na semana, com o repost do vencedor depois de cada placar.</p></div>' +
        '<span class="sb-best"><i></i>Melhor horário da conta: ' + HORARIO + '</span></div>' + semanaHTML() + '</section>' +
      placarHTML() +
      rodape('corretora, CRECI e números do placar são de exemplo');
  }

  function setAprovado(v) {
    var el = roots.redes; if (!el) return;
    redes.aprovado = v;
    var box = $('.sb-appr', el); box.dataset.appr = v ? '1' : '0';
    var main = $('[data-appr-main]', el);
    main.className = v ? 'pill ok' : 'pill human';
    main.innerHTML = '<span class="dot"></span>' + (v ? 'Agendado' : 'Aguardando aprovação do cliente');
    $('[data-aprovar]', el).hidden = v; $('[data-desfazer]', el).hidden = !v;
    $$('[data-appr-pill]', el).forEach(function (p, i) {
      p.className = v ? 'pill ok sb-pop' : 'pill human';
      p.style.animationDelay = (i * 120) + 'ms';
      p.innerHTML = '<span class="dot"></span>' + (v ? 'Agendado' : 'Aguarda aprovação');
    });
    $$('.sb-post', el).forEach(function (p) { p.classList.toggle('is-ok', v); });
    var ev = $('[data-appr-ev]', el);
    if (ev) { ev.className = 'sb-ev ' + (v ? 'is-ok' : 'is-appr'); var s = $('[data-ev-st]', ev); s.className = v ? 'ok' : 'human'; s.textContent = v ? 'Agendado' : 'Aguarda aprovação'; }
  }
  function setRepost(v, animar) {
    var el = roots.redes; if (!el) return;
    redes.repost = v;
    var b = $('[data-repost]', el), nova = $('[data-nova]', el), txt = $('[data-nova-txt]', el), ev = $('[data-repost-ev]', el);
    b.disabled = v; b.textContent = v ? 'Repost na agenda' : 'Repostar o vencedor com legenda nova';
    nova.hidden = !v;
    if (ev) { ev.className = 'sb-ev ' + (v ? 'is-appr sb-pop' : 'is-slot'); var s = $('[data-ev-st]', ev); s.className = v ? 'human' : ''; s.textContent = v ? 'Aguarda aprovação' : 'Depois do placar'; }
    if (v) { if (animar) digitar('redes', txt, NOVA_LEGENDA); else txt.textContent = NOVA_LEGENDA; }
  }
  function animarPlacar() {
    var el = roots.redes; if (!el) return;
    var box = $('[data-placar]', el);
    box.classList.remove('sb-go'); box.classList.add('sb-zero'); void box.offsetWidth;
    $$('.sb-pl-v', box).forEach(function (t) { t.textContent = '0'; });
    later('redes', function () {
      box.classList.add('sb-go'); box.classList.remove('sb-zero');
      $$('.sb-pl-v', box).forEach(function (t) { contar(t, Number(t.dataset.val), 900); });
    }, 120);
  }
  function bindRedes(el) {
    guardImgs(el);
    function syncPhoneSounds() {
      $$('.sb-ph', el).forEach(function (ph) {
        var v = $('video', ph), b = $('[data-rede-sound]', ph);
        if (!v || !b) return;
        var on = !v.muted;
        b.setAttribute('aria-pressed', String(on));
        b.innerHTML = ic(on ? 'vol' : 'mute');
      });
    }
    el.addEventListener('click', function (e) {
      var pc = e.target.closest('[data-peca]');
      if (pc) {
        var p = PECAS_916.filter(function (x) { return x.id === pc.dataset.peca; })[0] || PECAS_916[0];
        $$('[data-peca]', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b === pc)); });
        $$('.sb-ph', el).forEach(function (ph, idx) {
          var v = $('video', ph), sub = $('[data-sub]', ph);
          if (!v) return;
          v.src = HB.asset(p.video);
          v.poster = HB.asset(p.poster);
          v.load();
          v.muted = !(p.audio && idx === 0);
          if (!v.muted) v.volume = 1;
          if (sub) sub.textContent = p.id === 'casa' ? '' : p.sub;
          try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (er) { }
        });
        syncPhoneSounds();
        HB.toast(p.audio ? 'Apresentadora 9:16 com som ligado no primeiro celular' : 'Celulares atualizados: ' + p.nome);
        return;
      }
      var sb = e.target.closest('[data-rede-sound]');
      if (sb) {
        var ph = sb.closest('.sb-ph'), v = ph && $('video', ph);
        if (!v) return;
        var wantOn = v.muted;
        $$('.sb-ph video', el).forEach(function (ov) { ov.muted = true; });
        if (wantOn) {
          v.muted = false; v.volume = 1;
          try { var pr2 = v.play(); if (pr2 && pr2.catch) pr2.catch(function () { }); } catch (er) { }
        }
        syncPhoneSounds();
        return;
      }
      if (e.target.closest('[data-aprovar]')) { setAprovado(true); HB.toast('3 posts aprovados e agendados'); return; }
      if (e.target.closest('[data-desfazer]')) { setAprovado(false); return; }
      if (e.target.closest('[data-replay]')) { clearT('redes'); animarPlacar(); return; }
      if (e.target.closest('[data-repost]')) { setRepost(true, true); HB.toast('Repost na agenda de ' + DIAS[DIA_REPOST].toLowerCase()); }
    });
    $$('.sb-ph[data-ph-tour]', el).forEach(function (ph) { legendaTour($('video', ph), $('[data-sub]', ph)); });
    /* dica ao passar o mouse ou focar uma barra */
    var tip = $('[data-tip-box]', el), area = $('.sb-pl-charts', el);
    function mostra(g) {
      var a = area.getBoundingClientRect(), r = g.getBoundingClientRect();
      tip.textContent = g.dataset.tip; tip.hidden = false;
      tip.style.left = Math.max(0, Math.min(a.width - tip.offsetWidth, r.left - a.left)) + 'px';
      tip.style.top = (r.top - a.top - tip.offsetHeight - 2) + 'px';
    }
    area.addEventListener('mouseover', function (e) { var g = e.target.closest('.sb-pl-row'); if (g) mostra(g); });
    area.addEventListener('mouseleave', function () { tip.hidden = true; });
    area.addEventListener('focusin', function (e) { var g = e.target.closest('.sb-pl-row'); if (g) mostra(g); });
    area.addEventListener('focusout', function () { tip.hidden = true; });
  }
  function demoRedes() {
    var el = roots.redes; if (!el) return;
    clearT('redes');
    setAprovado(false); setRepost(false);
    later('redes', function () { setAprovado(true); HB.toast('3 posts aprovados e agendados'); }, 900);
    later('redes', function () {
      var p = $('[data-placar]', el);
      try { p.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); } catch (e) { }
      animarPlacar();
    }, 2300);
  }

  HB.register('redes', {
    mount: function (el) { roots.redes = el; el.classList.add('sb-view'); el.innerHTML = redesHTML(); bindRedes(el); },
    show: function (el) { playAll(el, true); },
    demo: demoRedes
  });

  /* ================================================================== ANÚNCIOS */
  var AD = D.anuncio || {};
  var CPM_FAIXA = [8, 20]; /* premissa do agente, em reais por mil pessoas alcançadas; ainda não medida */
  var ESTADOS = ['rascunho', 'enviado', 'ativo'];
  var SELO = {
    rascunho: ['pill sb-paused', ic('pause') + 'Pausada'],
    enviado: ['pill human', '<span class="dot"></span>Aguardando cliente'],
    ativo: ['pill ok live', '<span class="dot"></span>Ativa']
  };
  function fluxo() {
    HB.state.fluxo = HB.state.fluxo || {};
    if (ESTADOS.indexOf(HB.state.fluxo.anuncio) < 0) HB.state.fluxo.anuncio = 'rascunho';
    return HB.state.fluxo;
  }
  function setAd(st) { fluxo().anuncio = st; HB.emit('fluxo'); }

  function mapaRaio() {
    var partes = String(AD.publico || '').split(', ');
    var bairros = partes.filter(function (p) { return !/\d/.test(p); }).join(', ').split(/, | e /).filter(Boolean);
    var km = (/(\d+)\s*km/.exec(AD.publico || '') || [0, '5'])[1];
    var pos = [[160, 112, 'middle'], [128, 58, 'middle'], [226, 84, 'start']];
    var labels = bairros.slice(0, 3).map(function (b, i) { return '<text x="' + pos[i][0] + '" y="' + pos[i][1] + '" text-anchor="' + pos[i][2] + '" class="sb-rm-l' + (i === 0 ? ' is-c' : '') + '">' + esc(b) + '</text>'; }).join('');
    return '<svg class="sb-rmap" viewBox="0 0 320 190" role="img" aria-label="Mapa ilustrativo: raio de ' + km + ' km a partir de ' + esc(bairros[0] || '') + '">' +
      '<g class="sb-rm-st" fill="none" stroke-linecap="round">' +
      '<path d="M-10 42 L330 70"/><path d="M-10 150 L330 172"/><path d="M52 -10 L30 200"/><path d="M118 -10 L96 200"/><path d="M256 -10 L238 200"/><path d="M-10 6 L330 22"/>' +
      '<path d="M-10 96 L330 124" class="sb-rm-av"/><path d="M190 -10 L170 200" class="sb-rm-av"/></g>' +
      '<path d="M-10 182 C70 166 120 190 190 170 S290 130 330 140" fill="none" class="sb-rm-rio"/>' +
      '<circle cx="160" cy="95" r="76" class="sb-rm-c"/>' +
      '<path d="M160 95 L236 95" class="sb-rm-r"/>' +
      '<g transform="translate(198 95)"><rect x="-18" y="-9" width="36" height="17" rx="8.5" class="sb-rm-kb"/><text y="3.5" text-anchor="middle" class="sb-rm-k">' + km + ' km</text></g>' +
      labels +
      '<g transform="translate(160 95)"><circle r="5" class="sb-rm-p"/><circle r="10" class="sb-rm-p2"/></g></svg>';
  }

  function metaAd() {
    var vidBtns = PECAS_916.map(function (p, i) {
      return '<button type="button" data-ad-vid="' + p.id + '" aria-pressed="' + (i === 0) + '">' + ic(p.audio ? 'vol' : 'play') + (p.id === 'casa' ? 'Tour 9:16' : p.id === 'loteamento' ? 'Loteamento' : 'Apresentadora') + '</button>';
    }).join('');
    return '<div class="sb-adcol"><div class="sb-adcap"><span class="mono">Meta Marketing API v27.0 · feed / reels</span><span data-selo></span></div>' +
      '<div class="sb-ad-vpick" role="group" aria-label="Escolher criativo 9:16 do anúncio">' + vidBtns +
        '<button type="button" class="sb-ad-snd" data-ad-sound aria-pressed="false" title="Ligar ou desligar o som do criativo">' + ic('mute') + '</button></div>' +
      '<div class="sb-mock sb-fb">' +
        '<div class="sb-fb-h"><i class="sb-fav">' + INICIAIS + '</i><div><b>' + esc(C.marca) + '</b><span>Patrocinado · ' + ic('globe') + '</span></div>' + ic('more') + ic('x') + '</div>' +
        '<p class="sb-fb-t">' + esc(AD.texto) + '</p>' +
        '<div class="sb-fb-v media">' + HB.ui.video('tour.mp4', { poster: 'tour-poster.jpg', attrs: 'data-ad-player' }) + '<span class="sb-vbrand"><b>' + esc(C.marca) + '</b> ' + esc(C.creci) + '</span></div>' +
        '<div class="sb-fb-cta"><div><span>WhatsApp</span><b>' + esc(AD.titulo) + '</b></div><span class="sb-fb-btn">' + ic('chat') + esc(AD.cta) + '</span></div>' +
        '<div class="sb-fb-f" aria-hidden="true"><span>' + ic('up') + 'Curtir</span><span>' + ic('chat') + 'Comentar</span><span>' + ic('share') + 'Compartilhar</span></div>' +
      '</div>' +
      '<div class="sb-api-meta"><code>status: "PAUSED"</code><code>special_ad_categories: ["HOUSING"]</code></div></div>';
  }
  function googleAd() {
    var g = AD.google || {};
    return '<div class="sb-adcol"><div class="sb-adcap"><span class="mono">Google Ads · busca (Política Housing)</span><span data-selo></span></div>' +
      '<div class="sb-mock sb-serp sb-gad">' +
        '<div class="sb-serp-top"><span class="sb-serp-logo">Google</span><div class="sb-serp-q"><span>' + CONSULTA + '</span>' + ic('search') + '</div></div>' +
        '<div class="sb-serp-list">' +
          '<article class="sb-res sb-ours"><b class="sb-spons">Patrocinado</b>' +
            '<div class="sb-res-src"><i class="sb-fav">' + INICIAIS + '</i><div><b>' + esc(C.marca) + '</b><span>https://' + esc(g.url) + '</span></div>' + ic('more') + '</div>' +
            '<span class="sb-res-t">' + esc(g.titulo) + '</span><p>' + esc(g.desc) + '</p>' +
            '<div class="sb-sitelinks"><span>Tour em vídeo</span><span>Agendar visita</span><span>Imóveis na ' + esc(IM.bairro) + '</span></div></article>' +
          '<article class="sb-res sb-dim" aria-hidden="true"><div class="sb-res-src"><i></i><div><b>Portal de imóveis</b><span>https://www.portal-exemplo.com.br › tijuca</span></div></div>' +
            '<span class="sb-res-t">Apartamentos com 3 quartos à venda na Tijuca</span><p>Encontre apartamentos de 3 quartos à venda na Tijuca. Filtre por preço e área.</p></article>' +
        '</div></div>' +
      '<div class="sb-api-meta"><code>Google Ads · status: "PAUSED"</code><code>Política Housing</code></div>' +
      '<p class="sb-adnote">' + ic('spark') + 'O rótulo de IA e as travas de Housing vão ligados nos dois criativos.</p></div>';
  }
  function configHTML() {
    var total = AD.verbaDia * AD.dias;
    var lo = total / CPM_FAIXA[1] * 1000, hi = total / CPM_FAIXA[0] * 1000, teto = Math.ceil(hi / 10000) * 10000;
    var partes = String(AD.publico || '').split(', ');
    var locais = partes.filter(function (p) { return !/\d/.test(p); }).join(', ');
    var chips = partes.filter(function (p) { return /\d/.test(p); }).map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('');
    var tit = 'Estimativa do agente: verba total dividida por um custo de ' + F.brl(CPM_FAIXA[0]) + ' a ' + F.brl(CPM_FAIXA[1]) + ' por mil pessoas alcançadas. Custo ainda não medido em campanha nossa.';
    return '<aside class="card sb-conf"><div class="sb-sec-h"><h2>Montado pelo agente</h2><span class="pill accent">' + ic('spark') + 'Automático</span></div>' +
      '<div class="sb-conf-row"><span class="mono">Objetivo</span><b>' + ic('chat') + esc(AD.objetivo) + '</b></div>' +
      '<div class="sb-conf-row"><span class="mono">Público</span><b>' + esc(locais) + '</b><div class="sb-conf-chips">' + chips + '</div></div>' +
      '<div class="sb-rmap-wrap">' + mapaRaio() + '</div>' +
      '<div class="sb-budget"><div><span class="mono">Por dia</span><b>' + F.brl(AD.verbaDia) + '</b></div><i>×</i>' +
        '<div><span class="mono">Duração</span><b>' + AD.dias + ' dias</b></div><i>=</i>' +
        '<div class="sb-total"><span class="mono">Total</span><b>' + F.brl(total) + '</b></div></div>' +
      '<p class="sb-pay">' + ic('lock') + 'Pago pela cliente, direto para a plataforma. A verba não passa pela Habitese.</p>' +
      '<div class="sb-reach"><div class="sb-reach-h"><span class="mono">Alcance em ' + AD.dias + ' dias</span><span class="pill">Estimativa do agente</span></div>' +
        '<b class="est" title="' + esc(tit) + '">' + mil(lo) + ' a ' + mil(hi) + ' pessoas</b>' +
        '<div class="sb-range" aria-hidden="true"><i style="left:' + (lo / teto * 100).toFixed(1) + '%;width:' + ((hi - lo) / teto * 100).toFixed(1) + '%"></i></div>' +
        '<div class="sb-range-ax" aria-hidden="true"><span>0</span><span>' + mil(teto / 2) + '</span><span>' + mil(teto) + '</span></div>' +
        '<small>Varia com o leilão de cada plataforma. É uma faixa, sem promessa de resultado.</small></div></aside>';
  }
  function fluxoHTML() {
    var nome = C.nome.split(' ')[0], total = AD.verbaDia * AD.dias;
    var passos = [
      ['Montada pelo agente', 'Público, criativos e verba'],
      ['Enviada ao cliente', 'Prévia e resumo no WhatsApp'],
      ['Aprovada pelo cliente', nome + ' revisa verba e público'],
      ['Ativa (paga pelo cliente)', 'Cobrança direto na plataforma']
    ].map(function (p, i) {
      return '<li data-passo="' + i + '" class="' + (i > 1 ? 'sb-hum' : '') + '"><i>' + ic('check') + '<em>' + (i + 1) + '</em></i><div><b>' + p[0] + '</b><small>' + p[1] + '</small></div></li>';
    }).join('');
    var msg = nome + ', a campanha do apartamento na ' + IM.bairro + ' está pronta e pausada. ' + F.brl(AD.verbaDia) + ' por dia, por ' + AD.dias + ' dias: total de ' + F.brl(total) + ', pago por você direto à plataforma. Revise e ative quando quiser.';
    return '<section class="card sb-flow" data-flow>' +
      '<div class="sb-flow-l"><ol class="sb-steps">' + passos + '</ol>' +
        '<div class="sb-flow-act">' +
          '<button type="button" class="btn" data-ad="enviado">' + ic('send') + 'Enviar para o cliente</button>' +
          '<button type="button" class="btn human" data-ad="ativo" hidden>' + ic('check') + 'Simular: cliente aprovou e ativou</button>' +
          '<button type="button" class="btn sm ghost" data-ad="rascunho" hidden>Voltar ao rascunho</button>' +
          '<p data-flow-hint></p></div></div>' +
      '<div class="sb-thread" aria-label="Mensagem para a cliente"><span class="mono" data-thread-k>Mensagem pronta para enviar</span>' +
        '<div class="sb-bub sb-out" data-bub><p>' + esc(msg) + '</p><span class="sb-bub-btn">Revisar campanha</span><em data-bub-st>rascunho</em></div>' +
        '<div class="sb-bub sb-in2" data-reply hidden><p>Revisei e ativei.</p><em>' + esc(nome) + '</em></div></div>' +
      '</section>';
  }
  function prazosHTML() {
    var linhas = (D.prazosApi || []).map(function (p) {
      return '<div><span class="mono">' + esc(p[0]) + '</span><b>' + esc(p[1]) + '</b><small>' + esc(p[2]) + '</small></div>';
    }).join('');
    return '<section class="sb-prazos"><h3>Prazos de aprovação das plataformas</h3><div class="sb-prazos-g">' + linhas + '</div></section>';
  }
  function anunciosHTML() {
    var nome = C.nome.split(' ')[0];
    return '<header class="sb-ads-hero"><div class="sb-ads-hero-l"><h1 class="mono sb-ads-k">Anúncios</h1>' +
        '<p class="sb-ads-msg"><span>A campanha nasce <em>pausada</em>.</span> <span>Só o cliente <strong>ativa e paga</strong>.</span></p>' +
        '<p class="lead">O agente monta público, criativos e verba no Meta e no Google. Quem liga a campanha é a corretora, na conta de anúncios dela.</p></div>' +
      '<div class="sb-kill" data-kill><div class="sb-kill-top"><span class="mono">Campanha do pedido #' + PEDIDO.id + '</span><span data-selo></span></div>' +
        '<div class="sb-kill-sw"><span class="sb-switch big" data-sw role="switch" aria-checked="false" aria-disabled="true" aria-label="Chave da campanha, controlada pela cliente"><i>' + ic('lock') + '</i></span>' +
          '<div><b data-sw-t>Desligada</b><small data-sw-s>Só a ' + esc(nome) + ' liga esta chave.</small></div></div>' +
        '<button type="button" class="btn sm ghost" data-demo="anuncios">' + ic('play') + 'Ver o caminho até ativar</button></div></header>' +
      '<div class="sb-comp-bar">' +
        '<div class="sb-comp-card"><div class="sb-comp-h"><span class="pill accent">' + ic('shield') + 'Meta Marketing API v27.0</span><span class="mono">Compliance Fase 0</span></div>' +
          '<div class="sb-comp-codes"><code>status: "PAUSED"</code><code>special_ad_categories: ["HOUSING"]</code></div>' +
          '<small>Categoria especial imobiliária obrigatória ativada em 100% dos rascunhos. Nenhuma campanha sobe ativa.</small></div>' +
        '<div class="sb-comp-card"><div class="sb-comp-h"><span class="pill sky">' + ic('shield') + 'Google Ads API</span><span class="mono">Política Housing</span></div>' +
          '<div class="sb-comp-codes"><code>status: "PAUSED"</code><code>Housing Policy compliant</code></div>' +
          '<small>Segmentação aderente à Política Housing (sem discriminação demográfica/CEP). Ativação exclusiva do cliente.</small></div>' +
      '</div>' +
      fluxoHTML() +
      '<div class="sb-ads-grid"><div class="sb-ads-mocks">' + metaAd() + '<div class="sb-adstack">' + googleAd() + prazosHTML() + '</div></div>' + configHTML() + '</div>' +
      rodape('corretora, CRECI e números de exemplo');
  }
  function renderAds() {
    var el = roots.anuncios; if (!el) return;
    var st = fluxo().anuncio, n = ESTADOS.indexOf(st), nome = C.nome.split(' ')[0];
    el.dataset.ad = st;
    $$('[data-selo]', el).forEach(function (s) {
      var novo = SELO[st][0];
      if (s.dataset.st !== st) { s.dataset.st = st; s.className = novo + ' sb-pop'; s.innerHTML = SELO[st][1]; }
    });
    /* passos concluídos: rascunho 1, enviado 2, ativo 4 */
    var feitos = [1, 2, 4][n];
    $$('[data-passo]', el).forEach(function (li, i) {
      li.classList.toggle('is-done', i < feitos);
      li.classList.toggle('is-now', i === feitos);
    });
    $$('[data-ad]', el).forEach(function (b) {
      b.hidden = !((st === 'rascunho' && b.dataset.ad === 'enviado') || (st === 'enviado' && b.dataset.ad === 'ativo') || (st === 'ativo' && b.dataset.ad === 'rascunho'));
    });
    $('[data-flow-hint]', el).textContent = st === 'rascunho' ? 'Nada foi gasto. A campanha existe na conta da cliente, pausada.'
      : st === 'enviado' ? 'A ' + nome + ' recebeu a prévia. A campanha segue pausada até ela ativar.'
        : 'Campanha no ar. A cobrança é da plataforma, no cartão da cliente.';
    $('[data-thread-k]', el).textContent = st === 'rascunho' ? 'Mensagem pronta para enviar' : 'Conversa com a cliente';
    $('[data-bub]', el).classList.toggle('is-draft', st === 'rascunho');
    $('[data-bub-st]', el).textContent = st === 'rascunho' ? 'rascunho' : 'enviada';
    $('[data-reply]', el).hidden = st !== 'ativo';
    var sw = $('[data-sw]', el);
    sw.classList.toggle('on', st === 'ativo'); sw.setAttribute('aria-checked', String(st === 'ativo'));
    $('[data-sw-t]', el).textContent = st === 'ativo' ? 'Ligada pela ' + nome : 'Desligada';
    $('[data-sw-s]', el).textContent = st === 'ativo' ? 'Ela pausa quando quiser, na conta dela.' : st === 'enviado' ? 'A ' + nome + ' está com a prévia em mãos.' : 'Só a ' + nome + ' liga esta chave.';
  }
  HB.on('fluxo', renderAds);
  function demoAnuncios() {
    if (!roots.anuncios) return;
    clearT('anuncios');
    setAd('rascunho');
    later('anuncios', function () { setAd('enviado'); HB.toast('Campanha enviada para a cliente, pausada'); }, 1100);
    later('anuncios', function () { setAd('ativo'); HB.toast('A cliente aprovou e ativou a campanha'); }, 3000);
  }
  HB.register('anuncios', {
    mount: function (el) {
      roots.anuncios = el; el.classList.add('sb-view'); el.innerHTML = anunciosHTML(); guardImgs(el);
      var adPlayer = $('[data-ad-player]', el), adSnd = $('[data-ad-sound]', el);
      function syncAdSnd() {
        if (!adPlayer || !adSnd) return;
        var on = !adPlayer.muted;
        adSnd.setAttribute('aria-pressed', String(on));
        adSnd.innerHTML = ic(on ? 'vol' : 'mute');
      }
      el.addEventListener('click', function (e) {
        var av = e.target.closest('[data-ad-vid]');
        if (av && adPlayer) {
          var p = PECAS_916.filter(function (x) { return x.id === av.dataset.adVid; })[0] || PECAS_916[0];
          $$('[data-ad-vid]', el).forEach(function (btn) { btn.setAttribute('aria-pressed', String(btn === av)); });
          adPlayer.src = HB.asset(p.video);
          adPlayer.poster = HB.asset(p.poster);
          adPlayer.load();
          adPlayer.muted = !p.audio;
          if (p.audio) adPlayer.volume = 1;
          syncAdSnd();
          try { var pr = adPlayer.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (er) { }
          HB.toast(p.audio ? 'Criativo 9:16 com apresentadora PT-BR e som' : 'Criativo 9:16: ' + p.nome);
          return;
        }
        if (e.target.closest('[data-ad-sound]') && adPlayer) {
          adPlayer.muted = !adPlayer.muted;
          if (!adPlayer.muted) { adPlayer.volume = 1; try { var pr2 = adPlayer.play(); if (pr2 && pr2.catch) pr2.catch(function () { }); } catch (er) { } }
          syncAdSnd();
          return;
        }
        var b = e.target.closest('[data-ad]'); if (!b) return;
        clearT('anuncios'); setAd(b.dataset.ad);
        HB.toast(b.dataset.ad === 'enviado' ? 'Campanha enviada para a cliente, pausada' : b.dataset.ad === 'ativo' ? 'A cliente aprovou e ativou a campanha' : 'Campanha de volta ao rascunho, pausada');
      });
      renderAds();
    },
    show: function (el) { renderAds(); playAll(el, true); },
    demo: demoAnuncios
  });
})();
