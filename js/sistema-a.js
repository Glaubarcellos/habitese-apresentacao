/* Habitese v2 — módulo Sistema A: telas `hoje` (painel dos sócios) e `pedido` (pedido pelo WhatsApp).
   Lê tudo de HB.data. Classes com prefixo sa-. Sem dependências externas. */
(function () {
  'use strict';
  var HB = window.HB; if (!HB) return;
  var D = HB.data, F = HB.fmt;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- utilitários ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function find(arr, fn) { for (var i = 0; i < arr.length; i++) if (fn(arr[i], i)) return arr[i]; return null; }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function lista(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
  /* imagem que some sem deixar ícone quebrado: o degradê de .media fica no lugar */
  function hideBroken(root) {
    root.addEventListener('error', function (e) { var t = e.target; if (t && (t.tagName === 'IMG')) t.style.visibility = 'hidden'; }, true);
  }
  function thumb(id) { return HB.asset((D.assets && D.assets.thumb || 'thumb-{id}.jpg').replace('{id}', id)); }
  function nomeAmbiente(id) { var a = find(D.ambientes || [], function (x) { return x.id === id; }); return a ? a.nome : id; }
  function pacote(id) { return find(D.pacotes || [], function (p) { return p.id === id; }) || { nome: id, agentes: [] }; }
  var POSTER = (D.assets && D.assets.tourPoster) || 'tour-poster.jpg';
  var TOUR = (D.assets && D.assets.tour) || 'tour.mp4';
  var AV_VID = 'apresentadora-vertical.mp4';
  var AV_POSTER = 'apresentadora-poster.jpg';

  /* ícones SVG simples, 24x24. [desenho, preenchido?] */
  var IC = {
    check: ['<path d="M5 12.5l4.5 4.5L19 7.5"/>'],
    play: ['<path d="M8 5.5v13l11-6.5z"/>', 1],
    back: ['<path d="M15 5l-7 7 7 7"/>'],
    cam: ['<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3z"/>'],
    fone: ['<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>', 1],
    dots: ['<circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/>', 1],
    smile: ['<circle cx="12" cy="12" r="9"/><path d="M8 14.2c1 1.5 2.4 2.3 4 2.3s3-.8 4-2.3"/><path d="M9 9.6v.6M15 9.6v.6"/>'],
    clip: ['<path d="M20.5 11.5l-8.4 8.4a5.4 5.4 0 01-7.7-7.7l8.5-8.4a3.6 3.6 0 015.1 5.1l-8.4 8.4a1.8 1.8 0 01-2.6-2.6l7.8-7.7"/>'],
    foto: ['<path d="M4 8.5A2.5 2.5 0 016.5 6h1.6l1.2-1.8h5.4L15.9 6h1.6A2.5 2.5 0 0120 8.5v8a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 16.5z"/><circle cx="12" cy="12.4" r="3.2"/>'],
    mic: ['<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>'],
    send: ['<path d="M3.5 20.3v-6.5L14 12 3.5 10.2v-6.5L21.5 12z"/>', 1],
    reply: ['<path d="M10 8.5V4.5L3 11.5l7 7v-4.2c5 0 8.3 1.5 10.8 5-1-5-4-9.8-10.8-10.8z"/>', 1],
    seal: ['<path d="M12 2l2.3 1.9 3-.2.9 2.9 2.6 1.5-1 2.9 1 2.9-2.6 1.5-.9 2.9-3-.2L12 20l-2.3-1.9-3 .2-.9-2.9-2.6-1.5 1-2.9-1-2.9 2.6-1.5.9-2.9 3 .2z"/><path class="sa-seal-ck" d="M8.4 11.2l2.5 2.5 4.7-5.1"/>', 1],
    gear: ['<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'],
    redo: ['<path d="M19.5 12a7.5 7.5 0 11-2.3-5.4"/><path d="M19.5 4.5v4.5H15"/>'],
    power: ['<path d="M12 3.5v8"/><path d="M7 6.7a7.5 7.5 0 1010 0"/>'],
    globe: ['<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z"/>'],
    agenda: ['<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'],
    zap: ['<path d="M4.5 19.5l1.2-4.1a7.8 7.8 0 113 2.9z"/>'],
    arrow: ['<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'],
    link: ['<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'],
    video: ['<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z"/>'],
    vol: ['<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.5 9.5 0 0 1 0 13"/>'],
    truck: ['<path d="M3 12.5l17-8-5 16-3.5-6.5z"/>']
  };
  function ic(n, cls) {
    var d = IC[n] || IC.check;
    return '<svg class="sa-ic' + (d[1] ? ' sa-ic-f' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + d[0] + '</svg>';
  }
  var TICKS = '<svg class="sa-ticks" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6.5-7.5M7.5 9l.5.5L15 1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* =====================================================================
     TELA `pedido` — o pedido chega pelo WhatsApp
     ===================================================================== */
  (function () {
    var conv = D.conversa || [];
    var im = D.imovel || {}, co = D.corretor || {};
    function idx(fn, from) { for (var i = from || 0; i < conv.length; i++) if (fn(conv[i], i)) return i; return -1; }
    var iCli = idx(function (m) { return m.de === 'cliente'; });
    var iPlano = idx(function (m) { return m.de === 'habitese'; });
    var iFotos = idx(function (m) { return !!m.fotos; });
    var iConf = idx(function (m) { return m.de === 'habitese'; }, iFotos + 1);
    var iDados = idx(function (m) { return m.de === 'cliente'; }, iConf + 1);
    var iPerg = idx(function (m) { return !!m.botoes; });
    var iAut = idx(function (m) { return m.de === 'cliente'; }, iPerg + 1);
    var iAberto = idx(function (m) { return m.de === 'habitese'; }, iAut + 1);
    var iSis = idx(function (m) { return m.de === 'sistema'; });
    var iVideo = idx(function (m) { return !!m.video; });
    var iLink = idx(function (m) { return !!m.link; });
    var iPosts = idx(function (m) { return !!m.botoes; }, iSis + 1);

    var ped = find(D.pedidos || [], function (p) { return p.cliente === co.marca && p.etapa !== 'entregue'; }) || (D.pedidos || [])[0] || { id: 0, pacote: 'profissional', min: 30 };
    var pac = pacote(ped.pacote);
    var fotos = iFotos >= 0 ? conv[iFotos].fotos : [];
    var nCli = conv.filter(function (m, i) { return m.de === 'cliente' && i <= iAberto; }).length;

    /* horário de cada mensagem: conversa de exemplo começando às 10:02; a produção leva os minutos do pedido */
    var horas = (function () {
      var t = 10 * 60 + 2, saltos = [0, 0, 1, 0, 2, 0, 1, 0], out = [];
      conv.forEach(function (m, i) {
        if (i === iSis) t += ped.min || 30; else if (i > iSis && iSis >= 0) t += (i === iPosts ? 1 : 0); else t += saltos[i] || 0;
        out.push(pad(Math.floor(t / 60)) + ':' + pad(t % 60));
      });
      return out;
    })();

    var campos = [
      { k: 'pacote', rot: 'Pacote', val: pac.nome, src: 'cadastro', at: iPlano, w: 2 },
      { k: 'creci', rot: 'CRECI', val: co.creci, src: 'cadastro', at: iPlano, w: 2 },
      { k: 'bairro', rot: 'Bairro', val: im.bairro, at: iCli },
      { k: 'tipo', rot: 'Tipo', val: im.tipo, at: iDados },
      { k: 'area', rot: 'Área', val: im.area + ' m²', at: iDados },
      { k: 'vagas', rot: 'Vagas', val: String(im.vagas), at: iDados },
      { k: 'quartos', rot: 'Quartos', val: im.quartos + (im.suites ? ', sendo ' + plural(im.suites, 'suíte', 'suítes') : ''), at: iDados, w: 2 },
      { k: 'preco', rot: 'Preço', val: F.brl(im.preco), at: iDados, w: 2 },
      { k: 'dif', rot: 'Diferenciais', chips: (im.diferenciais || []).slice(0, 3), at: iDados, w: 4 },
      { k: 'fotos', rot: 'Fotos conferidas', fotos: fotos, at: iConf, pre: iFotos, w: 4 },
      { k: 'aut', rot: 'Autorização do proprietário', val: 'Registrada', nota: 'por imóvel, hoje às ' + (horas[iAut] || ''), at: iAut, pre: iPerg, w: 4 }
    ];
    var checks = [
      { k: 'fotos', t: plural(fotos.length, 'foto', 'fotos') + ', boa luz', d: 'Conferidas uma a uma na chegada', at: iConf, pre: iFotos },
      { k: 'creci', t: 'CRECI válido no formato', d: 'Estado, número e tipo: ' + co.creci, at: iPlano },
      { k: 'campos', t: 'Anúncio com o mínimo exigido', d: 'Preço, área e bairro informados', at: iDados },
      { k: 'aut', t: 'Autorização registrada', d: 'Sem ela o pedido não entra na fila', at: iAut, pre: iPerg }
    ];
    var entregas = [
      { k: 'video', t: 'Vídeo em 3 formatos', at: iVideo, ic: 'video' },
      { k: 'pagina', t: 'Página do imóvel no ar', at: iLink, ic: 'globe' },
      { k: 'posts', t: '3 posts agendados', at: iPosts, ic: 'agenda' }
    ];

    var root, chat, run = 0, playing = false, timers = [];

    /* ----- conversa ----- */
    function meta(i, out) { return '<span class="sa-meta">' + horas[i] + (out ? TICKS : '') + '</span>'; }
    function bolha(m, i) {
      if (m.de === 'sistema') {
        return '<div class="sa-m sa-sys" data-i="' + i + '"><span class="sa-sys-chip">' + ic('gear', 'sa-sys-gear') + ic('check', 'sa-sys-ok') +
          '<span>' + esc(m.txt) + '</span><em class="num">' + (ped.min || 30) + ' min</em></span></div>';
      }
      var out = m.de === 'cliente', h = '';
      if (m.fotos) {
        h += '<div class="sa-album">' + m.fotos.map(function (id, n) {
          return '<span class="media"><img src="' + thumb(id) + '" alt="Foto: ' + esc(nomeAmbiente(id)) + '" style="--n:' + n + '"></span>';
        }).join('') + '</div>';
      }
      if (m.video) {
        h += '<button type="button" class="media sa-vid" data-vmode="tour" aria-label="Tocar o vídeo do imóvel">' +
          HB.ui.video(TOUR, { poster: POSTER, autoplay: false, attrs: 'preload="metadata" tabindex="-1"' }) +
          '<span class="sa-vid-play">' + ic('play') + '</span><span class="sa-vid-dur">' + ic('cam') + '<em data-sa-vdur>0:14</em></span>' +
          '<span class="sa-vid-tag" data-sa-vtag>' + esc(co.creci || '') + '</span></button>' +
          '<div class="sa-vid-sw" role="group" aria-label="Alternar vídeo entregue no WhatsApp">' +
          '<button type="button" data-sa-vmode="tour" aria-pressed="true">' + ic('play') + 'Tour 9:16</button>' +
          '<button type="button" data-sa-vmode="apresentadora" aria-pressed="false">' + ic('vol') + 'Ouvir apresentadora</button></div>';
      }
      if (m.link) {
        h += '<a class="sa-prev" href="#corretor" data-go="corretor"><span class="media"><img src="' + thumb('sala') + '" alt=""></span>' +
          '<span class="sa-prev-t"><b>' + esc(im.titulo) + '</b><small>' + esc(F.brl(im.preco) + ' · ' + im.area + ' m² · ' + im.bairro) + '</small><i>' + esc(co.dominio) + '</i></span></a>' +
          '<a class="sa-url" href="#corretor" data-go="corretor">' + esc(m.link) + '</a>';
      }
      if (m.txt) h += '<span class="sa-t">' + esc(m.txt) + '</span>';
      h = '<div class="sa-b' + (m.fotos ? ' sa-b-media' : (m.video || m.link) ? ' sa-b-rich' : '') + '">' + h + meta(i, out) + '</div>';
      if (m.botoes) {
        var fim = i === iPosts;
        h += '<div class="sa-qr">' + m.botoes.map(function (b, n) {
          var attrs = fim ? (n === 0 ? ' data-go="redes"' : ' data-sa-ok') : (conv[iAut] && conv[iAut].txt === b ? ' data-sa-pick' : ' disabled');
          return '<button type="button"' + attrs + '>' + ic('reply') + esc(b) + '</button>';
        }).join('') + '</div>';
      }
      return '<div class="sa-m ' + (out ? 'sa-out' : 'sa-in') + '" data-i="' + i + '">' + h + '</div>';
    }
    function telaWhats() {
      return '<div class="sa-wa">' +
        '<div class="sa-wa-status"><span class="num">' + (horas[horas.length - 1] || '10:41') + '</span><span class="sa-wa-sig"><i></i><i></i><i></i><i></i><b></b></span></div>' +
        '<div class="sa-wa-top">' + ic('back') +
        '<span class="sa-wa-av"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8.2 8 3l6 5.2V14H9.6v-3.6H6.4V14H2z" fill="currentColor"/></svg><i class="sa-wa-dot" aria-hidden="true"></i></span>' +
        '<span class="sa-wa-who"><b>' + esc(D.marca.nome) + ic('seal', 'sa-wa-seal') + '</b><small data-sa-sub>conta comercial</small></span>' +
        ic('cam') + ic('fone') + ic('dots') + '</div>' +
        '<div class="sa-wa-chat" tabindex="0" role="log" aria-label="Conversa de exemplo entre a corretora e a Habitese">' +
        '<div class="sa-day"><span>Hoje</span></div>' +
        conv.map(bolha).join('') +
        '<div class="sa-m sa-in sa-typing" hidden><div class="sa-b"><i></i><i></i><i></i></div></div>' +
        '</div>' +
        '<div class="sa-wa-bar"><div class="sa-wa-input">' + ic('smile') + '<span class="sa-wa-txt" data-sa-txt>Mensagem</span>' + ic('clip') + ic('foto') + '</div>' +
        '<span class="sa-wa-mic" data-sa-mic>' + ic('mic') + ic('send') + '</span></div>' +
        '</div>';
    }

    /* ----- ficha ----- */
    function campoHTML(c) {
      var v;
      if (c.chips) v = '<span class="sa-f-chips">' + c.chips.map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('') + '</span>';
      else if (c.fotos) v = '<span class="sa-f-pics">' + c.fotos.map(function (id, n) {
        return '<span class="media" title="' + esc(nomeAmbiente(id)) + '" style="--n:' + n + '"><img src="' + thumb(id) + '" alt="' + esc(nomeAmbiente(id)) + '">' + ic('check') + '</span>';
      }).join('') + '</span>';
      else v = '<span class="sa-f-val">' + esc(c.val) + '</span>' + (c.nota ? '<small>' + esc(c.nota) + '</small>' : '');
      var origem = c.src || (horas[c.at] ? 'msg ' + horas[c.at] : '');
      return '<div class="sa-f sa-w' + (c.w || 1) + ' sa-f-' + c.k + '" data-k="' + c.k + '" data-at="' + (c.k === 'fotos' ? c.pre : c.at) + '" data-state="ok">' +
        '<span class="sa-f-l">' + esc(c.rot) + '<em>' + esc(origem) + '</em></span>' +
        '<span class="sa-f-v">' + v + '</span>' +
        '<span class="sa-f-ask">Perguntando à corretora</span>' +
        '<span class="sa-f-ck">' + ic('check') + '</span></div>';
    }
    function fichaHTML() {
      return '<div class="sa-ficha">' +
        '<div class="sa-meter">' +
        '<div class="sa-meter-h"><h2>O que o sistema entendeu</h2><span class="pill accent" data-sa-st><i class="dot"></i>Ficha completa</span></div>' +
        '<div class="sa-meter-row"><b class="num" data-sa-pct>100%</b>' +
        '<div class="sa-meter-mid"><div class="sa-meter-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + campos.length + '" aria-valuenow="' + campos.length + '" aria-label="Campos da ficha preenchidos">' +
        campos.map(function () { return '<i></i>'; }).join('') + '</div>' +
        '<small><span data-sa-n>' + campos.length + '</span> de ' + campos.length + ' campos, tirados de ' + plural(nCli, 'mensagem', 'mensagens') + ' da corretora</small></div>' +
        '<div class="sa-meter-zero"><b class="num">0</b><small>formulários preenchidos</small></div></div>' +
        '</div>' +
        '<div class="sa-sheet">' +
        '<div class="sa-sheet-h"><span class="sa-sheet-av">' + esc((co.nome || 'A').split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('')) + '</span>' +
        '<span><b>' + esc(co.marca) + '</b><small>' + esc(co.whatsapp) + ' · reconhecida pelo número</small></span>' +
        '<span class="sa-sheet-id num" data-sa-id>Pedido #' + ped.id + '</span></div>' +
        '<div class="sa-fields">' + campos.map(campoHTML).join('') + '</div>' +
        '<div class="sa-checks"><h3>Checagens automáticas</h3><ul>' + checks.map(function (c) {
          return '<li data-k="' + c.k + '" data-state="ok" title="' + esc(c.d) + '"><span class="sa-ck-i">' + ic('check') + '</span><b>' + esc(c.t) + '</b></li>';
        }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="sa-order" data-on="1">' +
        '<div class="sa-order-wait"><span class="sa-order-ring"></span><span><b>O pedido abre sozinho</b><small>Quando a ficha fecha, ele entra na fila de produção.</small></span></div>' +
        '<div class="sa-order-on">' +
        '<div class="sa-order-t"><div class="sa-order-h"><h3>Pedido #' + ped.id + ' aberto</h3><span class="pill accent">' + esc(pac.nome) + '</span></div>' +
        '<p>Entrega no WhatsApp ' + esc(D.marca.prazo) + '. ' + plural((pac.agentes || []).length, 'agente trabalha', 'agentes trabalham') + ' neste pacote.</p></div>' +
        '<ul class="sa-deliv">' + entregas.map(function (e) { return '<li data-k="' + e.k + '" data-state="ok">' + ic(e.ic) + '<span>' + esc(e.t) + '</span>' + ic('check', 'sa-deliv-ok') + '</li>'; }).join('') + '</ul>' +
        '<button class="btn" data-go="producao">Acompanhar a produção' + ic('arrow') + '</button>' +
        '</div></div>' +
        '</div>';
    }

    /* ----- estados ----- */
    function later(fn, ms) { var id = run; timers.push(setTimeout(function () { if (id === run) fn(); }, RM ? 0 : ms)); }
    function wait(ms) { var id = run; return new Promise(function (ok) { timers.push(setTimeout(function () { if (id === run && playing) ok(); }, RM ? Math.min(ms, 260) : ms)); }); }
    function setCampo(k, st) { var e = $('.sa-f[data-k="' + k + '"]', root); if (e) e.setAttribute('data-state', st); }
    function setCheck(k, st) { var e = $('.sa-checks li[data-k="' + k + '"]', root); if (e) e.setAttribute('data-state', st); }
    function meter() {
      var n = $$('.sa-f[data-state="ok"]', root).length, tot = campos.length;
      $$('.sa-meter-bar i', root).forEach(function (s, i) { s.classList.toggle('on', i < n); });
      $('[data-sa-pct]', root).textContent = Math.round(n / tot * 100) + '%';
      $('[data-sa-n]', root).textContent = n;
      $('.sa-meter-bar', root).setAttribute('aria-valuenow', n);
      var st = $('[data-sa-st]', root), cheio = n === tot;
      st.className = 'pill ' + (cheio ? 'accent' : 'sky live');
      st.innerHTML = '<i class="dot"></i>' + (cheio ? 'Ficha completa' : n ? 'Lendo a conversa' : 'Esperando a conversa');
    }
    function setOrder(on) {
      $('.sa-order', root).setAttribute('data-on', on ? '1' : '0');
      $('[data-sa-id]', root).classList.toggle('on', !!on);
    }
    function setSub(t) { $('[data-sa-sub]', root).textContent = t || 'conta comercial'; }
    function typing(on) { $('.sa-typing', root).hidden = !on; setSub(on ? 'digitando…' : ''); if (on) bottom(); }
    function composer(t) {
      var e = $('[data-sa-txt]', root);
      e.textContent = t || 'Mensagem'; e.classList.toggle('on', !!t);
      $('[data-sa-mic]', root).classList.toggle('on', !!t);
    }
    function bottom(instant) {
      if (!chat) return;
      if (instant || RM || !chat.scrollTo) chat.scrollTop = chat.scrollHeight;
      else chat.scrollTo({ top: chat.scrollHeight, behavior: 'smooth' });
    }
    function msgEl(i) { return $('.sa-m[data-i="' + i + '"]', root); }

    function rest() {
      timers.forEach(clearTimeout); timers = [];
      playing = false; root.classList.remove('sa-playing');
      $$('.sa-m[data-i]', root).forEach(function (m) { m.hidden = false; m.classList.remove('sa-enter', 'sa-work', 'sa-unread'); });
      $$('.sa-qr button', root).forEach(function (b) { b.classList.remove('sa-press'); });
      $$('[data-sa-pick]', root).forEach(function (b) { b.classList.add('sa-picked'); });
      typing(false); composer('');
      campos.forEach(function (c) { setCampo(c.k, 'ok'); });
      checks.forEach(function (c) { setCheck(c.k, 'ok'); });
      $$('.sa-deliv li', root).forEach(function (l) { l.setAttribute('data-state', 'ok'); });
      setOrder(true); meter(); bottom(true);
    }
    function clear() {
      timers.forEach(clearTimeout); timers = [];
      $$('.sa-m[data-i]', root).forEach(function (m) { m.hidden = true; m.classList.remove('sa-enter', 'sa-work', 'sa-hl'); });
      $$('[data-sa-pick]', root).forEach(function (b) { b.classList.remove('sa-picked', 'sa-press'); });
      var v = $('.sa-vid video', root); if (v) { try { v.pause(); } catch (e) { } } $$('.sa-vid', root).forEach(function (b) { b.classList.remove('on'); });
      typing(false); composer('');
      campos.forEach(function (c) { setCampo(c.k, 'wait'); });
      checks.forEach(function (c) { setCheck(c.k, 'wait'); });
      $$('.sa-deliv li', root).forEach(function (l) { l.setAttribute('data-state', 'wait'); });
      setOrder(false); meter(); chat.scrollTop = 0;
    }
    function reveal(i) {
      var m = msgEl(i); if (!m) return;
      m.hidden = false; m.classList.add('sa-enter');
      if (m.classList.contains('sa-out')) { m.classList.add('sa-unread'); later(function () { m.classList.remove('sa-unread'); }, 700); }
      bottom();
    }
    /* o que cada mensagem preenche na ficha */
    function sync(i) {
      campos.forEach(function (c) { if (c.pre === i) setCampo(c.k, c.k === 'aut' ? 'ask' : 'scan'); });
      checks.forEach(function (c) { if (c.pre === i) setCheck(c.k, 'run'); });
      var n = 0;
      campos.forEach(function (c) { if (c.at === i) later(function () { setCampo(c.k, 'ok'); meter(); }, 140 + 170 * n++); });
      checks.forEach(function (c) { if (c.at === i) later(function () { setCheck(c.k, 'ok'); }, 300 + 170 * n); });
      entregas.forEach(function (e) { if (e.at === i) later(function () { var l = $('.sa-deliv li[data-k="' + e.k + '"]', root); if (l) l.setAttribute('data-state', 'ok'); }, 250); });
      if (i === iAberto) later(function () {
        setOrder(true); HB.toast('Pedido #' + ped.id + ' aberto sem formulário');
        /* no computador o celular fica fixo: desce a página só o que falta para o cartão do pedido aparecer */
        var o = $('.sa-order', root), sobra = o.getBoundingClientRect().bottom + 16 - window.innerHeight;
        if (window.innerWidth > 1180 && sobra > 0 && sobra < 260) window.scrollBy({ top: sobra, behavior: RM ? 'auto' : 'smooth' });
      }, 350);
      meter();
    }
    function digita(txt) {
      if (RM) { composer(txt); return wait(200); }
      var total = Math.min(1500, 420 + txt.length * 16), passos = Math.max(1, Math.min(txt.length, 28)), p = Promise.resolve();
      for (var s = 1; s <= passos; s++) (function (s) {
        p = p.then(function () { composer(txt.slice(0, Math.ceil(txt.length * s / passos))); return wait(total / passos); });
      })(s);
      return p.then(function () { return wait(220); });
    }
    function passo(m, i) {
      if (m.de === 'cliente') {
        var antes;
        if (i === iAut && iPerg >= 0) {
          var b = $('.sa-m[data-i="' + iPerg + '"] [data-sa-pick]', root);
          antes = wait(700).then(function () { if (b) b.classList.add('sa-press'); return wait(420); }).then(function () { if (b) { b.classList.remove('sa-press'); b.classList.add('sa-picked'); } });
        } else antes = wait(350).then(function () { return digita(m.fotos ? plural(m.fotos.length, 'foto selecionada', 'fotos selecionadas') : m.txt); });
        return antes.then(function () { composer(''); reveal(i); sync(i); return wait(m.fotos ? 1100 : 650); });
      }
      if (m.de === 'sistema') {
        return wait(500).then(function () { reveal(i); msgEl(i).classList.add('sa-work'); setSub('produzindo o seu vídeo'); sync(i); return wait(1900); })
          .then(function () { msgEl(i).classList.remove('sa-work'); setSub(''); return wait(350); });
      }
      return wait(320).then(function () { typing(true); return wait(m.video ? 1300 : 800 + Math.min(700, (m.txt || '').length * 6)); })
        .then(function () { typing(false); reveal(i); sync(i); return wait(m.video || m.link ? 1100 : 750); });
    }
    function demo() {
      if (!root) return;
      run++; clear(); playing = true; root.classList.add('sa-playing');
      /* em tela estreita, traz o celular para a vista */
      if (window.innerWidth < 900) { var ph = $('.sa-stage', root); if (ph && ph.scrollIntoView) ph.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }
      var p = wait(450);
      conv.forEach(function (m, i) { p = p.then(function () { return passo(m, i); }); });
      p.then(function () { return wait(900); }).then(function () {
        playing = false; root.classList.remove('sa-playing'); setSub('');
        $$('.sa-enter', root).forEach(function (m) { m.classList.remove('sa-enter'); });
      });
    }

    HB.register('pedido', {
      mount: function (el) {
        root = el; el.classList.add('sa-pedido'); hideBroken(el);
        el.innerHTML =
          '<header class="view-head sa-head">' +
          '<div class="sa-head-l"><h1>O pedido chega pelo WhatsApp</h1>' +
          '<p class="lead">A corretora conversa e manda as fotos. A recepção entende, confere e abre o pedido.</p></div>' +
          '<div class="sa-head-r"><button class="btn" data-demo>' + ic('play') + 'Reproduzir conversa</button>' +
          '<button class="btn ghost sa-skip" type="button" data-sa-skip>Ver completa</button></div>' +
          '</header>' +
          '<div class="sa-split">' +
          '<div class="sa-stage">' + HB.ui.phone(telaWhats()) +
          '<p class="sa-stage-cap">' + ic('zap') + 'Celular da corretora ' + esc(co.nome) + '</p></div>' +
          fichaHTML() +
          '</div>' +
          '<p class="mono sa-foot">' + esc(co.nome) + ', o CRECI e o pedido #' + ped.id + ' são fictícios. A conversa é um exemplo do fluxo.</p>';
        chat = $('.sa-wa-chat', el);

        el.addEventListener('click', function (e) {
          if (e.target.closest('[data-sa-skip]')) { run++; rest(); return; }
          if (e.target.closest('[data-sa-ok]')) { HB.toast('Posts confirmados para amanhã às 11h30'); return; }
          var vm = e.target.closest('[data-sa-vmode]');
          if (vm) {
            var mode = vm.getAttribute('data-sa-vmode');
            var b = vm.closest('.sa-b'), vb2 = b && $('.sa-vid', b), v2 = vb2 && $('video', vb2);
            if (!vb2 || !v2) return;
            $$('[data-sa-vmode]', b).forEach(function (x) { x.setAttribute('aria-pressed', String(x === vm)); });
            vb2.setAttribute('data-vmode', mode);
            var isAv = mode === 'apresentadora';
            v2.src = HB.asset(isAv ? AV_VID : TOUR);
            v2.poster = HB.asset(isAv ? AV_POSTER : POSTER);
            v2.load();
            v2.muted = !isAv;
            if (isAv) v2.volume = 1;
            var vt = $('[data-sa-vtag]', vb2), vd = $('[data-sa-vdur]', vb2);
            if (vt) vt.textContent = isAv ? 'Áudio PT-BR · Avatar' : (co.creci || '');
            if (vd) vd.textContent = isAv ? 'PT-BR' : '0:14';
            var pr2 = v2.play(); vb2.classList.add('on');
            if (pr2 && pr2.catch) pr2.catch(function () { vb2.classList.remove('on'); });
            HB.toast(isAv ? 'Ouvindo apresentadora PT-BR no WhatsApp' : 'Tour real 9:16 no WhatsApp');
            return;
          }
          var vb = e.target.closest('.sa-vid');
          if (vb) {
            var v = $('video', vb); if (!v) return;
            if (v.paused) {
              if (vb.getAttribute('data-vmode') === 'apresentadora') { v.muted = false; v.volume = 1; }
              var pr = v.play(); vb.classList.add('on'); if (pr && pr.catch) pr.catch(function () { vb.classList.remove('on'); });
            } else { v.pause(); vb.classList.remove('on'); }
            return;
          }
          /* clique em um campo mostra de qual mensagem ele saiu */
          var f = e.target.closest('.sa-f');
          if (f && !playing) aponta(f, true);
        });
        el.addEventListener('mouseover', function (e) { var f = e.target.closest('.sa-f'); if (f && !playing) aponta(f); });
        el.addEventListener('mouseout', function (e) { if (e.target.closest('.sa-f')) $$('.sa-hl', root).forEach(function (m) { m.classList.remove('sa-hl'); }); });
        function aponta(f, rola) {
          var m = msgEl(f.getAttribute('data-at')); if (!m || m.classList.contains('sa-hl')) return;
          $$('.sa-hl', root).forEach(function (x) { x.classList.remove('sa-hl'); });
          m.classList.add('sa-hl');
          var top = m.offsetTop - chat.clientHeight / 2 + m.offsetHeight / 2;
          if (rola || window.innerWidth >= 900) { if (chat.scrollTo && !RM) chat.scrollTo({ top: top, behavior: 'smooth' }); else chat.scrollTop = top; }
          if (rola) later(function () { m.classList.remove('sa-hl'); }, 1800);
        }
        HB.on('route', function (id) {
          if (id !== 'pedido') {
            var pv = $('.sa-vid video', root); if (pv) { try { pv.pause(); } catch (e) { } }
            $$('.sa-vid', root).forEach(function (b) { b.classList.remove('on'); });
            if (playing) { run++; rest(); }
          }
        });
        rest();
      },
      show: function () { if (!playing) bottom(true); },
      demo: demo
    });
  })();

  /* =====================================================================
     TELA `hoje` — o nosso dia
     ===================================================================== */
  (function () {
    var ETAPAS = [
      { id: 'recebido', nome: 'Recebido', quem: 'na fila' },
      { id: 'produzindo', nome: 'Produzindo', quem: 'máquina' },
      { id: 'aprovar', nome: 'Aprovar', quem: 'você', human: true },
      { id: 'entregue', nome: 'Entregue', quem: 'hoje' }
    ];
    var EST = 'Estimativa: o custo de GPU ainda não foi medido por nós.';
    /* entregas por dia da semana (dom..sáb) para o gráfico: dados de exemplo */
    var SEMANA = [1, 5, 4, 4, 5, 6, 2];
    var DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    var DIAS_L = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    var agora = new Date();
    /* fora do horário comercial o painel mostra um começo de tarde, para a linha do tempo fazer sentido */
    if (agora.getHours() < 9 || agora.getHours() > 19) agora.setHours(14, 32, 0, 0);
    function hora(minAtras) { var d = new Date(agora.getTime() - minAtras * 60000); return pad(d.getHours()) + 'h' + pad(d.getMinutes()); }

    var root, board, peds = [], log = [], seq = 0, tick = null, pulsar = false, ocupado = false;
    var fotosCard = ['sala', 'varanda', 'quarto', 'fachada', 'cozinha', 'banheiro'];

    function agenteId(nome) { var a = find(D.agentes || [], function (x) { return x.nome === nome; }); return a ? a.id : null; }
    function agenteNome(id) { var a = find(D.agentes || [], function (x) { return x.id === id; }); return a ? a.nome : id; }
    /* etapas do pacote até a aprovação humana */
    function trilha(p) { var ag = pacote(p.pacote).agentes || [], c = ag.indexOf('conferencia'); return c < 0 ? ag : ag.slice(0, c); }
    function reset() {
      seq = 0; pulsar = false; ocupado = false;
      peds = (D.pedidos || []).map(function (p, i) {
        var o = {}; for (var k in p) o[k] = p[k];
        o.thumb = fotosCard[i % fotosCard.length]; o.ord = i;
        var tr = trilha(o), at = Math.max(0, tr.indexOf(agenteId(o.agente)));
        o.idx = at; o.frac = o.etapa === 'produzindo' ? 0.42 + (i % 2) * 0.2 : 0;
        return o;
      });
      var conf = D.conferencia || [], refeito = find(conf, function (c) { return c[2] === 'refeito'; });
      var entregueSite = find(peds, function (p) { return p.etapa === 'entregue' && (pacote(p.pacote).agentes || []).indexOf('site') >= 0; });
      log = [
        { m: 6, ic: 'redo', t: 'Refez o clipe da ' + (refeito ? nomeAmbiente(refeito[0]).toLowerCase() : 'cozinha'), d: 'Ficou ' + (refeito ? String(refeito[1]).replace('.', ',') : '0,81') + ' de semelhança com a foto. Gerou de novo antes de chegar para nós.', tag: 'Conferência' },
        { m: 38, ic: 'power', t: 'Desligou a GPU', d: 'Fila vazia. A cobrança por segundo parou.', tag: 'GPU' },
        { m: 52, ic: 'globe', t: 'Publicou a página do imóvel', d: (entregueSite ? entregueSite.imovel : 'Imóvel') + ', no site de ' + (entregueSite ? entregueSite.cliente : 'cliente') + '.', tag: 'Site' },
        { m: 104, ic: 'agenda', t: 'Agendou 3 posts', d: 'Instagram, TikTok e YouTube, com o rótulo de IA ligado.', tag: 'Redes' }
      ];
    }
    function por(etapa) { return peds.filter(function (p) { return p.etapa === etapa; }).sort(function (a, b) { return etapa === 'entregue' ? (b.seq || 0) - (a.seq || 0) || a.ord - b.ord : a.ord - b.ord; }); }
    function pct(p) { var tr = trilha(p); return Math.max(4, Math.min(98, Math.round((p.idx + p.frac) / Math.max(1, tr.length) * 100))); }

    /* ----- indicadores ----- */
    function kpis() {
      var fila = por('recebido'), prod = por('produzindo'), apr = por('aprovar'), ent = por('entregue');
      var gpu = peds.reduce(function (s, p) { return s + (p.gpu || 0); }, 0);
      var iniciados = peds.filter(function (p) { return p.gpu > 0; }).length;
      var medio = ent.length ? Math.round(ent.reduce(function (s, p) { return s + p.min; }, 0) / ent.length) : 0;
      var k = [
        { k: 'fila', rot: 'Na fila', v: fila.length, sub: fila.length ? 'próximo: #' + fila[0].id : 'ninguém esperando' },
        { k: 'prod', rot: 'Produzindo', v: prod.length, sub: prod.length ? 'agora: ' + lista(prod.map(function (p) { return p.agente; })) : 'GPU desligada', live: prod.length > 0 },
        { k: 'apr', rot: 'Aguardando aprovação', v: apr.length, sub: apr.length ? 'só depende de você' : 'nada esperando você', human: apr.length > 0 },
        { k: 'ent', rot: 'Entregues hoje', v: ent.length, sub: medio ? 'em ' + medio + ' min, em média' : '' },
        { k: 'gpu', rot: 'GPU gasta hoje', v: '<span class="est" title="' + EST + '">' + F.brl(gpu, 2) + '</span>', sub: 'estimativa · ' + F.brl(iniciados ? gpu / iniciados : 0, 2) + ' por pedido' }
      ];
      var box = $('.sa-kpis', root), antes = {};
      $$('.kpi', box).forEach(function (e) { antes[e.getAttribute('data-k')] = $('b', e).textContent; });
      box.innerHTML = k.map(function (x) {
        var tag = x.human ? 'button type="button" data-sa-foco' : 'div';
        return '<' + tag + ' class="kpi sa-kpi' + (x.human ? ' sa-kpi-human' : '') + '" data-k="' + x.k + '">' +
          '<small>' + (x.live ? '<i class="sa-live"></i>' : '') + x.rot + '</small><b class="num">' + x.v + '</b><span class="sa-kpi-sub">' + esc(x.sub) + '</span></' + tag.split(' ')[0] + '>';
      }).join('');
      $$('.kpi', box).forEach(function (e) { var a = antes[e.getAttribute('data-k')]; if (a != null && a !== $('b', e).textContent) e.classList.add('sa-bump'); });
      var st = $('[data-sa-gpu]', root);
      st.className = 'pill ' + (prod.length ? 'accent live' : '');
      st.innerHTML = '<i class="dot"></i>' + (prod.length ? 'GPU ligada · ' + plural(prod.length, 'pedido rodando', 'pedidos rodando') : 'GPU desligada · sem pedido');
    }

    /* ----- quadro ----- */
    function topo(p, quando) {
      return '<div class="sa-card-top"><span class="media sa-thumb"><img src="' + thumb(p.thumb) + '" alt=""></span>' +
        '<div class="sa-card-id"><span class="sa-card-meta"><b class="num">#' + p.id + '</b><span>' + quando + '</span></span>' +
        '<strong>' + esc(p.cliente) + '</strong><span class="sa-card-im">' + esc(p.imovel) + '</span></div></div>';
    }
    function pe(p) {
      return '<div class="sa-card-foot"><span class="pill">' + esc(pacote(p.pacote).nome) + '</span>' +
        '<span class="sa-gpu num">' + (p.etapa === 'recebido' ? 'GPU ainda parada' : 'GPU ' + F.brl(p.gpu || 0, 2)) + '</span></div>';
    }
    function cartao(p) {
      var novo = p.novo ? ' sa-new' : '';
      if (p.etapa === 'produzindo') {
        var tr = trilha(p);
        return '<a class="sa-card sa-card-run' + novo + '" href="#producao" data-go="producao" data-id="' + p.id + '" aria-label="Pedido ' + p.id + ' em produção. Abrir a produção ao vivo.">' +
          topo(p, 'há ' + p.min + ' min') +
          '<div class="sa-prog"><div class="sa-prog-l"><span><i class="sa-live"></i><b data-sa-ag>' + esc(p.agente) + '</b></span>' +
          '<span class="num"><span data-sa-et>' + (p.idx + 1) + '</span> de ' + tr.length + ' · <span data-sa-pc>' + pct(p) + '</span>%</span></div>' +
          '<div class="sa-prog-bar"><i data-sa-bar style="width:' + pct(p) + '%"></i></div></div>' + pe(p) + '</a>';
      }
      if (p.etapa === 'aprovar') {
        var conf = D.conferencia || [], ref = conf.filter(function (c) { return c[2] === 'refeito'; });
        return '<article class="sa-card sa-card-ok' + novo + '" data-id="' + p.id + '">' + topo(p, 'pronto em ' + p.min + ' min') +
          '<div class="sa-review"><a class="media sa-poster" href="#producao" data-go="producao" aria-label="Ver o vídeo na produção">' +
          '<img src="' + HB.asset(POSTER) + '" alt="Quadro do vídeo do imóvel"><span class="sa-poster-play">' + ic('play') + '</span><span class="sa-poster-dur num">0:14</span></a>' +
          '<ul class="sa-conf"><li>' + ic('check') + plural(conf.length, 'clipe conferido', 'clipes conferidos') + '</li>' +
          (ref.length ? '<li>' + ic('redo') + ref.length + ' refeito: ' + esc(ref.map(function (c) { return nomeAmbiente(c[0]).toLowerCase(); }).join(', ')) + '</li>' : '') +
          '<li>' + ic('check') + 'CRECI no vídeo</li><li>' + ic('check') + 'Rótulo de IA ligado</li></ul></div>' +
          '<button type="button" class="btn human sa-approve' + (pulsar ? ' sa-pulse' : '') + '" data-sa-aprovar="' + p.id + '">' + ic('check') + 'Aprovar e entregar</button>' + pe(p) + '</article>';
      }
      if (p.etapa === 'entregue') {
        return '<article class="sa-card sa-card-done' + novo + '" data-id="' + p.id + '">' + topo(p, 'em ' + p.min + ' min') +
          '<div class="sa-done">' + ic('check') + '<span>Entregue no WhatsApp' + (p.quando ? ' às ' + p.quando : '') + '</span></div>' + pe(p) + '</article>';
      }
      return '<article class="sa-card sa-card-in' + novo + '" data-id="' + p.id + '">' + topo(p, 'há ' + p.min + ' min') +
        '<div class="sa-done sa-wait"><i class="sa-live sa-live-off"></i><span>' + esc(p.agente) + ' conferiu. Entra quando a GPU liberar.</span></div>' + pe(p) + '</article>';
    }
    function quadro() {
      board.innerHTML = ETAPAS.map(function (e) {
        var l = por(e.id);
        var vazio = e.id === 'aprovar' ? '<div class="sa-empty">' + ic('check') + '<b>Fila limpa</b><span>Nada esperando você.</span><button type="button" class="btn ghost sm" data-sa-reset>Repor o exemplo</button></div>'
          : '<div class="sa-empty sa-empty-s"><span>Nenhum pedido aqui agora.</span></div>';
        return '<section class="sa-col sa-col-' + e.id + (e.human ? ' sa-col-human' : '') + (l.length ? '' : ' sa-col-vazia') + '" aria-label="' + e.nome + '">' +
          '<header><h3>' + e.nome + '</h3><span class="sa-col-n num">' + l.length + '</span><small>' + e.quem + '</small></header>' +
          '<div class="sa-col-list">' + (l.length ? l.map(cartao).join('') : vazio) + '</div></section>';
      }).join('');
      peds.forEach(function (p) { p.novo = false; });
    }
    /* move com animação: mede antes, redesenha, anima a diferença */
    function mover(mutar) {
      var antes = {};
      $$('.sa-card', board).forEach(function (c) { antes[c.getAttribute('data-id')] = c.getBoundingClientRect(); });
      mutar(); quadro(); kpis(); grafico(); registro();
      if (RM) return;
      $$('.sa-card', board).forEach(function (c) {
        var a = antes[c.getAttribute('data-id')]; if (!a || !c.animate) return;
        var b = c.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        var longe = Math.abs(dx) > 40 || c.classList.contains('sa-new');
        c.style.zIndex = longe ? 6 : 1;
        var an = c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' + (longe ? ' rotate(-1.5deg)' : ''), boxShadow: longe ? '0 18px 40px rgba(0,0,0,.45)' : 'none' }, { transform: 'none', boxShadow: 'none' }],
          { duration: longe ? 620 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
        an.onfinish = function () { c.style.zIndex = ''; };
      });
    }

    /* ----- linha do tempo ----- */
    function registro() {
      $('.sa-log ol', root).innerHTML = log.map(function (e) {
        return '<li' + (e.novo ? ' class="sa-new"' : '') + '><time class="num">' + hora(e.m) + '</time><span class="sa-log-i">' + ic(e.ic) + '</span>' +
          '<div><b>' + esc(e.t) + '</b><small>' + esc(e.d) + '</small></div><span class="pill">' + esc(e.tag) + '</span></li>';
      }).join('');
      log.forEach(function (e) { e.novo = false; });
    }
    function evento(e) { e.m = 0; e.novo = true; log.unshift(e); if (log.length > 5) log.pop(); }

    /* ----- gráfico de colunas em SVG ----- */
    function serie() {
      var out = [], hoje = por('entregue').length, esteira = peds.length - hoje;
      for (var i = 6; i >= 0; i--) {
        var d = new Date(agora.getTime() - i * 86400000), w = d.getDay();
        out.push({ rot: i === 0 ? 'hoje' : DIAS[w], data: DIAS[w] + ', ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1), v: i === 0 ? hoje : SEMANA[w], extra: i === 0 ? esteira : 0, hoje: i === 0 });
      }
      return out;
    }
    function grafico() {
      var box = $('.sa-chart-plot', root); if (!box) return;
      var s = serie(), W = Math.max(260, Math.round(box.clientWidth || 380)), H = 168;
      var L = 26, R = 8, T = 20, B = 24, pw = W - L - R, ph = H - T - B;
      var max = Math.max.apply(null, s.map(function (d) { return d.v + d.extra; })), top = Math.max(4, Math.ceil(max / 2) * 2);
      var band = pw / s.length, bw = Math.min(24, band * 0.5);
      function y(v) { return T + ph - v / top * ph; }
      function col(x, v, cls) {
        var h = v / top * ph, r = Math.min(4, h); if (h <= 0) return '';
        var y0 = T + ph;
        return '<path class="' + cls + '" d="M' + x + ' ' + y0 + 'V' + (y0 - h + r) + 'q0 -' + r + ' ' + r + ' -' + r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + y0 + 'z"/>';
      }
      var g = '';
      for (var t = 0; t <= top; t += top / 2) {
        g += '<line class="sa-ch-grid' + (t === 0 ? ' sa-ch-base' : '') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>' +
          '<text class="sa-ch-tick" x="' + (L - 8) + '" y="' + (y(t) + 3.5) + '" text-anchor="end">' + t + '</text>';
      }
      s.forEach(function (d, i) {
        var cx = L + band * i + band / 2, x = Math.round(cx - bw / 2);
        if (d.extra) {
          var hy = y(d.v + d.extra), hb = y(d.v) - 2;
          g += '<rect class="sa-ch-fila" x="' + x + '" y="' + hy + '" width="' + bw + '" height="' + Math.max(0, hb - hy) + '" rx="4"/>';
        }
        g += col(x, d.v, 'sa-ch-col' + (d.hoje ? ' sa-ch-hoje' : ''));
        g += '<text class="sa-ch-val' + (d.hoje ? ' sa-ch-on' : '') + '" x="' + cx + '" y="' + (y(d.v) - 6) + '" text-anchor="middle">' + d.v + '</text>';
        g += '<text class="sa-ch-x' + (d.hoje ? ' sa-ch-on' : '') + '" x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle">' + d.rot + '</text>';
        g += '<rect class="sa-ch-hit" data-i="' + i + '" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + (ph + B) + '"/>';
      });
      var tot = s.reduce(function (a, d) { return a + d.v; }, 0);
      box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Imóveis entregues por dia: ' +
        s.map(function (d) { return d.data + ' ' + d.v; }).join('; ') + '">' + g + '</svg><div class="sa-tip" hidden></div>';
      $('[data-sa-tot]', root).textContent = tot;
      $('[data-sa-med]', root).textContent = (tot / 7).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
      var hj = s[s.length - 1];
      $('[data-sa-fila]', root).textContent = hj.extra ? plural(hj.extra, 'pedido', 'pedidos') + ' ainda na esteira hoje' : 'esteira vazia hoje';
      box._s = s; box._g = { L: L, band: band, y: y };
    }
    function dica(e) {
      var box = $('.sa-chart-plot', root), tip = $('.sa-tip', box), hit = e.target.closest && e.target.closest('.sa-ch-hit');
      if (!tip) return;
      if (!hit || e.type === 'mouseleave') { tip.hidden = true; return; }
      var d = box._s[+hit.getAttribute('data-i')], g = box._g, cx = g.L + g.band * (+hit.getAttribute('data-i')) + g.band / 2;
      tip.innerHTML = '<b>' + plural(d.v, 'imóvel entregue', 'imóveis entregues') + '</b><span>' + d.data + (d.hoje ? ' · até agora' : '') + '</span>';
      tip.hidden = false;
      var half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(box.clientWidth - half, cx)) + 'px';
      tip.style.top = (g.y(d.v + d.extra) - 12) + 'px';
    }

    /* ----- ações ----- */
    function aprovar(id, quieto) {
      var p = find(peds, function (x) { return String(x.id) === String(id); }); if (!p || p.etapa === 'entregue') return;
      pulsar = false;
      mover(function () {
        p.etapa = 'entregue'; p.agente = 'Entrega'; p.seq = ++seq; p.novo = true; p.quando = hora(0);
        evento({ ic: 'truck', t: 'Entregou o pedido #' + p.id, d: 'Vídeo, link da página e textos enviados no WhatsApp de ' + p.cliente + '.', tag: 'Entrega' });
      });
      if (!quieto) {
        HB.toast('Pedido #' + p.id + ' aprovado. Entrega enviada no WhatsApp.');
        HB.state.fluxo = HB.state.fluxo || {};
        if (HB.state.fluxo.producao !== 'pronto') { HB.state.fluxo.producao = 'pronto'; HB.emit('fluxo'); }
      }
    }
    function avancar() {
      var p = por('recebido')[0]; if (!p) return;
      mover(function () {
        var tr = trilha(p);
        p.etapa = 'produzindo'; p.idx = Math.min(1, tr.length - 1); p.frac = 0.08; p.agente = agenteNome(tr[p.idx]); p.novo = true;
        evento({ ic: 'power', t: 'Puxou o pedido #' + p.id + ' da fila', d: 'Ficha completa. ' + p.agente + ' começou sem ninguém mandar.', tag: 'Fila' });
      });
      HB.toast('Pedido #' + p.id + ' entrou em produção');
    }
    function foco() {
      var b = $('.sa-approve', root); if (!b) return;
      var r = b.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 20) b.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
      b.classList.remove('sa-pulse'); void b.offsetWidth; b.classList.add('sa-pulse'); pulsar = true;
    }
    function tudo() { quadro(); kpis(); grafico(); registro(); }
    function demo() {
      if (!root) return;
      reset(); tudo();
      setTimeout(function () { if (HB.current() === 'hoje') avancar(); }, RM ? 50 : 700);
      setTimeout(function () { if (HB.current() === 'hoje') foco(); }, RM ? 120 : 1900);
    }
    /* outra tela pode ter aprovado ou reiniciado o pedido de exemplo */
    function sincroniza() {
      var f = HB.state.fluxo; if (!f || !peds.length) return;
      var p = peds[0]; if (!p) return;
      if (f.producao === 'pronto' && p.etapa !== 'entregue') { p.etapa = 'entregue'; p.agente = 'Entrega'; p.seq = ++seq; p.quando = hora(0); }
      else if (f.producao === 'aprovar' && p.etapa !== 'aprovar') { p.etapa = 'aprovar'; p.agente = 'Conferência'; p.quando = ''; }
      else if (f.producao === 'rodando' && p.etapa !== 'produzindo') { p.etapa = 'produzindo'; p.idx = Math.min(3, trilha(p).length - 1); p.frac = 0.3; p.agente = agenteNome(trilha(p)[p.idx]); }
      else return;
      if (root) tudo();
    }
    /* a barra dos cartões em produção anda sozinha */
    function pulso() {
      if (!root || HB.current() !== 'hoje' || document.hidden) return;
      por('produzindo').forEach(function (p, n) {
        var tr = trilha(p), c = $('.sa-card[data-id="' + p.id + '"]', board); if (!c) return;
        p.frac += 0.008 + (n % 2) * 0.005 + Math.random() * 0.008;
        if (p.frac >= 1) {
          if (p.idx < tr.length - 1) {
            p.idx++; p.frac = 0.04; p.agente = agenteNome(tr[p.idx]);
            var ag = $('[data-sa-ag]', c); ag.textContent = p.agente; ag.classList.remove('sa-flash'); void ag.offsetWidth; ag.classList.add('sa-flash');
            $('[data-sa-et]', c).textContent = p.idx + 1; kpis();
          } else p.frac = 0.97;
        }
        $('[data-sa-bar]', c).style.width = pct(p) + '%'; $('[data-sa-pc]', c).textContent = pct(p);
      });
    }

    HB.register('hoje', {
      mount: function (el) {
        root = el; el.classList.add('sa-hoje'); hideBroken(el);
        reset();
        el.innerHTML =
          '<header class="view-head sa-head">' +
          '<div class="sa-head-l"><h1>O nosso dia</h1>' +
          '<p class="lead">A máquina produz. A gente acompanha a fila e aprova o que vai sair.</p></div>' +
          '<div class="sa-head-r"><span class="sa-date">' + DIAS_L[agora.getDay()] + ', ' + agora.getDate() + ' de ' + MESES[agora.getMonth()] + '</span>' +
          '<span class="pill accent live" data-sa-gpu></span>' +
          '<button class="btn ghost sm" data-demo>' + ic('play') + 'Ver a fila andar</button></div>' +
          '</header>' +
          '<div class="sa-kpis" aria-label="Indicadores de hoje"></div>' +
          '<div class="sa-board-h"><h2>Pedidos de hoje</h2><span class="sa-legend"><i class="sa-lg-m"></i>a máquina faz<i class="sa-lg-h"></i>depende de nós</span></div>' +
          '<div class="sa-board"></div>' +
          '<div class="sa-under">' +
          '<section class="sa-log"><header><h2>O que a máquina fez sozinha</h2><span class="pill accent live"><i class="dot"></i>ao vivo</span></header><ol></ol></section>' +
          '<section class="sa-chart"><header><div><h2>Imóveis entregues por dia</h2><small>últimos 7 dias</small></div>' +
          '<div class="sa-chart-n"><b class="num" data-sa-tot>0</b><small><span data-sa-med>0</span> por dia</small></div></header>' +
          '<div class="sa-chart-plot"></div>' +
          '<p class="sa-chart-leg"><i class="sa-lg-m"></i>entregues<i class="sa-lg-f"></i><span data-sa-fila></span></p></section>' +
          '</div>' +
          '<p class="mono sa-foot">Clientes, pedidos e números desta tela são de exemplo. O custo de GPU é estimativa, ainda não medida.</p>';
        board = $('.sa-board', el);
        tudo();

        el.addEventListener('click', function (e) {
          var a = e.target.closest('[data-sa-aprovar]');
          if (a) {
            e.preventDefault(); e.stopPropagation(); if (ocupado) return;
            ocupado = true; a.classList.remove('sa-pulse'); a.classList.add('sa-busy'); a.innerHTML = '<i class="sa-spin"></i>Entregando';
            setTimeout(function () { ocupado = false; aprovar(a.getAttribute('data-sa-aprovar')); }, RM ? 0 : 650);
            return;
          }
          if (e.target.closest('[data-sa-reset]')) { reset(); tudo(); HB.state.fluxo = HB.state.fluxo || {}; if (HB.state.fluxo.producao === 'pronto') { HB.state.fluxo.producao = 'aprovar'; HB.emit('fluxo'); } return; }
          if (e.target.closest('[data-sa-foco]')) foco();
        });
        var plot = $('.sa-chart-plot', el);
        plot.addEventListener('mousemove', dica); plot.addEventListener('mouseleave', dica);
        plot.addEventListener('click', dica);
        var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (HB.current() === 'hoje') grafico(); }, 150); });
        HB.on('fluxo', sincroniza);
        tick = setInterval(pulso, 1100);
      },
      show: function () { sincroniza(); grafico(); },
      demo: demo
    });
  })();
})();
