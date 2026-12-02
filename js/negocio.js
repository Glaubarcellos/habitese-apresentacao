/* Habitese v2 — módulo Negócio: pacotes, crescimento, ferramentas e roteiro.
   Tudo o que é número vem de HB.data. Classes com prefixo ng-. */
(function () {
  'use strict';
  var HB = window.HB; if (!HB || !HB.register) return;
  var D = HB.data || {}, F = HB.fmt;
  var RM = false; try { RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  var NG = HB.state.negocio = HB.state.negocio || {};

  /* ---------- utilitários ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function num(v, fb) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : fb; }
  function brl(v, d) { v = Number(v) || 0; var neg = v < 0 && Math.abs(v) >= (d ? 0.005 : 0.5); return ((neg ? '−' : '') + F.brl(Math.abs(v), d || 0)).replace(/ /g, '\u00a0'); }
  function dec(v, d) { return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function mil(v) {
    var a = Math.abs(v), s = v < -0.5 ? '−' : '';
    if (a >= 1e6) return s + 'R$\u00a0' + dec(a / 1e6, 2) + '\u00a0mi';
    if (a >= 1e4) return s + 'R$\u00a0' + dec(a / 1e3, 1) + '\u00a0mil';
    return brl(v);
  }
  function faixa(str) { var m = String(str || '').match(/\d+(?:[.,]\d+)?/g) || []; var a = num(m[0], 0), b = num(m[1], a); return [Math.min(a, b), Math.max(a, b)]; }
  function tpl(k, id) { return String((D.assets || {})[k] || '').replace('{id}', id); }
  function foto(id, alt) { return HB.ui.img(tpl('thumb', id), alt || ''); }
  function clipe(id) { return HB.ui.video(tpl('clip', id), { poster: tpl('clipPoster', id), autoplay: !RM, attrs: 'data-fb="' + esc(tpl('thumb', id)) + '"' }); }
  function par(id) {
    return '<div class="ng-pair"><div>' + foto(id, 'Foto original') + '<span>Foto</span></div><div>' + clipe(id) + '<span>Vídeo</span></div></div>';
  }
  /* número que conta até o valor novo */
  function conta(el, v, fmt, anim) {
    if (!el) return;
    var de = el.__v == null ? v : el.__v; el.__v = v;
    cancelAnimationFrame(el.__r);
    if (!anim || RM || de === v) { el.textContent = fmt(v); return; }
    var t0 = performance.now();
    (function passo(t) {
      var k = clamp((t - t0) / 420, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(de + (v - de) * e);
      if (k < 1) el.__r = requestAnimationFrame(passo);
    })(t0);
  }
  /* imagem que faltar some e deixa o degradê; vídeos só tocam na tela visível */
  function midia(el, id) {
    el.addEventListener('error', function (e) {
      var t = e.target; if (!t || (t.tagName !== 'IMG' && t.tagName !== 'VIDEO')) return;
      /* clipe que ainda não existe: entra a foto com movimento lento no lugar */
      if (t.tagName === 'VIDEO' && t.dataset.fb && t.parentNode) { var im = document.createElement('img'); im.className = 'ng-kb'; im.alt = ''; im.src = HB.asset(t.dataset.fb); t.parentNode.replaceChild(im, t); return; }
      t.classList.add('ng-miss');
    }, true);
    HB.on('route', function (r) {
      HB.$$('video', el).forEach(function (v) { try { if (r === id && !RM) { var p = v.play(); if (p && p.catch) p.catch(function () { }); } else v.pause(); } catch (e) { } });
    });
  }
  function chips(el, sel, fn) {
    el.addEventListener('click', function (e) {
      var b = e.target.closest(sel + ' button[data-v]'); if (!b || !el.contains(b)) return;
      HB.$$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      fn(b.dataset.v, b);
    });
  }
  var I = {
    play: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 1.3l2 4.3 4.7.6-3.5 3.2.9 4.6L8 11.7 3.9 14l.9-4.6L1.3 6.2 6 5.6z" fill="currentColor"/></svg>',
    ext: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M6 3h7v7M13 3 5 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    seta: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    zap: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 1.6a6.4 6.4 0 0 0-5.5 9.6L1.6 14.4l3.3-.9A6.4 6.4 0 1 0 8 1.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.9 5.3c.5 2 1.8 3.6 4 4.6l.9-.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    selo: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.5l2.2 1.7 2.8-.2 1 2.6 2.4 1.4-.7 2.7.7 2.7-2.4 1.4-1 2.6-2.8-.2L12 19l-2.2-1.8-2.8.2-1-2.6-2.4-1.4.7-2.7-.7-2.7L6 6.6l1-2.6 2.8.2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.6 10.9l2.4 2.4 4.4-4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* =====================================================================
     1. PACOTES E MARGEM
     ===================================================================== */
  var pacotes = D.pacotes || [];
  var planos = pacotes.filter(function (p) { return /m[eê]s/i.test(p.unidade); });
  var avulso = pacotes.filter(function (p) { return !/m[eê]s/i.test(p.unidade); })[0] || null;
  var C = D.custos || {}, G = C.gpuPorImovel || [], FX = C.fixosMes || {}, CAP = C.capacidade || {};
  function gIdx(re, fb) { for (var i = 0; i < G.length; i++) if (re.test(G[i].cenario)) return i; return Math.max(0, Math.min(fb, G.length - 1)); }
  var G_PAD = gIdx(/padr/i, 1), G_PRE = gIdx(/premium/i, 2);
  function temAvatar(p) { return (p.agentes || []).indexOf('avatar') >= 0; }
  var INI = { essencial: 20, profissional: 10, imobiliaria: 2 }, INI_AV = 15;
  var MAXN = { essencial: 80, profissional: 60, imobiliaria: 20 };
  var RV = faixa(CAP.revisaoVideoHora), RC = faixa(CAP.revisaoCompletoHora), GD = faixa(CAP.gpuImoveisDia);
  var MEIO = Math.round(20 * 52 / 12), INTEGRAL = Math.round(40 * 52 / 12); /* horas por mês: 20 h e 40 h por semana */
  var FAIXAS = [['min', 'Mínimo'], ['central', 'Central'], ['max', 'Máximo']];
  var FIXOS = [['minimo', 'Mínimo'], ['realista', 'Realista'], ['alto', 'Alto']];

  var st = NG.sim = NG.sim || (function () {
    var n = {}; planos.forEach(function (p) { n[p.id] = INI[p.id] || 0; });
    return { n: n, avulsos: INI_AV, ocup: 60, gpu: G_PAD, faixa: 'central', fixo: 'realista', imposto: 6, socios: 2, novos: 4, churn: 5, modo: 'mes' };
  })();

  /* custo variável por imóvel: custoVar do pacote (cenário central) com a parte de GPU trocada pelo cenário escolhido.
     Pacote com avatar usa sempre o cenário Premium; os demais usam o cenário marcado. */
  function custoImovel(p, s) {
    var av = temAvatar(p), ref = G[av ? G_PRE : G_PAD], sel = G[av ? G_PRE : s.gpu];
    if (!ref || !sel) return p.custoVar;
    return Math.max(0, p.custoVar - ref.central + sel[s.faixa]);
  }
  function calc(s, n, av) {
    n = n || s.n; av = av == null ? s.avulsos : av;
    var r = { mrr: 0, avulso: 0, imoveis: 0, cvar: 0, simples: 0, completo: 0, clientes: 0 };
    planos.forEach(function (p) {
      var q = n[p.id] || 0, im = q * p.imoveisMes * s.ocup / 100;
      r.mrr += q * p.preco; r.clientes += q; r.imoveis += im; r.cvar += im * custoImovel(p, s);
      if (temAvatar(p)) r.completo += im; else r.simples += im;
    });
    if (avulso) {
      var ia = av * (avulso.imoveisMes || 1);
      r.avulso = av * avulso.preco; r.imoveis += ia; r.cvar += ia * custoImovel(avulso, s);
      if (temAvatar(avulso)) r.completo += ia; else r.simples += ia;
    }
    r.receita = r.mrr + r.avulso;
    r.fixo = FX[s.fixo] || 0;
    r.imposto = r.receita * s.imposto / 100;
    r.lucro = r.receita - r.cvar - r.fixo - r.imposto;
    r.margem = r.receita > 0 ? r.lucro / r.receita * 100 : 0;
    r.socio = r.lucro / Math.max(1, s.socios);
    r.hMin = (RV[1] ? r.simples / RV[1] : 0) + (RC[1] ? r.completo / RC[1] : 0);
    r.hMax = (RV[0] ? r.simples / RV[0] : 0) + (RC[0] ? r.completo / RC[0] : 0);
    var dia = r.imoveis / 30;
    r.gpus = r.imoveis > 0 && GD[0] ? Math.max(1, Math.ceil(dia / GD[0])) : 0;
    r.gpuMin = GD[1] ? dia / GD[1] : 0; r.gpuMax = GD[0] ? dia / GD[0] : 0;
    return r;
  }
  function mistura(s) {
    var tot = 0, base = 0, mix = {};
    planos.forEach(function (p) { tot += s.n[p.id] || 0; base += INI[p.id] || 0; });
    planos.forEach(function (p) { mix[p.id] = tot > 0 ? (s.n[p.id] || 0) / tot : (base ? (INI[p.id] || 0) / base : 1 / planos.length); });
    return { mix: mix, tot: tot };
  }
  /* 12 meses saindo do zero: carteira = carteira anterior menos cancelamento, mais os novos, na mistura dos controles */
  function serie(s) {
    var mx = mistura(s), c = 0, q = clamp(s.churn, 0, 100) / 100, ra = 0, la = 0;
    var o = { cli: [], rec: [], luc: [], recAc: [], lucAc: [], n: [], tot: mx.tot, chega: 0 };
    for (var m = 1; m <= 12; m++) {
      c = c * (1 - q) + s.novos;
      var n = {}; planos.forEach(function (p) { n[p.id] = mx.mix[p.id] * c; });
      var r = calc(s, n); ra += r.receita; la += r.lucro;
      o.cli.push(c); o.rec.push(r.receita); o.luc.push(r.lucro); o.recAc.push(ra); o.lucAc.push(la); o.n.push(n);
      if (!o.chega && mx.tot > 0 && c >= mx.tot - 0.01) o.chega = m;
    }
    o.precisa = mx.tot > 0 ? (q > 0 ? mx.tot * q / (1 - Math.pow(1 - q, 12)) : mx.tot / 12) : 0;
    return o;
  }

  var pk = { el: null, o: {}, raf: 0, geo: null, hover: -1 };

  function pacotesHTML() {
    var anc = D.ancora || {};
    function sl(id, label, min, max, step, val) {
      return '<div class="ng-sl"><input type="range" id="ng-' + id + '" data-k="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(label) + '"><output for="ng-' + id + '" data-out="' + id + '"></output></div>';
    }
    var cards = planos.map(function (p) {
      return '<article class="ng-pk' + (p.destaque ? ' ng-pk-dest' : '') + '" data-pk="' + p.id + '">' +
        '<div class="ng-pk-top"><h3>' + esc(p.nome) + '</h3><span class="ng-pk-preco"><b>' + brl(p.preco) + '</b> ' + esc(p.unidade) + '</span></div>' +
        '<p class="ng-pk-res">' + esc(p.resumo) + '</p>' +
        sl('n-' + p.id, 'Clientes no pacote ' + p.nome, 0, MAXN[p.id] || 50, 1, st.n[p.id] || 0) +
        '<div class="ng-pk-eco"><span class="ng-pk-bar"><i data-eco-c></i><i data-eco-s></i></span><span data-eco-t></span></div></article>';
    }).join('');
    if (avulso) cards += '<article class="ng-pk" data-pk="' + avulso.id + '">' +
      '<div class="ng-pk-top"><h3>' + esc(avulso.nome) + '</h3><span class="ng-pk-preco"><b>' + brl(avulso.preco) + '</b> ' + esc(avulso.unidade) + '</span></div>' +
      '<p class="ng-pk-res">' + esc(avulso.resumo) + '</p>' +
      sl('avulsos', 'Vídeos avulsos por mês', 0, 200, 1, st.avulsos) +
      '<div class="ng-pk-eco"><span class="ng-pk-bar"><i data-eco-c></i><i data-eco-s></i></span><span data-eco-t></span></div></article>';

    var prem = '<section class="card ng-prem" aria-label="Premissas do simulador"><h3>Premissas</h3>' +
      '<div class="ng-f"><label for="ng-ocup">Ocupação média dos planos</label>' + sl('ocup', 'Ocupação média dos planos', 10, 100, 5, st.ocup) + '<small>Quanto do limite de imóveis os clientes usam.</small></div>' +
      '<div class="ng-f"><span class="ng-lab">Custo de GPU por imóvel</span><div class="chips ng-chips ng-chips-3" data-set="gpu" role="group" aria-label="Cenário de GPU">' +
      G.map(function (g, i) { return '<button type="button" data-v="' + i + '" aria-pressed="' + (i === st.gpu) + '"><span>' + esc(g.cenario) + '</span><b data-gv="' + i + '"></b></button>'; }).join('') + '</div>' +
      '<div class="chips ng-chips ng-chips-sm" data-set="faixa" role="group" aria-label="Faixa da estimativa">' +
      FAIXAS.map(function (f) { return '<button type="button" data-v="' + f[0] + '" aria-pressed="' + (f[0] === st.faixa) + '">' + f[1] + '</button>'; }).join('') + '</div>' +
      '<small data-o="gpuDesc"></small></div>' +
      '<div class="ng-f"><span class="ng-lab">Custos fixos por mês</span><div class="chips ng-chips ng-chips-3" data-set="fixo" role="group" aria-label="Custos fixos">' +
      FIXOS.map(function (f) { return '<button type="button" data-v="' + f[0] + '" aria-pressed="' + (f[0] === st.fixo) + '"><span>' + f[1] + '</span><b>' + brl(FX[f[0]] || 0) + '</b></button>'; }).join('') + '</div>' +
      '<small>' + (FX.itens || []).map(function (i) { return esc(i[0]) + ' ' + brl(i[1]); }).join(' · ') + ' no realista.</small></div>' +
      '<div class="ng-f2"><div class="ng-f"><label for="ng-imposto">Imposto sobre a receita</label><span class="ng-inp"><input type="number" id="ng-imposto" data-k="imposto" min="0" max="40" step="0.5" value="' + st.imposto + '" inputmode="decimal"><i>%</i></span><small>Ajuste com o contador.</small></div>' +
      '<div class="ng-f"><span class="ng-lab" id="ng-soc-l">Sócios</span><span class="ng-step" role="group" aria-labelledby="ng-soc-l"><button type="button" data-soc="-1" aria-label="Um sócio a menos">−</button><output data-o="socios">' + st.socios + '</output><button type="button" data-soc="1" aria-label="Um sócio a mais">+</button></span><small>Divide o lucro em partes iguais.</small></div></div>' +
      '<p class="ng-est"><span class="est" title="Estimativas da pesquisa de custos de ' + esc((D.cambio || {}).data || '') + ', com dólar a ' + brl((D.cambio || {}).usd || 0, 3) + '. Nada foi medido na nossa produção ainda.">Todos os custos desta tela são estimativas</span>, ainda sem medição nossa. O lucro é antes de pró-labore, de quem revisa e de verba para captar cliente.</p>' +
      '<details class="ng-det"><summary>O que ainda não medimos</summary><ul>' + (C.incertezas || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details></section>';

    var res = '<section class="card ng-res" aria-label="Resultado do mês">' +
      '<div class="ng-res-grid">' +
      '<div class="ng-col"><span class="mono">Entra</span><b class="ng-big" data-o="mrr"></b><span class="ng-cap">Receita recorrente mensal</span>' +
      '<span class="ng-sub" data-o="avLinha"></span><span class="ng-prod"><b data-o="imoveis"></b><span>imóveis produzidos por mês</span></span></div>' +
      '<div class="ng-col"><span class="mono">Sai</span><dl class="ng-led">' +
      '<div><dt><i class="ng-sw ng-c-var"></i>Custo variável</dt><dd data-o="cvar"></dd></div>' +
      '<div><dt><i class="ng-sw ng-c-fix"></i>Custo fixo</dt><dd data-o="fixo"></dd></div>' +
      '<div><dt><i class="ng-sw ng-c-imp"></i>Imposto <span data-o="impPct"></span></dt><dd data-o="imp"></dd></div>' +
      '</dl><span class="ng-sub" data-o="saiTot"></span></div>' +
      '<div class="ng-col ng-col-sobra"><span class="mono">Sobra</span><b class="ng-big ng-acc" data-o="lucro"></b><span class="ng-cap">Lucro do mês · margem <b data-o="margem"></b></span>' +
      '<div class="ng-socio"><b data-o="socio"></b><span data-o="socioCap"></span></div></div>' +
      '</div>' +
      '<div class="ng-cem"><div class="ng-cem-h"><h4>Para onde vai cada R$ 100 que entram</h4><span class="pill crit" data-o="cemAviso" hidden></span></div>' +
      '<div class="ng-cem-bar" data-o="cemBar" role="img"></div><div class="ng-cem-leg" data-o="cemLeg"></div></div></section>';

    var graf = '<section class="card ng-cc" aria-label="Projeção de 12 meses">' +
      '<div class="ng-cc-h"><div><h3>12 meses, saindo do zero</h3><p class="ng-cap" data-o="grafSub"></p></div>' +
      '<div class="chips ng-chips ng-chips-sm" data-set="modo" role="group" aria-label="Modo do gráfico"><button type="button" data-v="mes" aria-pressed="' + (st.modo === 'mes') + '">Por mês</button><button type="button" data-v="acum" aria-pressed="' + (st.modo === 'acum') + '">Acumulado</button></div></div>' +
      '<div class="ng-hip"><label>Novos clientes por mês<input type="number" data-k="novos" min="0" max="60" step="1" value="' + st.novos + '" inputmode="numeric"></label>' +
      '<label>Cancelamento mensal<span class="ng-inp"><input type="number" data-k="churn" min="0" max="50" step="0.5" value="' + st.churn + '" inputmode="decimal"><i>%</i></span></label><span class="pill">hipóteses</span></div>' +
      '<div class="ng-leg"><span><i class="ng-lk ng-lk-rec"></i>Receita</span><span><i class="ng-lk ng-lk-luc"></i>Lucro</span><span class="ng-leg-u" data-o="grafUn"></span></div>' +
      '<div class="ng-chart" data-o="chart" tabindex="0" role="img"><div class="ng-tip" data-o="tip" hidden></div></div>' +
      '<div class="ng-m12" data-o="m12"></div>' +
      '<details class="ng-det"><summary>Ver os 12 meses em tabela</summary><div class="tw"><table class="ng-tab num"><thead><tr><th>Mês</th><th>Clientes</th><th>Receita</th><th>Lucro</th><th>Lucro acumulado</th></tr></thead><tbody data-o="tab"></tbody></table></div></details></section>';

    var garg = '<section class="card ng-garg" aria-label="O que precisamos fazer"><h3>O que precisamos fazer</h3><div class="ng-todo">' +
      '<div class="ng-td"><span class="mono">Vender</span><b data-o="precisa"></b><p data-o="precisaT"></p></div>' +
      '<div class="ng-td ng-td-h"><span class="mono">Revisar</span><b data-o="horas"></b><p>de revisão humana por mês. É o nosso gargalo.</p>' +
      '<div class="ng-med" data-o="med"><i data-o="medBar"></i><em data-o="medMeio"><span>meio período</span></em><em data-o="medInt"><span>integral</span></em></div>' +
      '<span class="pill" data-o="horasAviso"></span></div>' +
      '<div class="ng-td"><span class="mono">Produzir</span><b data-o="gpus"></b><p data-o="gpusT"></p></div>' +
      '</div></section>';

    var ancN = String(anc.texto || '').match(/\d[\d.]*/g) || [], aMin = num(String(ancN[0] || '').replace(/\./g, ''), 0), aMax = num(String(ancN[1] || '').replace(/\./g, ''), aMin);
    var bars = '';
    if (aMax > 0) {
      bars = '<div class="ng-anc-bars"><div class="ng-ab"><span>Tudo separado</span><div><i class="ng-ab-r" style="width:' + (aMin / aMax * 100) + '%"></i><i class="ng-ab-x" style="width:' + ((aMax - aMin) / aMax * 100) + '%"></i></div><b>' + brl(aMin) + ' a ' + brl(aMax) + '</b></div>' +
        planos.slice().reverse().map(function (p) { return '<div class="ng-ab ng-ab-n"><span>' + esc(p.nome) + '</span><div><i style="width:' + Math.max(1.5, p.preco / aMax * 100) + '%"></i></div><b>' + brl(p.preco) + '</b></div>'; }).join('') + '</div>';
    }
    var ancH = '<section class="card ng-anc" aria-label="Âncora de preço"><div class="ng-anc-a"><span class="mono">Âncora de preço</span><h3>' + esc(anc.texto || '') + '</h3>' + bars + '</div>' +
      '<div class="ng-anc-b"><dl class="ng-anc-l">' + (anc.itens || []).map(function (i) { return '<div><dt>' + esc(i[0]) + '</dt><dd>' + esc(i[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<small class="ng-src">' + esc(anc.fonte || '') + ' ' + esc((D.implantacao || {}).regra || '') + '</small></div></section>';

    var og = C.orcamentoGpu || {}, cm = D.complianceMeta || {};
    var gov = '<section class="card ng-gov" aria-label="Governança de GPU e rigor financeiro">' +
      '<div class="ng-sec-h ng-sec-h2"><div><h3>Governança de GPU e rigor dos números</h3><p class="ng-cap">Separação transparente entre o que foi confirmado em 01/12/2026, o que ainda vamos medir na Fase 1 e o gasto real desta demonstração.</p></div>' +
      '<span class="pill accent">Teto GPU: ' + brl(og.tetoMesBrl || 500) + '/mês</span></div>' +
      '<div class="ng-gov-kpis">' +
      '<div class="ng-gov-k"><span class="mono">Orçamento mensal GPU</span><b>' + brl(og.tetoMesBrl || 500) + '/mês</b><small>~' + (og.volumeAlvoDia || 10) + ' vídeos/dia (' + (og.volumeAlvoMes || 300) + '/mês)</small></div>' +
      '<div class="ng-gov-k"><span class="mono">Trava prática por lote</span><b>' + brl(og.travaLoteBrl || 25) + '/lote</b><small>Acima disso, o sistema para e pergunta</small></div>' +
      '<div class="ng-gov-k"><span class="mono">Disjuntor automático</span><b>' + (og.alertaPct || 80) + '% / ' + (og.pausaPct || 95) + '%</b><small>Alerta em ' + brl(og.alertaBrl || 400) + ' · pausa em ' + brl(og.pausaBrl || 475) + '</small></div>' +
      '<div class="ng-gov-k"><span class="mono">Crédito gratuito Modal</span><b>US$ ' + (og.modalFreeUsd || 30) + '/mês</b><small>Absorve TTS, WhisperX e testes leves</small></div>' +
      '</div>' +
      '<div class="ng-rigor">' +
      '<div class="ng-rigor-c ng-rigor-ok"><span class="pill accent">Confirmado em página oficial (01/12/2026)</span><p>' + esc(cm.confirmadoOficial || '') + '</p></div>' +
      '<div class="ng-rigor-c ng-rigor-est"><span class="pill human">Projeção / estimativa (medir Fase 1)</span><p>' + esc(cm.projecaoFase1 || '') + '</p></div>' +
      '<div class="ng-rigor-c ng-rigor-real"><span class="pill sky">Dado real desta demo</span><p>' + esc(cm.demoReal || og.demoReal || '') + '</p></div>' +
      '</div></section>';

    return '<header class="view-head ng-head"><div><h1>Pacotes e margem</h1><p class="lead">Quanto entra, quanto sobra e o que precisamos fazer para chegar lá.</p></div>' +
      '<div class="row"><button class="btn" type="button" data-demo="pacotes">' + I.play + ' Rodar o cenário de 12 meses</button><button class="btn ghost sm" type="button" data-reset>Voltar ao início</button></div></header>' +
      '<div class="ng-fixa" aria-hidden="true"><span>Lucro <b data-o="fxLucro"></b></span><span>por sócio <b data-o="fxSocio"></b></span><span>margem <b data-o="fxMargem"></b></span></div>' +
      '<div class="ng-sim"><aside class="ng-ctl"><div class="ng-pks">' + cards + '</div>' + prem + '</aside>' +
      '<div class="ng-out">' + res + graf + garg + '</div></div>' + gov + ancH +
      '<p class="mono ng-rodape">Cenário editável: ainda não temos clientes pagantes. Tarifas de infraestrutura confirmadas em 01/12/2026; tempos de GPU são estimativas para medir na Fase 1.</p>';
  }

  /* ---------- gráfico de 12 meses (SVG feito à mão) ---------- */
  function passoBom(v) { var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10)), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function eixo(lo, hi, n) {
    var st0 = passoBom((hi - lo) / n || 1), a = Math.floor(lo / st0) * st0, t = [];
    for (var v = a; v < hi + st0 * 0.999; v += st0) t.push(Math.round(v * 100) / 100);
    return t;
  }
  function grafico(anim) {
    var box = pk.o.chart; if (!box) return;
    var W = Math.floor(box.clientWidth); if (W < 120) return;
    var peq = W < 520, H = peq ? 236 : 300, m = { l: peq ? 44 : 56, r: peq ? 78 : 96, t: 14, b: 30 };
    var s = serie(st), acum = st.modo === 'acum', A = acum ? s.recAc : s.rec, B = acum ? s.lucAc : s.luc;
    var lo = Math.min(0, Math.min.apply(null, B)), hi = Math.max(100, Math.max.apply(null, A), Math.max.apply(null, B));
    var tk = eixo(lo, hi, peq ? 4 : 5); lo = tk[0]; hi = tk[tk.length - 1];
    var pw = W - m.l - m.r, ph = H - m.t - m.b, emMil = hi >= 10000;
    function x(i) { return m.l + pw * i / 11; }
    function y(v) { return m.t + ph * (1 - (v - lo) / (hi - lo)); }
    function tkf(v) { if (v === 0) return '0'; return (v < 0 ? '−' : '') + (emMil ? dec(Math.abs(v) / 1000, Math.abs(v) % 1000 ? 1 : 0) + ' mil' : F.int(Math.abs(v))); }
    function linha(arr) { return arr.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' '); }
    var g = '';
    tk.forEach(function (v) { g += '<line class="ng-grid' + (v === 0 ? ' ng-zero' : '') + '" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/><text class="ng-tk" x="' + (m.l - 8) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end">' + tkf(v) + '</text>'; });
    for (var i = 0; i < 12; i++) if (!peq || (i % 2 === 0 && i < 10) || i === 11) g += '<text class="ng-tk" x="' + x(i).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle">' + (i === 0 ? 'mês 1' : i + 1) + '</text>';
    var area = linha(B) + ' L' + x(11).toFixed(1) + ' ' + y(0).toFixed(1) + ' L' + x(0).toFixed(1) + ' ' + y(0).toFixed(1) + ' Z';
    g += '<path class="ng-area" d="' + area + '"/>';
    g += '<path class="ng-ln ng-ln-rec" pathLength="1" d="' + linha(A) + '"/><path class="ng-ln ng-ln-luc" pathLength="1" d="' + linha(B) + '"/>';
    var ya = y(A[11]), yb = y(B[11]);
    if (Math.abs(ya - yb) < 17) { var mid = (ya + yb) / 2, up = ya <= yb ? -1 : 1; ya = mid + up * 8.5; yb = mid - up * 8.5; }
    g += '<circle class="ng-pt ng-pt-rec" cx="' + x(11) + '" cy="' + y(A[11]).toFixed(1) + '" r="4.5"/><circle class="ng-pt ng-pt-luc" cx="' + x(11) + '" cy="' + y(B[11]).toFixed(1) + '" r="4.5"/>';
    g += '<text class="ng-fim" x="' + (x(11) + 10) + '" y="' + (ya + 4).toFixed(1) + '">' + mil(A[11]) + '</text><text class="ng-fim" x="' + (x(11) + 10) + '" y="' + (yb + 4).toFixed(1) + '">' + mil(B[11]) + '</text>';
    g += '<g class="ng-cross" visibility="hidden"><line y1="' + m.t + '" y2="' + (H - m.b) + '"/><circle class="ng-pt ng-pt-rec" r="4.5"/><circle class="ng-pt ng-pt-luc" r="4.5"/></g>';
    var svg = box.querySelector('svg');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); box.insertBefore(svg, box.firstChild); }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.innerHTML = g;
    svg.classList.remove('ng-draw'); if (anim && !RM) { void svg.getBoundingClientRect(); svg.classList.add('ng-draw'); }
    pk.geo = { x: x, y: y, A: A, B: B, s: s, W: W, m: m, pw: pw, acum: acum };
    box.setAttribute('aria-label', 'Gráfico de linhas, ' + (acum ? 'valores acumulados' : 'valores por mês') + '. No mês 12, receita de ' + brl(A[11]) + ' e lucro de ' + brl(B[11]) + '.');
    if (pk.hover >= 0) cruz(pk.hover);
    /* textos ligados ao gráfico */
    var o = pk.o, c12 = s.cli[11], tot = Math.round(s.tot), sub;
    var base = 'Com ' + dec(st.novos, st.novos % 1 ? 1 : 0) + ' ' + (st.novos === 1 ? 'cliente novo' : 'clientes novos') + ' por mês e ' + F.pct(st.churn) + ' de cancelamento, ';
    if (!tot) sub = base + 'chegamos a ' + dec(c12, 0) + ' clientes no mês 12, na mistura do cenário inicial.';
    else if (s.chega) sub = base + 'a carteira dos controles (' + tot + ' clientes) chega no mês ' + s.chega + '.';
    else sub = base + 'chegamos a ' + dec(c12, 0) + ' clientes no mês 12. A carteira dos controles (' + tot + ') fica para depois.';
    o.grafSub.textContent = sub;
    o.grafUn.textContent = acum ? 'R$ somados desde o mês 1' : 'R$ por mês';
    o.m12.innerHTML = '<div><span class="mono">Carteira no mês 12</span><b>' + dec(c12, 0) + ' clientes</b></div><div><span class="mono">Lucro no mês 12</span><b>' + brl(s.luc[11]) + '</b></div><div><span class="mono">Por sócio no mês 12</span><b>' + brl(s.luc[11] / Math.max(1, st.socios)) + '</b></div><div><span class="mono">Lucro somado em 12 meses</span><b>' + brl(s.lucAc[11]) + '</b></div>';
    o.tab.innerHTML = s.cli.map(function (c, i) { return '<tr><td>' + (i + 1) + '</td><td>' + dec(c, 0) + '</td><td>' + brl(s.rec[i]) + '</td><td>' + brl(s.luc[i]) + '</td><td>' + brl(s.lucAc[i]) + '</td></tr>'; }).join('');
  }
  function cruz(i) {
    var g = pk.geo, box = pk.o.chart, tip = pk.o.tip; if (!g || !box) return;
    var cr = box.querySelector('.ng-cross'); if (!cr) return;
    if (i < 0) { pk.hover = -1; cr.setAttribute('visibility', 'hidden'); tip.hidden = true; return; }
    pk.hover = i;
    var X = g.x(i), ln = cr.querySelector('line'), cs = cr.querySelectorAll('circle');
    ln.setAttribute('x1', X); ln.setAttribute('x2', X);
    cs[0].setAttribute('cx', X); cs[0].setAttribute('cy', g.y(g.A[i])); cs[1].setAttribute('cx', X); cs[1].setAttribute('cy', g.y(g.B[i]));
    cr.setAttribute('visibility', 'visible');
    tip.textContent = '';
    var h = document.createElement('span'); h.className = 'mono'; h.textContent = 'Mês ' + (i + 1) + ' · ' + dec(g.s.cli[i], 0) + ' clientes'; tip.appendChild(h);
    [['rec', g.A[i], g.acum ? 'receita somada' : 'receita'], ['luc', g.B[i], g.acum ? 'lucro somado' : 'lucro']].forEach(function (r) {
      var d = document.createElement('div'), k = document.createElement('i'), b = document.createElement('b'), t = document.createElement('span');
      k.className = 'ng-lk ng-lk-' + r[0]; b.textContent = brl(r[1]); t.textContent = r[2]; d.appendChild(k); d.appendChild(b); d.appendChild(t); tip.appendChild(d);
    });
    tip.hidden = false;
    var tw = tip.offsetWidth, left = X + 14; if (left + tw > g.W - 4) left = X - tw - 14;
    tip.style.left = Math.max(4, left) + 'px';
  }

  function pintaPacotes(anim) {
    var o = pk.o, r = calc(st), el = pk.el; if (!el) return;
    var fb = function (v) { return brl(v); };
    conta(o.mrr, r.mrr, fb, anim); conta(o.lucro, r.lucro, fb, anim); conta(o.socio, r.socio, fb, anim);
    conta(o.cvar, r.cvar, fb, anim); conta(o.fixo, r.fixo, fb, anim); conta(o.imp, r.imposto, fb, anim);
    conta(o.imoveis, r.imoveis, function (v) { return F.int(Math.round(v)); }, anim);
    conta(o.margem, r.margem, function (v) { return F.pct(v); }, anim);
    o.avLinha.textContent = r.avulso > 0 ? 'Mais ' + brl(r.avulso) + ' de avulsos: ' + brl(r.receita) + ' no mês.' : 'Sem vídeos avulsos neste cenário.';
    o.impPct.textContent = '(' + F.pct(st.imposto) + ')';
    /* ponto de equilíbrio: quantos clientes, na mistura atual, pagam o custo fixo */
    var mx = mistura(st), contrib = 0;
    planos.forEach(function (p) { contrib += mx.mix[p.id] * (p.preco * (1 - st.imposto / 100) - custoImovel(p, st) * p.imoveisMes * st.ocup / 100); });
    var eq = contrib > 0 ? Math.ceil(r.fixo / contrib) : 0;
    o.saiTot.textContent = brl(r.cvar + r.fixo + r.imposto) + ' no total.' + (eq ? ' O fixo se paga com ' + eq + (eq === 1 ? ' cliente.' : ' clientes.') : '');
    o.socioCap.textContent = st.socios > 1 ? 'por mês para cada um dos ' + st.socios + ' sócios' : 'por mês para o sócio';
    o.socios.textContent = st.socios;
    o.lucro.classList.toggle('ng-neg', r.lucro < 0); o.socio.parentNode.classList.toggle('ng-neg', r.lucro < 0);
    o.fxLucro.textContent = brl(r.lucro); o.fxSocio.textContent = brl(r.socio); o.fxMargem.textContent = F.pct(r.margem, 0);

    /* cada R$ 100 */
    var partes = [['var', 'Custo variável', r.cvar], ['fix', 'Custo fixo', r.fixo], ['imp', 'Imposto', r.imposto], ['luc', 'Lucro', Math.max(0, r.lucro)]];
    var saida = r.cvar + r.fixo + r.imposto, base = r.lucro >= 0 && r.receita > 0 ? r.receita : saida;
    var bw = o.cemBar.clientWidth || 600, bar = '', leg = '', desc = [];
    partes.forEach(function (p) {
      var pc = base > 0 ? p[2] / base * 100 : 0, cem = r.receita > 0 ? p[2] / r.receita * 100 : 0;
      if (p[0] === 'luc' && r.lucro < 0) cem = 0;
      var rot = 'R$\u00a0' + Number(cem).toLocaleString('pt-BR', { maximumFractionDigits: cem < 10 ? 1 : 0 });
      if (pc > 0.05) bar += '<span class="ng-c-' + p[0] + '" style="flex:' + pc.toFixed(3) + ' 1 0" title="' + esc(p[1]) + ': ' + rot + ' de cada R$ 100">' + (pc / 100 * bw > 62 ? '<b>' + rot + '</b>' : '') + '</span>';
      leg += '<span><i class="ng-sw ng-c-' + p[0] + '"></i>' + esc(p[1]) + ' <b>' + (r.receita > 0 ? rot : '—') + '</b></span>';
      desc.push(p[1] + ' ' + rot);
    });
    o.cemBar.innerHTML = bar || '<span class="ng-c-vazio" style="flex:1"></span>';
    o.cemBar.setAttribute('aria-label', 'De cada R$ 100 de receita: ' + desc.join(', ') + '.');
    o.cemLeg.innerHTML = leg;
    o.cemAviso.hidden = !(r.lucro < 0);
    if (r.lucro < 0) o.cemAviso.textContent = r.receita > 0 ? 'Saem R$\u00a0' + dec(saida / r.receita * 100, 0) + ' para cada R$\u00a0100 que entram' : 'Sem receita neste cenário';

    /* sliders, cartões dos pacotes e premissas */
    pacotes.forEach(function (p) {
      var card = el.querySelector('[data-pk="' + p.id + '"]'); if (!card) return;
      var mensal = p !== avulso, q = mensal ? st.n[p.id] || 0 : st.avulsos, inp = card.querySelector('input[type=range]'), out = card.querySelector('output');
      var qi = Math.round(q); if (document.activeElement !== inp || pk.raf) inp.value = qi;
      inp.style.setProperty('--p', (qi / inp.max * 100) + '%');
      out.innerHTML = '<b>' + qi + '</b> ' + (mensal ? (qi === 1 ? 'cliente' : 'clientes') : (qi === 1 ? 'vídeo por mês' : 'vídeos por mês'));
      var custo = custoImovel(p, st) * (mensal ? p.imoveisMes * st.ocup / 100 : 1), sobra = p.preco - custo;
      card.querySelector('[data-eco-c]').style.flex = Math.max(0.5, custo / p.preco * 100) + ' 1 0';
      card.querySelector('[data-eco-s]').style.flex = Math.max(0, sobra / p.preco * 100) + ' 1 0';
      card.querySelector('[data-eco-t]').innerHTML = 'Produzir custa <b>' + brl(custo, custo < 20 ? 2 : 0) + '</b> ' + (mensal ? 'por cliente' : 'por vídeo') + '. Sobram <b>' + brl(sobra, sobra < 20 ? 2 : 0) + '</b>.';
      card.classList.toggle('ng-pk-zero', qi === 0);
    });
    var oc = el.querySelector('#ng-ocup'); oc.style.setProperty('--p', ((st.ocup - 10) / 90 * 100) + '%');
    el.querySelector('[data-out="ocup"]').innerHTML = '<b>' + st.ocup + '%</b>';
    HB.$$('[data-gv]', el).forEach(function (b) { var g = G[b.dataset.gv]; if (g) b.textContent = brl(g[st.faixa], 2); });
    var gs = G[st.gpu], gp = G[G_PRE];
    if (gs) o.gpuDesc.textContent = gs.cenario + ': ' + gs.desc + '.' + (gp && st.gpu !== G_PRE ? ' Pacotes com avatar usam sempre o ' + gp.cenario + '.' : '');

    /* o que precisamos fazer */
    var s = serie(st), tot = Math.round(s.tot);
    conta(o.precisa, s.precisa, function (v) { return dec(v, v < 10 && v % 1 > 0.04 ? 1 : 0) + (v >= 1.95 || v === 0 ? ' clientes novos por mês' : ' cliente novo por mês'); }, anim);
    o.precisaT.textContent = tot ? 'para montar esta carteira de ' + tot + ' clientes em 12 meses, com ' + F.pct(st.churn) + ' de cancelamento.' : 'Sem planos mensais neste cenário, a venda é só de avulsos.';
    o.horas.textContent = r.imoveis > 0 ? (Math.round(r.hMin) === Math.round(r.hMax) ? Math.round(r.hMax) + ' h' : Math.round(r.hMin) + ' a ' + Math.round(r.hMax) + ' h') : '0 h';
    var esc0 = Math.max(INTEGRAL * 1.12, r.hMax * 1.08);
    o.medBar.style.left = (r.hMin / esc0 * 100) + '%'; o.medBar.style.width = Math.max(1.2, (r.hMax - r.hMin) / esc0 * 100) + '%';
    o.medMeio.style.left = (MEIO / esc0 * 100) + '%'; o.medInt.style.left = (INTEGRAL / esc0 * 100) + '%';
    var passa = r.hMax > MEIO, pessoas = r.hMax / INTEGRAL;
    o.horasAviso.className = 'pill' + (passa ? ' human' : '');
    o.horasAviso.textContent = passa ? (pessoas > 1 ? 'Pode pedir ' + dec(pessoas, 1) + ' pessoas em tempo integral' : 'Passa de uma pessoa em meio período (' + MEIO + ' h)') : 'Cabe em uma pessoa em meio período (' + MEIO + ' h)';
    o.horasAviso.parentNode.classList.toggle('ng-alerta', passa);
    o.gpus.textContent = r.gpus + (r.gpus === 1 ? ' GPU alugada' : ' GPUs alugadas');
    var ni = Math.round(r.imoveis), im = F.int(ni) + (ni === 1 ? ' imóvel por mês ocupa ' : ' imóveis por mês ocupam ');
    var pa = Math.round(r.gpuMin * 100), pb = Math.round(Math.min(100, r.gpuMax * 100)), oc = pb < 1 ? 'menos de 1%' : pa === pb ? 'cerca de ' + pb + '%' : 'de ' + pa + '% a ' + pb + '%';
    o.gpusT.textContent = r.imoveis > 0 ? (r.gpus <= 1 ? im + oc + ' do dia de uma placa. Ela desliga no resto.' : F.int(ni) + ' imóveis por mês passam do que uma placa faz em um dia (' + (CAP.gpuImoveisDia || '') + ' imóveis).') : 'Sem produção neste cenário.';
    grafico(anim === 'graf');
  }

  function pararDemo() { if (pk.raf) { cancelAnimationFrame(pk.raf); pk.raf = 0; planos.forEach(function (p) { st.n[p.id] = Math.round(st.n[p.id] || 0); }); st.avulsos = Math.round(st.avulsos); } }

  HB.register('pacotes', {
    mount: function (el) {
      pk.el = el; el.innerHTML = pacotesHTML(); el.classList.add('ng-v');
      HB.$$('[data-o]', el).forEach(function (n) { pk.o[n.dataset.o] = n; });
      el.addEventListener('input', function (e) {
        var k = e.target.dataset.k; if (!k) return; pararDemo();
        var v = num(e.target.value, 0);
        if (k.indexOf('n-') === 0) st.n[k.slice(2)] = Math.round(v);
        else if (k === 'avulsos') st.avulsos = Math.round(v);
        else if (k === 'ocup') st.ocup = clamp(Math.round(v), 10, 100);
        else if (k === 'imposto') st.imposto = clamp(v, 0, 40);
        else if (k === 'novos') st.novos = clamp(v, 0, 60);
        else if (k === 'churn') st.churn = clamp(v, 0, 50);
        pintaPacotes(false);
      });
      chips(el, '[data-set]', function (v, b) {
        pararDemo(); var k = b.parentNode.dataset.set;
        st[k] = k === 'gpu' ? parseInt(v, 10) : v; pintaPacotes(k === 'modo' ? 'graf' : true);
      });
      el.addEventListener('click', function (e) {
        var s = e.target.closest('[data-soc]');
        if (s) { pararDemo(); st.socios = clamp(st.socios + parseInt(s.dataset.soc, 10), 1, 6); pintaPacotes(true); return; }
        if (e.target.closest('[data-reset]')) {
          pararDemo(); planos.forEach(function (p) { st.n[p.id] = INI[p.id] || 0; });
          st.avulsos = INI_AV; st.ocup = 60; st.gpu = G_PAD; st.faixa = 'central'; st.fixo = 'realista'; st.imposto = 6; st.socios = 2; st.novos = 4; st.churn = 5;
          sincroniza(); pintaPacotes(true);
        }
      });
      /* leitura do gráfico: cursor, toque e teclado */
      var box = pk.o.chart;
      function idx(e) { var g = pk.geo, r = box.getBoundingClientRect(); return g ? clamp(Math.round((e.clientX - r.left - g.m.l) / g.pw * 11), 0, 11) : -1; }
      box.addEventListener('pointermove', function (e) { cruz(idx(e)); });
      box.addEventListener('pointerdown', function (e) { cruz(idx(e)); });
      box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && document.activeElement !== box) cruz(-1); });
      box.addEventListener('focus', function () { var tec = false; try { tec = box.matches(':focus-visible'); } catch (e) { } if (pk.hover < 0 && tec) cruz(11); });
      box.addEventListener('blur', function () { cruz(-1); });
      box.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); cruz(clamp((pk.hover < 0 ? 11 : pk.hover) + (e.key === 'ArrowLeft' ? -1 : 1), 0, 11)); }
        else if (e.key === 'Escape') cruz(-1);
      });
      if (window.ResizeObserver) new ResizeObserver(function () { if (!el.hidden) { grafico(false); } }).observe(box);
      else window.addEventListener('resize', function () { if (!el.hidden) grafico(false); });
      pintaPacotes(false);
    },
    show: function () {
      if (NG.novosDoFunil != null) { st.novos = clamp(NG.novosDoFunil, 0, 60); NG.novosDoFunil = null; sincroniza(); HB.toast('Meta de ' + dec(st.novos, 1) + ' clientes novos por mês aplicada'); }
      pintaPacotes(false);
    },
    demo: function () {
      var el = pk.el; if (!el) return;
      pararDemo();
      var s = serie(st), alvo = {}, de = {}, avAlvo = st.avulsos || INI_AV, tot = 0;
      planos.forEach(function (p) { alvo[p.id] = Math.min(MAXN[p.id] || 50, Math.round(s.n[11][p.id])); de[p.id] = s.n[0][p.id]; tot += alvo[p.id]; });
      function fim() {
        pk.raf = 0; planos.forEach(function (p) { st.n[p.id] = alvo[p.id]; }); st.avulsos = avAlvo;
        pintaPacotes('graf'); var r = calc(st);
        HB.toast('Mês 12: ' + tot + ' clientes e ' + brl(r.socio) + ' por sócio');
      }
      if (RM) { fim(); return; }
      var t0 = performance.now(), dur = 2600;
      (function passo(t) {
        var k = clamp((t - t0) / dur, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        planos.forEach(function (p) { st.n[p.id] = de[p.id] + (alvo[p.id] - de[p.id]) * e; });
        st.avulsos = avAlvo * (0.2 + 0.8 * e);
        pk.raf = 1; pintaPacotes(false);
        if (k < 1) pk.raf = requestAnimationFrame(passo); else fim();
      })(t0);
    }
  });
  function sincroniza() {
    var el = pk.el; if (!el) return;
    HB.$$('input[data-k]', el).forEach(function (i) {
      var k = i.dataset.k; if (k.indexOf('n-') === 0 || k === 'avulsos') return;
      if (st[k] != null) i.value = st[k];
    });
    HB.$$('[data-set]', el).forEach(function (g) { HB.$$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', String(String(st[g.dataset.set]) === b.dataset.v)); }); });
  }

  /* =====================================================================
     2. CRESCIMENTO
     ===================================================================== */
  var cor = D.corretor || {}, imv = D.imovel || {};
  var destaque = planos.filter(function (p) { return p.destaque; })[0] || planos[0] || {};
  var entregaMsg = ((D.conversa || []).filter(function (c) { return c.video; })[0] || {}).txt || 'Seu vídeo está pronto.';
  var primeiraMsg = ((D.conversa || [])[0] || {}).txt || '';
  var ETAPAS = [
    { n: 'Entrega', t: 'O vídeo aprovado chega ao corretor', p: 'Cada pedido termina com o vídeo no WhatsApp do cliente, com o CRECI dele na tela.', quem: 'm',
      cena: function () { return '<div class="ng-cena ng-cena-zap"><div class="ng-bolha"><div class="media ng-mini-v">' + clipe('sala') + '<em>' + esc(cor.creci || '') + '</em></div><p>' + esc(entregaMsg) + '</p></div></div>'; } },
    { n: 'Antes e depois', t: 'A mesma produção vira o nosso post', p: 'Com a autorização de portfólio marcada, a entrega já sai com a versão foto ao lado do vídeo. Não produzimos nada a mais.', quem: 'm',
      cena: function () { return '<div class="ng-cena media">' + par('sala') + '</div>'; } },
    { n: 'Audiência', t: 'Corretores mostram para corretores', p: 'É o tipo de vídeo que se envia para o sócio e para o grupo da imobiliária. Quem segue um corretor quase sempre é corretor.', quem: 'm',
      cena: function () { return '<div class="ng-cena ng-cena-post"><div class="ng-post-h"><i>AR</i><i>H</i><span><b>anaribeiroimoveis</b> e <b>habitese</b></span></div><div class="media">' + foto('varanda', 'Varanda do imóvel de exemplo') + '<em class="pill">Conteúdo de IA</em></div></div>'; } },
    { n: 'Conversa', t: 'O corretor chama no WhatsApp', p: 'Quem inicia a conversa é ele, pelo anúncio de clique ou pelo link do perfil. A gente responde.', quem: 'h',
      cena: function () { return '<div class="ng-cena ng-cena-chat"><p class="ng-b-in">' + esc(primeiraMsg) + '</p><p class="ng-b-out">Oi! Pode mandar as fotos do imóvel.</p></div>'; } },
    { n: 'Cliente', t: 'Ele fecha um pacote e manda as fotos', p: 'Cada cliente novo traz mais imóveis, e cada imóvel é mais uma entrega para mostrar.', quem: 'h',
      cena: function () { return '<div class="ng-cena ng-cena-pk"><span class="mono">Pacote ' + esc(destaque.nome || '') + '</span><b>' + brl(destaque.preco || 0) + '</b><span>' + esc(destaque.unidade || '') + ' · até ' + (destaque.imoveisMes || 0) + ' imóveis</span><div class="ng-fotos">' + (D.ambientes || []).slice(0, 4).map(function (a) { return '<span class="media">' + foto(a.id, a.nome) + '</span>'; }).join('') + '</div></div>'; } }
  ];
  var gw = { el: null, i: 0, timer: 0, pausa: 0 };
  function volanteHTML() {
    var cx = 300, cy = 232, R = 150, pts = [], arcs = '', nos = '';
    for (var i = 0; i < 5; i++) { var a = (-90 + 72 * i) * Math.PI / 180; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
    function pt(g) { var a = g * Math.PI / 180; return (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1); }
    for (i = 0; i < 5; i++) { var a0 = -90 + 72 * i + 15, a1 = -90 + 72 * (i + 1) - 17; arcs += '<path class="ng-arc" data-arc="' + i + '" d="M' + pt(a0) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(a1) + '" marker-end="url(#ng-fw-seta)"/>'; }
    var lado = ['c', 'd', 'b', 'b', 'e'];
    ETAPAS.forEach(function (e, j) {
      nos += '<button type="button" class="ng-no ng-no-' + lado[j] + (e.quem === 'h' ? ' ng-no-h' : '') + '" data-et="' + j + '" style="left:' + (pts[j][0] / 600 * 100).toFixed(2) + '%;top:' + (pts[j][1] / 460 * 100).toFixed(2) + '%" aria-label="Etapa ' + (j + 1) + ': ' + esc(e.n) + '"><i>' + (j + 1) + '</i><span>' + esc(e.n) + '</span></button>';
    });
    return '<div class="ng-fw"><svg viewBox="0 0 600 460" aria-hidden="true"><defs><marker id="ng-fw-seta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8 5 1 8.5" fill="none" stroke="context-stroke" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' +
      '<circle class="ng-fw-trilho" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>' + arcs + '</svg>' + nos +
      '<span class="ng-fw-volta mono">mais entregas</span>' +
      '<div class="ng-fw-centro"><span class="mono" data-fw="k"></span><b data-fw="n"></b></div></div>';
  }
  function etapa(i, manual) {
    var el = gw.el; if (!el) return; gw.i = (i + 5) % 5;
    var e = ETAPAS[gw.i];
    HB.$$('.ng-no', el).forEach(function (b, j) { b.classList.toggle('on', j === gw.i); b.setAttribute('aria-pressed', String(j === gw.i)); });
    HB.$$('.ng-arc', el).forEach(function (a, j) { a.classList.toggle('on', j === gw.i); });
    el.querySelector('[data-fw="k"]').textContent = 'Etapa ' + (gw.i + 1) + ' de 5';
    el.querySelector('[data-fw="n"]').textContent = e.n;
    var d = el.querySelector('.ng-fw-det');
    d.innerHTML = '<div class="ng-fw-txt"><span class="pill ' + (e.quem === 'h' ? 'human' : 'accent') + '"><i class="dot"></i>' + (e.quem === 'h' ? 'O corretor decide' : 'A máquina faz') + '</span><h3>' + esc(e.t) + '</h3><p>' + esc(e.p) + '</p>' +
      (gw.i === 4 ? '<p class="ng-fw-laco">' + I.seta + ' Volta para a etapa 1 com mais entregas.</p>' : '') + '</div>' + e.cena();
    if (manual) gw.pausa = Date.now() + 9000;
  }
  function gira(on) {
    clearInterval(gw.timer); gw.timer = 0;
    if (on && !RM) gw.timer = setInterval(function () { if (Date.now() > gw.pausa && HB.current() === 'crescimento') etapa(gw.i + 1); }, 3200);
  }

  var SEMANA = [
    { d: 'Seg', f: 'Antes e depois', t: 'As fotos do anúncio e o vídeo pronto, lado a lado.', v: function () { return par('sala'); } },
    { d: 'Ter', f: 'Bastidor da fila', t: 'Fotos entrando, vídeo saindo, tempo no relógio.', v: function () {
      return '<div class="ng-t-fila">' + (D.pedidos || []).slice(0, 3).map(function (p, i) { var a = (D.ambientes || [])[i + 1] || {}; return '<div><span class="media">' + foto(a.id, '') + '</span><span><b>#' + p.id + '</b><i style="--w:' + [86, 52, 68][i] + '%"></i></span><em>' + p.min + ' min</em></div>'; }).join('') + '</div>';
    } },
    { d: 'Qua', f: 'Dica para corretor', t: 'A regra explicada em 20 segundos. Mostra que a gente conhece o ofício.', v: function () { return '<div class="ng-t-dica media">' + foto('fachada', '') + '<div><b>Seu Reels tem o CRECI falado?</b><span>' + esc(cor.creci || '') + '</span></div></div>'; } },
    { d: 'Qui', f: 'Página no Google', t: 'A página do imóvel aparecendo na busca do bairro.', v: function () {
      return '<div class="ng-t-goo"><span>' + esc(cor.dominio || '') + ' › imoveis</span><b>' + esc(imv.titulo || '') + '</b><p>' + esc(imv.descricao || '') + '</p></div>';
    } },
    { d: 'Sex', f: 'Antes e depois', t: 'Outro ambiente, outro gancho nos dois primeiros segundos.', v: function () { return par('varanda'); } },
    { d: 'Sáb', f: 'Repostagem do vencedor', t: 'O post com melhor resultado em 48 horas volta ao ar.', v: function () {
      var l = ((D.placar || {}).linhas || []).slice().sort(function (a, b) { return b[1] - a[1]; })[0];
      return '<div class="ng-t-venc media">' + clipe('cozinha') + '<span class="pill accent">Vencedor em 48 h</span>' + (l ? '<em><b>' + F.int(l[1]) + '</b> visualizações · ' + esc(l[0]) + '</em>' : '') + '</div>';
    } },
    { d: 'Dom', f: 'Oferta', t: 'Convite direto, com botão para o WhatsApp.', v: function () {
      return '<div class="ng-t-of media">' + foto('quarto', '') + '<div><b>Mande as fotos de um imóvel</b><span>' + (avulso ? esc(avulso.nome) + ' por ' + brl(avulso.preco) : '') + '</span><i>' + I.zap + ' ' + esc((D.anuncio || {}).cta || 'Enviar mensagem') + '</i></div></div>';
    } }
  ];
  var CANAIS = [
    { n: 'Anúncio de clique para WhatsApp', papel: 'Traz corretor novo em volume previsível.', regra: 'Entra no lugar do disparo frio. A conversa só começa quando o corretor clica.',
      v: function () { return '<div class="ng-cn-ad"><div class="ng-cn-troca"><s>Disparo frio</s>' + I.seta + '<b>Anúncio de clique</b></div><div class="ng-ad"><div class="ng-ad-h"><i>H</i><span><b>Habitese</b><small>Patrocinado</small></span></div><div class="media">' + par('cozinha') + '</div><div class="ng-ad-f"><span>Suas fotos viram vídeo</span><i>' + I.zap + ' ' + esc((D.anuncio || {}).cta || 'Enviar mensagem') + '</i></div></div></div>'; } },
    { n: 'Colaboração com corretores', papel: 'Empresta o alcance de quem já fala com corretores.', regra: 'Convite opcional, com desconto na entrega seguinte. Nunca é condição do serviço.',
      v: function () { return '<div class="ng-cn-col"><div class="ng-post-h"><i>AR</i><i>H</i><span><b>anaribeiroimoveis</b> e <b>habitese</b></span></div><div class="media">' + clipe('quarto') + '<em>' + esc(cor.creci || '') + '</em></div></div>'; } },
    { n: 'Programa de indicação', papel: 'Cliente satisfeito traz o colega da imobiliária.', regra: 'Pedimos na hora da entrega aprovada. O corretor encaminha o link; nós não escrevemos para a lista dele.',
      v: function () { return '<div class="ng-cn-ind"><div class="ng-cupom"><span class="mono">Quem indica</span><b>ganha 1 vídeo</b></div><div class="ng-cupom ng-cupom2"><span class="mono">Quem chega</span><b>desconto no primeiro</b></div><code>link de indicação da Ana</code></div>'; } },
    { n: 'Assinatura "feito com Habitese"', papel: 'Cada vídeo publicado e cada site no ar divulgam a marca.', regra: 'No fim do vídeo e no rodapé do site, como opção com desconto. No TikTok, o post feito pela API sai sem a assinatura.',
      v: function () { return '<div class="ng-cn-ass"><div class="media">' + foto('varanda', '') + '<span><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 8.2 8 3l6 5.2V14H9.6v-3.6H6.4V14H2z" fill="currentColor"/></svg> feito com Habitese</span></div><div class="ng-rod"><span>' + esc(cor.marca || '') + ' · ' + esc(cor.creci || '') + '</span><b>Site feito com Habitese</b></div></div>'; } }
  ];
  var fn = NG.funil = NG.funil || { posts: 5, conv: 1, fech: 20 };
  function pintaFunil() {
    var el = gw.el; if (!el) return;
    var pm = fn.posts * 52 / 12, cv = pm * fn.conv, cl = cv * fn.fech / 100, mx = Math.max(pm, cv, cl, 0.01);
    var rows = [['Posts por mês', pm, 'm', dec(fn.posts, 0) + ' por semana'], ['Conversas no WhatsApp', cv, 'h', dec(fn.conv, 1) + ' por post'], ['Clientes novos por mês', cl, 'h', F.pct(fn.fech) + ' das conversas']];
    el.querySelector('[data-fu="bars"]').innerHTML = rows.map(function (r) {
      return '<div class="ng-fu-r"><span>' + r[0] + '<small>' + r[3] + '</small></span><div><i class="ng-fu-' + r[2] + '" style="width:' + Math.max(1.5, r[1] / mx * 100) + '%"></i></div><b>' + dec(r[1], r[1] < 10 ? 1 : 0) + '</b></div>';
    }).join('');
    var b = el.querySelector('[data-fu="levar"]'); b.dataset.n = cl.toFixed(1);
    b.innerHTML = 'Simular ' + dec(cl, 1) + ' clientes por mês ' + I.seta;
  }
  HB.register('crescimento', {
    mount: function (el) {
      gw.el = el; el.classList.add('ng-v'); midia(el, 'crescimento');
      var args = (D.argumentos || []).map(function (a) {
        return '<a class="ng-arg" href="' + esc(a[3]) + '" target="_blank" rel="noopener"><b>' + esc(a[0]) + '</b><span>' + esc(a[1]) + '</span><small>' + esc(a[2]) + ' ' + I.ext + '</small></a>';
      }).join('');
      var sem = SEMANA.map(function (s) { return '<article class="ng-dia"><header><b>' + s.d + '</b><span>' + esc(s.f) + '</span></header><div class="ng-tile">' + s.v() + '</div><p>' + esc(s.t) + '</p></article>'; }).join('');
      var can = CANAIS.map(function (c, i) { return '<article class="ng-cn"><div class="ng-cn-v">' + c.v() + '</div><div class="ng-cn-t"><span class="mono">Canal ' + (i + 1) + '</span><h3>' + esc(c.n) + '</h3><p>' + esc(c.papel) + '</p><p class="ng-regra"><b>Regra de uso</b>' + esc(c.regra) + '</p></div></article>'; }).join('');
      var cx = D.crescimentoExtra || {};
      var c6 = (cx.ciclo6 || []).map(function (et) {
        return '<article class="ng-c6-card"><span class="ng-c6-n">' + esc(et.n) + '</span><h3>' + esc(et.titulo) + '</h3><p>' + esc(et.desc) + '</p></article>';
      }).join('');
      var marcas = (cx.marcas || []).map(function (m) {
        return '<article class="ng-marca' + (m.destaque ? ' ng-marca-dest' : '') + '"><div class="ng-marca-h"><h3>' + esc(m.nome) + '</h3><span class="pill ' + (m.destaque ? 'accent' : '') + '">' + esc(m.papel) + '</span></div>' +
          '<p>' + esc(m.foco) + '</p><span class="mono ng-marca-f">' + esc(m.frequencia) + '</span></article>';
      }).join('');
      el.innerHTML = '<header class="view-head ng-head"><div><h1>Como crescemos as nossas redes</h1><p class="lead">Cada entrega aprovada vira conteúdo nosso. O mesmo motor alimenta 4 marcas próprias com placar de 48 h e anúncio só no vídeo validado.</p></div></header>' +
        '<section class="ng-fw-wrap" aria-label="Volante de crescimento">' + volanteHTML() + '<div class="ng-fw-det" aria-live="polite"></div></section>' +
        '<section class="ng-args" aria-label="Números do mercado, com fonte">' + args + '</section>' +
        (c6 ? '<section aria-label="Ciclo de 6 etapas"><div class="ng-sec-h"><h2>Ciclo de 6 etapas (orgânico + pago só no validado)</h2><p>Primeiro provamos organicamente nas 3 redes. Só depois do placar de 48 horas repostamos o vencedor e montamos o anúncio em rascunho.</p></div><div class="ng-c6">' + c6 + '</div></section>' : '') +
        (marcas ? '<section aria-label="Quatro marcas no mesmo motor"><div class="ng-sec-h"><h2>4 marcas rodando sobre a mesma fábrica</h2><p>Os clientes da Habitese pagam 100% do servidor fixo e do volume de GPU; as outras três marcas usam o mesmo motor a custo marginal mínimo.</p></div><div class="ng-marcas">' + marcas + '</div></section>' : '') +
        '<section aria-label="Semana modelo"><div class="ng-sec-h"><h2>Semana modelo</h2><p>Sete posts, seis formatos, tudo feito com o que a produção já entrega. Sai no Instagram, no TikTok e no YouTube.</p></div><div class="ng-sem">' + sem + '</div></section>' +
        '<section aria-label="Canais de aquisição"><div class="ng-sec-h"><h2>De onde vem o cliente</h2><p>Quatro canais, cada um com um papel e uma regra que não se quebra.</p></div><div class="ng-cns">' + can + '</div></section>' +
        '<section class="card ng-fu" aria-label="Meta de crescimento"><div class="ng-fu-a"><h2>Meta simples</h2><p>Posts viram conversas, conversas viram clientes. Mexa nas taxas.</p>' +
        '<label><span>Posts por semana</span><input type="number" data-fk="posts" min="0" max="30" step="1" value="' + fn.posts + '" inputmode="numeric"></label>' +
        '<label><span>Conversas por post <em class="pill">hipótese</em></span><input type="number" data-fk="conv" min="0" max="20" step="0.1" value="' + fn.conv + '" inputmode="decimal"></label>' +
        '<label><span>Conversas que fecham <em class="pill">hipótese</em></span><span class="ng-inp"><input type="number" data-fk="fech" min="0" max="100" step="1" value="' + fn.fech + '" inputmode="decimal"><i>%</i></span></label></div>' +
        '<div class="ng-fu-b"><div data-fu="bars"></div><button class="btn" type="button" data-fu="levar"></button><small>As duas taxas são hipóteses nossas. Só os primeiros 30 dias de posts dizem o número real.</small></div></section>' +
        '<p class="mono ng-rodape">Ana Ribeiro, o CRECI, os pedidos e o placar são fictícios. Fachada e living trazem mídia real gerada no Google Flow (80 créditos PRO + R$ 0 FFmpeg).</p>';
      el.addEventListener('click', function (e) {
        var n = e.target.closest('[data-et]'); if (n) { etapa(parseInt(n.dataset.et, 10), true); return; }
        var b = e.target.closest('[data-fu="levar"]'); if (b) { NG.novosDoFunil = num(b.dataset.n, 0); HB.go('pacotes'); }
      });
      el.addEventListener('input', function (e) { var k = e.target.dataset.fk; if (!k) return; fn[k] = clamp(num(e.target.value, 0), 0, k === 'fech' ? 100 : 30); pintaFunil(); });
      var w = el.querySelector('.ng-fw-wrap');
      w.addEventListener('pointerenter', function () { gw.pausa = Date.now() + 60000; });
      w.addEventListener('pointerleave', function () { gw.pausa = Date.now() + 1500; });
      etapa(0); pintaFunil();
    },
    show: function () { gira(true); },
    demo: function () { if (!gw.el) return; gw.pausa = 0; etapa(0); if (RM) return; var k = 0; clearInterval(gw.timer); gw.timer = setInterval(function () { k++; etapa(gw.i + 1); if (k >= 5) gira(true); }, 1300); }
  });
  HB.on('route', function (r) { if (r !== 'crescimento') gira(false); });

  /* =====================================================================
     3. FERRAMENTAS
     ===================================================================== */
  var FE = D.ferramentas || [];
  var NOS_FN = {
    wa: ['WhatsApp e mídia paga'], ent: ['WhatsApp e mídia paga', 'Armazenamento de mídia'], fila: ['Fila e orquestração', 'Roteiro, copy e seleção', 'Servidor sem GPU (VPS)'],
    wan: ['Foto para vídeo (I2V)', 'Quality Gate (imóveis)', 'GPU sob demanda'], av: ['Avatar falante (10+ min)', 'Avatar fallback / leve', 'GPU sob demanda'], voz: ['Narração e clonagem PT-BR', 'Crédito GPU gratuito', 'GPU sob demanda'],
    mont: ['Montagem e templates', 'Transcrição e cortes 9:16', 'Servidor sem GPU (VPS)', 'Armazenamento de mídia'], aprov: ['Quality Gate (imóveis)', 'Fila e orquestração'], site: ['Site SEO e analytics', 'Armazenamento de mídia'], redes: ['Publicação oficial'], anun: ['WhatsApp e mídia paga']
  };
  var ORDEM = ['wa', 'fila', 'wan', 'av', 'voz', 'mont', 'aprov', 'site', 'redes', 'anun', 'ent'];
  function diagrama(alto) {
    var L = alto ? {
      vb: [360, 700],
      z: [['srv', 8, 82, 196, 520, 'Servidor sem GPU', 'Hetzner CX32 · ~R$ 41/mês'], ['gpu', 212, 82, 140, 262, 'GPU sob demanda', 'RunPod + Modal · 0 ociosa']],
      n: { wa: [16, 10, 328, 50, 'WhatsApp do corretor', 'fotos e ficha do imóvel'], fila: [20, 136, 172, 56, 'Fila', 'FastAPI + Postgres'], wan: [222, 136, 120, 56, 'Wan 2.2', 'I2V + Fun Camera'], av: [222, 204, 120, 56, 'LongCat 1.6', 'avatar 10+ min'], voz: [222, 272, 120, 56, 'Voz PT-BR', 'Qwen3 · Kokoro'],
        mont: [20, 272, 172, 56, 'Montagem', 'FFmpeg + HyperFrames'], aprov: [20, 356, 172, 56, 'Quality Gate + 1 pessoa', 'DINOv2 + aprovação'], site: [20, 440, 172, 40, 'Site Astro (R$ 0)', ''], redes: [20, 488, 172, 40, 'APIs oficiais + selo IA', ''], anun: [20, 536, 172, 40, 'Meta v27 · Google PAUSED', ''], ent: [16, 632, 328, 50, 'Entrega no WhatsApp', 'vídeo R2, página e posts'] },
      e: ['M168 60V130', 'M192 164H216', 'M222 300H198', 'M106 192V266', 'M106 328V350', 'M106 412V434', 'M106 576V626'],
      t: [[226, 362, 'Escala a zero;'], [226, 377, 'teto R$ 500/mês']]
    } : {
      vb: [1108, 436],
      z: [['srv', 176, 30, 802, 192, 'Servidor sem GPU (Hetzner CX32 · ~R$ 41/mês)', 'FastAPI + PostgreSQL SKIP LOCKED · sem Redis no MVP'], ['gpu', 176, 268, 428, 150, 'GPU sob demanda (RunPod + Modal)', 'escala a zero · cobrança por segundo', 1]],
      n: { wa: [14, 108, 134, 68, 'WhatsApp', 'fotos e ficha'], fila: [200, 108, 140, 68, 'Fila', 'FastAPI + Postgres'], mont: [432, 108, 150, 68, 'Montagem', 'FFmpeg, HyperFrames'], aprov: [614, 108, 150, 68, 'Quality Gate', 'DINOv2 + 1 pessoa'],
        site: [796, 66, 166, 42, 'Site Astro (R$ 0)', ''], redes: [796, 121, 166, 42, 'APIs oficiais + IA', ''], anun: [796, 176, 166, 42, 'Ads PAUSED (HOUSING)', ''], ent: [1000, 108, 100, 68, 'Entrega', 'no WhatsApp'],
        wan: [200, 284, 124, 68, 'Wan 2.2', 'I2V + Fun Camera'], av: [336, 284, 124, 68, 'LongCat 1.6', 'avatar 10+ min'], voz: [472, 284, 116, 68, 'Voz PT-BR', 'Qwen3 · Kokoro'] },
      e: ['M148 142H194', 'M262 176V278', 'M510 284V182', 'M340 142H426', 'M582 142H608', 'M764 142H790', 'M962 142H994'],
      t: [[636, 322, 'RunPod Serverless (por segundo) + Modal (US$ 30/mês grátis).'], [636, 342, 'Teto de R$ 500/mês (~300 vídeos) · trava R$ 25/lote.'], [272, 250, 'fotos'], [520, 250, 'clipes e áudio']]
    };
    var id = alto ? 'a' : 'l', s = '<svg class="ng-dg ng-dg-' + id + '" viewBox="0 0 ' + L.vb[0] + ' ' + L.vb[1] + '" role="img" aria-label="Arquitetura: o pedido entra pelo WhatsApp, passa pela fila no servidor, usa a GPU alugada para vídeo, avatar e voz, volta para a montagem, espera a aprovação humana, publica em site, redes e anúncios e é entregue no WhatsApp.">' +
      '<defs><marker id="ng-dg-s' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1.5 8.5 5 1 8.5z" fill="context-stroke"/></marker></defs>';
    L.z.forEach(function (z) {
      s += '<rect class="ng-z ng-z-' + z[0] + '" x="' + z[1] + '" y="' + z[2] + '" width="' + z[3] + '" height="' + z[4] + '" rx="16"/><text class="ng-z-t" x="' + (z[1] + 14) + '" y="' + (z[7] ? z[2] + z[4] - 16 : z[2] + 22) + '">' + z[5] + (alto ? '' : ' · ' + z[6]) + '</text>' + (alto ? '<text class="ng-z-s" x="' + (z[1] + 14) + '" y="' + (z[2] + 38) + '">' + z[6] + '</text>' : '');
    });
    L.e.forEach(function (d) { s += '<path class="ng-e" d="' + d + '" marker-end="url(#ng-dg-s' + id + ')"/>'; });
    (L.t || []).forEach(function (t) { s += '<text class="ng-z-s" x="' + t[0] + '" y="' + t[1] + '">' + t[2] + '</text>'; });
    Object.keys(L.n).forEach(function (k) {
      var n = L.n[k], hum = k === 'aprov', sub = n[5];
      s += '<g class="ng-nd' + (hum ? ' ng-nd-h' : '') + (k === 'wan' || k === 'av' || k === 'voz' ? ' ng-nd-g' : '') + '" data-no="' + k + '" tabindex="0" role="button" aria-label="' + esc(n[4]) + ': ver ferramentas">' +
        '<rect x="' + n[0] + '" y="' + n[1] + '" width="' + n[2] + '" height="' + n[3] + '" rx="12"/>' +
        '<text class="ng-nd-t" x="' + (n[0] + 14) + '" y="' + (n[1] + (sub ? n[3] / 2 - 3 : n[3] / 2 + 5)) + '">' + n[4] + '</text>' +
        (sub ? '<text class="ng-nd-s" x="' + (n[0] + 14) + '" y="' + (n[1] + n[3] / 2 + 15) + '">' + sub + '</text>' : '') + '</g>';
    });
    return s + '</svg>';
  }
  var fe = { el: null, filtro: 'todas', hit: null };
  function estrelas(n) { return n >= 1000 ? dec(n / 1000, n >= 100000 ? 0 : 1) + ' mil' : F.int(n); }
  function pintaTabela() {
    var el = fe.el; if (!el) return;
    var mx = Math.max.apply(null, FE.map(function (f) { return f[6] || 1; }));
    var linhas = FE.filter(function (f) { return fe.filtro === 'todas' || f[2] === fe.filtro; });
    el.querySelector('[data-fe="corpo"]').innerHTML = linhas.map(function (f) {
      var hit = fe.hit && fe.hit.indexOf(f[0]) >= 0, gr = f[2] === 'gratis';
      return '<tr' + (hit ? ' class="ng-hit"' : '') + '><td data-l="Função">' + esc(f[0]) + '</td>' +
        '<td data-l="Ferramenta" class="ng-fe-n">' + (f[5] ? '<a href="' + esc(f[5]) + '" target="_blank" rel="noopener">' + esc(f[1]) + ' ' + I.ext + '</a>' : '<span>' + esc(f[1]) + '</span>') + '</td>' +
        '<td data-l="' + (gr ? 'Licença' : 'Custo') + '"><span class="pill ' + (gr ? 'accent' : 'sky') + '">' + (gr ? 'Gratuita' : 'Paga') + '</span> <span class="ng-fe-c">' + esc(f[3]) + '</span></td>' +
        '<td data-l="GitHub" class="ng-fe-s">' + (f[6] ? '<span>' + I.star + ' ' + estrelas(f[6]) + '</span><i style="--w:' + Math.max(4, Math.log(f[6]) / Math.log(mx) * 100).toFixed(0) + '%"></i>' : '') + '</td>' +
        '<td data-l="Observação" class="ng-fe-o">' + esc(f[4]) + '</td></tr>';
    }).join('');
  }
  HB.register('ferramentas', {
    mount: function (el) {
      fe.el = el; el.classList.add('ng-v');
      var gr = FE.filter(function (f) { return f[2] === 'gratis'; }).length, pg = FE.length - gr, real = FX.realista || 0, it = FX.itens || [];
      var usd = (D.cambio || {}).usd || 0, gh = (C.gpuHora || []).map(function (g) { return { n: g[0], t: g[1], v: num((String(g[1]).match(/\d+[.,]\d+/) || [0])[0], 0) }; });
      var gmx = Math.max.apply(null, gh.map(function (g) { return g.v; }).concat([0.01]));
      var pad = G[G_PAD], og = C.orcamentoGpu || {};
      var vetos = (D.vetoedTools || []).map(function (v) {
        return '<article class="ng-veto"><div class="ng-veto-h"><h3>' + esc(v.nome) + '</h3><span class="pill crit">' + esc(v.risco) + '</span></div>' +
          '<p>' + esc(v.motivo) + '</p><div class="ng-veto-ok"><span>Substituído por</span><b>' + esc(v.substituto) + '</b></div></article>';
      }).join('');
      el.innerHTML = '<header class="view-head ng-head"><div><h1>Ferramentas gratuitas, pagas e vetadas</h1><p class="lead">Stack real da Fase 0 (01/12/2026): código aberto comercialmente livre no núcleo; pagamos apenas VPS sem GPU, GPU por segundo, R2 e LLM comercial.</p></div></header>' +
        '<section class="ng-fe-top"><div class="ng-fe-k"><b>' + gr + ' <small>de ' + FE.length + '</small></b><span>ferramentas são gratuitas, com licença comercial verificada (MIT / Apache 2.0 / BSD)</span></div>' +
        '<div class="ng-fe-k ng-fe-k2"><b>' + brl(real) + ' <small>por mês</small></b><span>de base mensal realista (Hetzner CX32 ~R$ 41 + Volume RunPod R$ 59 + R2/LLM R$ 16 + testes)</span>' +
        '<div class="ng-fx-bar" role="img" aria-label="' + esc(it.map(function (i) { return i[0] + ' ' + brl(i[1]); }).join(', ')) + '">' + it.map(function (i, k) { return '<i class="ng-fx-' + k + '" style="flex:' + i[1] + ' 1 0" title="' + esc(i[0]) + ': ' + brl(i[1]) + '"></i>'; }).join('') + '</div>' +
        '<div class="ng-fx-leg">' + it.map(function (i, k) { return '<span><i class="ng-sw ng-fx-' + k + '"></i>' + esc(i[0]) + ' <b>' + brl(i[1]) + '</b></span>'; }).join('') + '</div></div></section>' +
        '<section class="card ng-arq" aria-label="Arquitetura"><div class="ng-sec-h ng-sec-h2"><h2>Como as peças se ligam</h2><div class="row"><span class="ng-leg-i"><i class="ng-sw ng-sw-m"></i>a máquina faz</span><span class="ng-leg-i"><i class="ng-sw ng-sw-h"></i>uma pessoa aprova</span><button class="btn ghost sm" type="button" data-demo="ferramentas">' + I.play + ' Seguir um pedido</button></div></div>' +
        diagrama(false) + diagrama(true) + '<p class="ng-cap">Toque em uma peça para ver as ferramentas reais dela na tabela abaixo.</p></section>' +
        '<section aria-label="Tabela de ferramentas"><div class="ng-sec-h ng-sec-h2"><h2>O que usamos em cada função</h2><div class="chips ng-chips" data-fe="filtro" role="group" aria-label="Filtrar ferramentas">' +
        '<button type="button" data-v="todas" aria-pressed="true">Todas <b>' + FE.length + '</b></button><button type="button" data-v="gratis" aria-pressed="false">Gratuitas <b>' + gr + '</b></button><button type="button" data-v="paga" aria-pressed="false">Pagas sob demanda <b>' + pg + '</b></button></div></div>' +
        '<div class="tw ng-fe-tw"><table class="ng-fe-t"><thead><tr><th>Função</th><th>Ferramenta</th><th>Licença ou custo</th><th>GitHub</th><th>Observação</th></tr></thead><tbody data-fe="corpo"></tbody></table></div></section>' +
        (vetos ? '<section class="ng-veto-sec" aria-label="Ferramentas vetadas"><div class="ng-sec-h ng-sec-h2"><div><h2>O que vetamos para proteger o negócio</h2><p>Auditoria jurídica e financeira da Fase 0: nenhuma ferramenta sem licença, não comercial, AGPL embutida ou com risco de banimento entra em produção.</p></div><span class="pill crit">' + (D.vetoedTools || []).length + ' bloqueios ativos</span></div><div class="ng-vetos">' + vetos + '</div></section>' : '') +
        '<section class="card ng-gpu" aria-label="GPUs e preços"><div class="ng-gpu-a"><h2>GPU sob demanda (RunPod + Modal)</h2><p>Aluguel cobrado por segundo, escala a zero sem pedido e egress R$ 0. ' + (pad ? 'No cenário ' + esc(pad.cenario) + ', estimamos <b>' + brl(pad.central, 2) + '</b> de GPU por imóvel (de ' + brl(pad.min, 2) + ' a ' + brl(pad.max, 2) + ').' : '') + ' Teto mensal: <b>' + brl(og.tetoMesBrl || 500) + '</b> (~' + (og.volumeAlvoMes || 300) + ' vídeos), trava <b>' + brl(og.travaLoteBrl || 25) + '/lote</b> e <b>US$ ' + (og.modalFreeUsd || 30) + '/mês grátis</b> no Modal Starter.</p></div>' +
        '<div class="ng-gpu-b">' + gh.map(function (g) { return '<div class="ng-gp"><span>' + esc(g.n) + '</span><div><i style="width:' + (g.v / gmx * 100).toFixed(1) + '%"></i></div><b>' + esc(g.t.replace(/\s*por hora/i, '')) + '</b><small>' + (usd ? brl(g.v * usd, 2) + ' por hora' : '') + '</small></div>'; }).join('') + '</div></section>' +
        '<p class="mono ng-rodape">Licenças e tarifas verificadas em páginas oficiais em ' + esc((D.cambio || {}).data || '') + ' (US$ 1 = ' + brl(usd, 2) + ' · €1 = ' + brl((D.cambio || {}).eur || 6, 2) + '). <span class="est" title="Tempos reais por vídeo serão medidos na Fase 1.">Tempos de GPU são estimativas</span> a medir na Fase 1.</p>';
      chips(el, '[data-fe="filtro"]', function (v) { fe.filtro = v; fe.hit = null; pintaTabela(); });
      function abre(g) {
        var k = g.dataset.no; fe.hit = NOS_FN[k] || null; fe.filtro = 'todas';
        HB.$$('[data-fe="filtro"] button', el).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === 'todas')); });
        HB.$$('.ng-nd', el).forEach(function (n) { n.classList.toggle('sel', n.dataset.no === k); });
        pintaTabela();
        var h = el.querySelector('tr.ng-hit'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
      }
      el.addEventListener('click', function (e) { var g = e.target.closest('[data-no]'); if (g) abre(g); });
      el.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('[data-no]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abre(g); } });
      pintaTabela();
    },
    demo: function () {
      var el = fe.el; if (!el) return; clearInterval(fe.t); var i = 0;
      function acende() { HB.$$('.ng-nd', el).forEach(function (n) { n.classList.toggle('on', n.dataset.no === ORDEM[i]); }); }
      if (RM) return;
      acende(); fe.t = setInterval(function () { i++; if (i >= ORDEM.length) { clearInterval(fe.t); HB.$$('.ng-nd', el).forEach(function (n) { n.classList.remove('on'); }); return; } acende(); }, 620);
    }
  });

  /* =====================================================================
     4. ROTEIRO E RISCOS
     ===================================================================== */
  /* data.js tem duas chaves "roteiro"; a que vale no navegador é a lista de fases. */
  var FASES = Array.isArray(D.roteiro) ? D.roteiro : (D.fases || D.roteiroFases || []);
  var COLS = 11; /* agora + 8 semanas + 2 de "depois" */
  function semanas(q) {
    if (/agora/i.test(q)) return { a: 0, b: 1 };
    var m = /semanas?\s+(\d+)(?:\s*(?:e|a)\s*(\d+))?/i.exec(q);
    if (m) { var a = parseInt(m[1], 10), b = parseInt(m[2] || m[1], 10); return { a: a, b: b + 1 }; }
    return { a: 9, b: 11, cond: true };
  }
  function prazo(s) {
    var m = String(s).match(/\d+/g) || [], k = /dia/i.test(s) ? (/[uú]te/i.test(s) ? 1 / 5 : 1 / 7) : 1;
    var a = num(m[0], 0) * k, b = num(m[1], num(m[0], 0)) * k;
    return { min: a, max: b, aberto: /ou mais/i.test(s), zero: !m.length };
  }
  function telaDaFase(f) {
    var t = f.fase || '';
    if (/whatsapp/i.test(t)) return 'pedido'; if (/site/i.test(t)) return 'corretor'; if (/post|distribui/i.test(t)) return 'redes';
    if (/an[uú]ncio/i.test(t)) return 'anuncios'; if (/revis|multi-marca/i.test(t)) return 'crescimento'; if (/piloto|v[ií]deo/i.test(t)) return 'producao';
    if (/modelo|benchmark/i.test(t)) return 'ferramentas'; return '';
  }
  function cenaRegra(t) {
    if (/creci/i.test(t)) return '<div class="media ng-rg-m">' + foto('sala', 'Quadro do vídeo de exemplo') + '<span class="ng-rg-creci">' + esc(cor.nome || '') + ' · ' + esc(cor.creci || '') + '</span></div>';
    if (/propriet/i.test(t)) return '<div class="ng-rg-c"><span class="ng-rg-ok">' + I.check + '</span><div><b>Autorização do proprietário</b><small>registrada no PostgreSQL por imóvel, com data</small></div></div>';
    if (/alterad/i.test(t)) { var c = (D.conferencia || []).filter(function (x) { return x[2] !== 'ok'; })[0] || (D.conferencia || [])[0] || ['cozinha', 0, '']; return '<div class="media ng-rg-m">' + par(c[0]) + '<span class="ng-rg-creci">DINOv2 + LPIPS + SSIM · ' + dec(c[1], 2) + ' (' + esc(c[2]) + ')</span></div>'; }
    if (/rosto|voz/i.test(t)) return '<div class="ng-rg-c"><span class="ng-rg-tg on"><i></i></span><div><b>Consentimento ' + esc((D.complianceMeta || {}).consentId || 'CONSENT-HAB-2026-001') + '</b><small>específico, destacado e revogável para avatar e voz</small></div></div>';
    if (/r[oó]tulo|ia\b/i.test(t)) return '<div class="media ng-rg-m">' + foto('varanda', 'Quadro do vídeo de exemplo') + '<span class="pill ng-rg-ia">is_ai_generated · is_aigc · containsSyntheticMedia</span></div>';
    if (/pausad/i.test(t)) return '<div class="ng-rg-c"><span class="ng-rg-tg"><i></i></span><div><b>Meta v27.0 (HOUSING) & Google Ads · PAUSED</b><small>nasce pausado · só o cliente ativa e paga</small></div></div>';
    if (/whatsapp/i.test(t)) return '<div class="ng-rg-c ng-cena-chat"><p class="ng-b-in">' + esc(primeiraMsg) + '</p><small>API oficial · a primeira mensagem é sempre do cliente.</small></div>';
    return '<div class="ng-rg-c"><span class="ng-rg-ok">' + I.check + '</span></div>';
  }
  var rt = { el: null, regra: 0 };
  var dz = HB.state.decisoes = HB.state.decisoes || {};
  function decisoes() {
    var precos = pacotes.map(function (p) { return brl(p.preco); }), r = calc(st);
    return [
      { k: 'preco', q: 'Fechamos os preços em ' + precos.slice(0, -1).join(', ') + ' e ' + precos[precos.length - 1] + '?', c: 'São os valores sugeridos pela pesquisa de concorrentes. No simulador, este cenário dá margem de ' + F.pct(r.margem, 0) + '.', op: ['Sim, esses', 'Quero subir', 'Quero baixar'], go: ['pacotes', 'Abrir o simulador'] },
      { k: 'revisor', q: 'Quem revisa os vídeos nas primeiras semanas?', c: 'Nenhum vídeo sai sem aprovação. No cenário do simulador são de ' + Math.round(r.hMin) + ' a ' + Math.round(r.hMax) + ' horas por mês.', op: ['Marcos', 'O sócio', 'Revezamos por semana'], go: ['producao', 'Ver a tela de aprovação'] },
      { k: 'pacote', q: 'Com qual pacote começamos a vender?', c: (FASES[1] ? 'O ' + FASES[1].fase.toLowerCase() + ' fica pronto primeiro (' + FASES[1].quando.toLowerCase() + '). ' : '') + 'Site, avatar e anúncios entram depois.', op: pacotes.map(function (p) { return p.nome; }), go: ['site', 'Ver os pacotes no site'] }
    ];
  }
  function pintaDecisoes() {
    var el = rt.el; if (!el) return; var ds = decisoes(), feitas = 0;
    el.querySelector('[data-rt="dec"]').innerHTML = ds.map(function (d, i) {
      if (dz[d.k]) feitas++;
      return '<article class="ng-dc' + (dz[d.k] ? ' ok' : '') + '"><span class="ng-dc-n">' + (i + 1) + '</span><h3>' + esc(d.q) + '</h3><p>' + esc(d.c) + '</p>' +
        '<div class="chips ng-chips ng-dc-op" role="group" aria-label="' + esc(d.q) + '">' + d.op.map(function (o) { return '<button type="button" data-dk="' + d.k + '" data-v="' + esc(o) + '" aria-pressed="' + (dz[d.k] === o) + '">' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<button class="ng-lnk" type="button" data-go="' + d.go[0] + '">' + d.go[1] + ' ' + I.seta + '</button></article>';
    }).join('');
    var b = el.querySelector('[data-rt="copiar"]'); b.disabled = !feitas;
    el.querySelector('[data-rt="status"]').textContent = feitas ? feitas + ' de ' + ds.length + ' respondidas nesta sessão' : 'Marque as respostas e copie para mandar no WhatsApp';
  }
  HB.register('roteiro', {
    mount: function (el) {
      rt.el = el; el.classList.add('ng-v'); midia(el, 'roteiro');
      var cab = '<div class="ng-gt-cab" aria-hidden="true"><span></span><div>' + ['Agora', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'].map(function (t) { return '<i>' + t + '</i>'; }).join('') + '<i class="ng-gt-dep">Depois</i></div></div>';
      var fases = FASES.map(function (f) {
        var s = semanas(f.quando || ''), go = telaDaFase(f), agora = f.status === 'agora';
        return '<div class="ng-gt-r ng-st-' + esc(f.status || 'depois') + '"><div class="ng-gt-l"><b>' + esc(f.fase) + '</b>' + (agora ? ' <span class="pill accent live"><i class="dot"></i>Estamos aqui</span>' : '') + '<small>' + esc(f.txt) + '</small>' + (go ? '<button class="ng-lnk" type="button" data-go="' + go + '">Ver a tela ' + I.seta + '</button>' : '') + '</div>' +
          '<div class="ng-gt-t"><span class="ng-bar' + (s.cond ? ' ng-bar-c' : '') + '" style="left:' + (s.a / COLS * 100).toFixed(2) + '%;width:' + ((s.b - s.a) / COLS * 100).toFixed(2) + '%"><em>' + esc(f.quando) + '</em></span></div></div>';
      }).join('');
      var esperas = (D.prazosApi || []).map(function (p) {
        var z = prazo(p[1]), w1 = z.min / COLS * 100, w2 = (z.max - z.min) / COLS * 100, ini = 1 / COLS * 100;
        var bar = z.zero ? '<span class="ng-esp ng-esp-0" style="left:' + ini / 2 + '%"></span>' : '<span class="ng-esp" style="left:' + ini.toFixed(2) + '%;width:' + w1.toFixed(2) + '%"></span>' + (w2 > 0 ? '<span class="ng-esp ng-esp-x" style="left:' + (ini + w1).toFixed(2) + '%;width:' + w2.toFixed(2) + '%"></span>' : '') + (z.aberto ? '<span class="ng-esp ng-esp-a" style="left:' + (ini + w1).toFixed(2) + '%;width:' + (2 / COLS * 100).toFixed(2) + '%"></span>' : '');
        return '<div class="ng-gt-r ng-gt-e"><div class="ng-gt-l"><b>' + esc(p[0]) + '</b> <span class="pill ' + (z.zero ? 'accent' : 'sky') + '">' + esc(p[1]) + '</span><small>' + esc(p[2]) + '</small></div><div class="ng-gt-t">' + bar + '</div></div>';
      }).join('');
      var selos = (D.regras || []).map(function (r, i) { return '<button type="button" class="ng-selo" data-rg="' + i + '" aria-pressed="' + (i === 0) + '">' + I.selo + '<span><b>' + esc(r[0]) + '</b><small>' + esc(r[2]) + '</small></span></button>'; }).join('');
      var cm = D.complianceMeta || {}, og = C.orcamentoGpu || {};
      var comp = '<section class="card ng-comp" aria-label="Compliance técnico e financeiro">' +
        '<div class="ng-sec-h ng-sec-h2"><div><h2>Compliance técnico oficial (01/12/2026)</h2><p>Parâmetros exatos verificados nas documentações oficiais de anúncios, redes sociais, LGPD e controle de custos.</p></div><span class="pill accent">Auditado na Fase 0</span></div>' +
        '<div class="ng-comp-grid">' +
        '<div class="ng-comp-box"><span class="mono">Anúncios sempre em PAUSED</span>' +
        (cm.anuncios || []).map(function (a) { return '<div class="ng-comp-row"><b>' + esc(a.plataforma) + '</b><code>' + esc(a.parametros) + '</code><small>' + esc(a.regra) + '</small></div>'; }).join('') + '</div>' +
        '<div class="ng-comp-box"><span class="mono">Selos obrigatórios de IA nas 3 redes</span>' +
        (cm.selosIA || []).map(function (s) { return '<div class="ng-comp-row"><b>' + esc(s.rede) + '</b><code>' + esc(s.flag) + '</code><small>' + esc(s.api) + '</small></div>'; }).join('') + '</div>' +
        '<div class="ng-comp-box"><span class="mono">Consentimento & trava financeira</span>' +
        '<div class="ng-comp-row"><b>Autorização de rosto e voz</b><code>' + esc(cm.consentId || 'CONSENT-HAB-2026-001') + '</code><small>Sem consent_id ativo no PostgreSQL, o avatar e a clonagem de voz não entram na fila.</small></div>' +
        '<div class="ng-comp-row"><b>Orçamento GPU e disjuntor</b><code>' + brl(og.tetoMesBrl || 500) + '/mês · trava ' + brl(og.travaLoteBrl || 25) + '/lote · 80% / 95%</code><small>~' + (og.volumeAlvoDia || 10) + ' vídeos/dia (' + (og.volumeAlvoMes || 300) + '/mês). Demo atual: ' + esc(og.demoReal || '') + '.</small></div>' +
        '</div></div></section>';
      el.innerHTML = '<header class="view-head ng-head"><div><h1>Roteiro e riscos</h1><p class="lead">O que construímos primeiro, o que depende das plataformas, o compliance técnico real e as três decisões que são nossas.</p></div></header>' +
        '<section class="card ng-gt" aria-label="Linha do tempo"><div class="ng-sec-h"><h2>A ordem de construção</h2><p>Cada fase só começa quando a anterior entrega. As semanas contam a partir do fim do benchmark da Fase 1.</p></div>' + cab + fases +
        '<div class="ng-gt-sep"><h3>Prazos que não dependem de nós</h3><p>Barras contadas a partir do dia do pedido. Pedimos tudo agora para o tempo correr junto com a construção.</p></div>' + esperas + '</section>' +
        '<section aria-label="Regras do produto"><div class="ng-sec-h"><h2>Regras que já vêm no produto</h2><p>Cada uma tem base legal ou técnica verificada e funciona como argumento de venda para o corretor.</p></div>' +
        '<div class="ng-rg"><div class="ng-selos">' + selos + '</div><div class="ng-rg-det" data-rt="regra" aria-live="polite"></div></div></section>' +
        comp +
        '<section class="ng-dcs" aria-label="Decisões dos sócios"><div class="ng-sec-h"><h2>Três decisões para tomar agora</h2><p>O resto do plano anda sem a gente. Estas três só nós dois resolvemos.</p></div>' +
        '<div class="ng-dc-g" data-rt="dec"></div><div class="row ng-dc-f"><button class="btn human" type="button" data-rt="copiar" disabled>Copiar respostas</button><span class="ng-cap" data-rt="status"></span></div></section>' +
        '<p class="mono ng-rodape">Prazos e parâmetros de API confirmados em páginas oficiais em ' + esc((D.cambio || {}).data || '01/12/2026') + '. Ana Ribeiro e o CRECI são fictícios.</p>';
      function regra(i, toque) {
        rt.regra = i; var r = (D.regras || [])[i]; if (!r) return;
        HB.$$('.ng-selo', el).forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
        var det = el.querySelector('[data-rt="regra"]');
        det.innerHTML = cenaRegra(r[0]) + '<div class="ng-rg-tx"><span class="mono">' + esc(r[2]) + '</span><h3>' + esc(r[0]) + '</h3><p>' + esc(r[1]) + '</p></div>';
        if (toque) { var q = det.getBoundingClientRect(); if (q.bottom > window.innerHeight || q.top < 60) det.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
      }
      el.addEventListener('click', function (e) {
        var s = e.target.closest('[data-rg]'); if (s) { regra(parseInt(s.dataset.rg, 10), true); return; }
        var d = e.target.closest('[data-dk]'); if (d) { dz[d.dataset.dk] = dz[d.dataset.dk] === d.dataset.v ? null : d.dataset.v; pintaDecisoes(); return; }
        if (e.target.closest('[data-rt="copiar"]')) {
          var txt = 'Decisões Habitese\n' + decisoes().map(function (x, i) { return (i + 1) + '. ' + x.q + ' ' + (dz[x.k] || 'a decidir'); }).join('\n');
          var ok = function () { HB.toast('Respostas copiadas'); }, falha = function () { HB.toast('Não deu para copiar aqui. Anote as respostas marcadas.'); };
          try { navigator.clipboard.writeText(txt).then(ok, falha); } catch (err) { falha(); }
        }
      });
      regra(0); pintaDecisoes();
    },
    show: function () { pintaDecisoes(); },
    demo: function () { var el = rt.el; if (!el || RM) return; var g = el.querySelector('.ng-gt'); g.classList.remove('ng-run'); void g.offsetWidth; g.classList.add('ng-run'); }
  });
})();
