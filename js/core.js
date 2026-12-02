/* Habitese v2 — núcleo: rotas, casca, estado compartilhado, tour guiado e utilitários.
   Cada módulo registra suas vistas com HB.register(id, {mount(el, HB), show(el), demo()}). */
window.HB = (function () {
  'use strict';
  var ROUTES = [
    { id: 'site', group: 'site', label: 'Site' },
    { id: 'hoje', group: 'sistema', label: 'Hoje' },
    { id: 'pedido', group: 'sistema', label: 'Pedido pelo WhatsApp' },
    { id: 'producao', group: 'sistema', label: 'Produção ao vivo' },
    { id: 'corretor', group: 'sistema', label: 'Site do corretor' },
    { id: 'redes', group: 'sistema', label: 'Redes sociais' },
    { id: 'anuncios', group: 'sistema', label: 'Anúncios' },
    { id: 'pacotes', group: 'negocio', label: 'Pacotes e margem' },
    { id: 'crescimento', group: 'negocio', label: 'Crescimento' },
    { id: 'ferramentas', group: 'negocio', label: 'Ferramentas' },
    { id: 'roteiro', group: 'negocio', label: 'Roteiro e riscos' }
  ];
  var GROUPS = { site: 'Site do cliente', sistema: 'Sistema', negocio: 'Negócio' };
  var FIRST = { site: 'site', sistema: 'hoje', negocio: 'pacotes' };
  var views = {}, mounted = {}, listeners = {}, current = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function byId(id) { for (var i = 0; i < ROUTES.length; i++) if (ROUTES[i].id === id) return ROUTES[i]; return null; }

  var HB = {
    data: window.HB_DATA || {},
    state: {},
    $: $, $$: $$,
    routes: ROUTES,
    register: function (id, def) { views[id] = def; },
    on: function (evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); },
    emit: function (evt, payload) { (listeners[evt] || []).forEach(function (fn) { try { fn(payload); } catch (e) { console.error(e); } }); },
    asset: function (name) { return 'assets/' + name; },
    fmt: {
      brl: function (v, d) { return 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); },
      usd: function (v, d) { d = d == null ? 2 : d; return 'US$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); },
      int: function (v) { return Number(v).toLocaleString('pt-BR'); },
      pct: function (v, d) { return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 1 : d }) + '%'; }
    },
    ui: {
      /* vídeo mudo em laço; se o arquivo faltar, sobra o fundo em degradê da classe .media */
      video: function (name, opts) {
        opts = opts || {};
        return '<video src="' + HB.asset(name) + '"' + (opts.poster ? ' poster="' + HB.asset(opts.poster) + '"' : '') +
          ' muted playsinline ' + (opts.loop === false ? '' : 'loop ') + (opts.autoplay === false ? '' : 'autoplay ') +
          'preload="metadata"' + (opts.attrs ? ' ' + opts.attrs : '') + '></video>';
      },
      /* player completo com controles, poster e áudio habilitado (ex.: apresentadora em PT-BR e vídeo explicativo) */
      player: function (name, opts) {
        opts = opts || {};
        var cls = 'hb-player' + (opts.className ? ' ' + opts.className : '') + (opts.cls ? ' ' + opts.cls : '');
        var label = opts.label ? ' aria-label="' + String(opts.label).replace(/"/g, '&quot;') + '"' : '';
        return '<video class="' + cls + '" src="' + HB.asset(name) + '"' +
          (opts.poster ? ' poster="' + HB.asset(opts.poster) + '"' : '') +
          ' controls playsinline' +
          (opts.muted ? ' muted' : '') +
          (opts.loop ? ' loop' : '') +
          (opts.autoplay ? ' autoplay' : '') +
          ' preload="' + (opts.preload || 'metadata') + '"' +
          label +
          (opts.attrs ? ' ' + opts.attrs : '') + '></video>';
      },
      img: function (name, alt) { return '<img src="' + HB.asset(name) + '" alt="' + (alt || '') + '" loading="lazy">'; },
      phone: function (inner) { return '<div class="phone"><div class="phone-screen">' + inner + '</div></div>'; },
      browser: function (addr, inner) { return '<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>' + addr + '</span></div>' + inner + '</div>'; }
    },
    toast: function (msg) {
      var t = $('#hb-toast'); t.textContent = msg; t.classList.add('on');
      clearTimeout(HB._tt); HB._tt = setTimeout(function () { t.classList.remove('on'); }, 2600);
    },
    go: function (id) {
      if (!byId(id)) id = 'site';
      try { if (location.hash !== '#' + id) location.hash = id; } catch (e) { }
      render(id);
    },
    demo: function (id) { var v = views[id || current]; if (v && v.demo) v.demo(); },
    current: function () { return current; }
  };

  function render(id) {
    var r = byId(id) || ROUTES[0]; id = r.id; current = id;
    var tourOn = document.body.classList.contains('tour-on'); document.body.className = (r.group === 'site' ? 'theme-light' : 'theme-dark') + (tourOn ? ' tour-on' : '');
    $$('.hb-seg button').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.group === r.group)); });
    var shell = $('#hb-shell'), side = $('#hb-side');
    shell.classList.toggle('no-side', r.group === 'site');
    side.hidden = r.group === 'site';
    if (r.group !== 'site') {
      var n = 0;
      side.innerHTML = '<span class="mono">' + GROUPS[r.group] + '</span>' + ROUTES.filter(function (x) { return x.group === r.group; }).map(function (x) {
        n++; return '<button data-go="' + x.id + '"' + (x.id === id ? ' aria-current="page"' : '') + '><span class="k">' + (n < 10 ? '0' : '') + n + '</span>' + x.label + '</button>';
      }).join('');
    }
    $$('#hb-main > .view').forEach(function (s) {
      var hide = s.id !== 'view-' + id;
      s.hidden = hide;
      if (hide) $$('video', s).forEach(function (v) { try { if (!v.paused) v.pause(); } catch (e) { } });
    });
    var el = $('#view-' + id);
    if (!mounted[id] && views[id]) { mounted[id] = true; try { views[id].mount(el, HB); } catch (e) { console.error('mount ' + id, e); el.innerHTML = '<p class="note">Esta tela não carregou.</p>'; } }
    if (views[id] && views[id].show) { try { views[id].show(el, HB); } catch (e) { console.error(e); } }
    window.scrollTo(0, 0);
    HB.emit('route', id);
  }

  /* ---------- tour guiado ---------- */
  var tour = { i: -1, steps: [] };
  function tourShow() {
    var bar = $('#hb-tour'), s = tour.steps[tour.i]; if (!s) { tourEnd(); return; }
    HB.go(s.route);
    bar.hidden = false; document.body.classList.add('tour-on');
    $('#hb-tour-t').textContent = (tour.i + 1) + ' de ' + tour.steps.length + ' · ' + s.title;
    $('#hb-tour-p').textContent = s.text;
    $('#hb-tour-bar').style.width = ((tour.i + 1) / tour.steps.length * 100) + '%';
    $('#hb-tour-prev').disabled = tour.i === 0;
    $('#hb-tour-next').textContent = tour.i === tour.steps.length - 1 ? 'Concluir' : 'Próximo';
    if (s.demo !== false) setTimeout(function () { HB.demo(s.route); }, 450);
  }
  function tourEnd() { tour.i = -1; $('#hb-tour').hidden = true; document.body.classList.remove('tour-on'); }
  HB.tour = {
    start: function () { tour.steps = HB.data.tour || []; tour.i = 0; tourShow(); },
    next: function () { tour.i++; if (tour.i >= tour.steps.length) tourEnd(); else tourShow(); },
    prev: function () { if (tour.i > 0) { tour.i--; tourShow(); } },
    end: tourEnd
  };

  HB.start = function () {
    var main = $('#hb-main');
    main.innerHTML = ROUTES.map(function (r) { return '<section class="view' + (r.group === 'site' ? ' full' : '') + '" id="view-' + r.id + '" hidden></section>'; }).join('');
    document.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); HB.go(g.dataset.go); return; }
      var grp = e.target.closest('[data-group]'); if (grp) { HB.go(FIRST[grp.dataset.group]); return; }
      var d = e.target.closest('[data-demo]'); if (d) { HB.demo(d.dataset.demo || undefined); return; }
      var t = e.target.closest('[data-tour]'); if (t) { HB.tour[t.dataset.tour](); }
    });
    window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (id && id !== current) render(id); });
    render(location.hash.slice(1) || 'site');
  };
  return HB;
})();
