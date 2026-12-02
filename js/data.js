/* Habitese v2 — fonte única de dados da demonstração. Módulos leem de HB.data e não repetem números.
   Origem: auditoria oficial da Fase 0 em 01/12/2026 (docs/estudo.md, docs/licencas.md, docs/custos.md).
   Separação rigorosa: licenças, versões e tarifas foram confirmadas em páginas oficiais em 01/12/2026;
   tempos de GPU, custos por vídeo e receitas são estimativas/projeções (marcadas em `estimativa`) a medir na Fase 1. */
window.HB_DATA = {
  marca: { nome: 'Habitese', slogan: 'Marketing imobiliário a partir das fotos', prazo: 'em até 8 horas' },
  cambio: { usd: 5.58, eur: 6.00, data: '01/12/2026', fonte: 'Ref. oficial 01/12/2026 (Fase 0)' },

  /* Corretora e imóvel fictícios, usados em todas as telas. */
  corretor: { nome: 'Ana Ribeiro', marca: 'Ana Ribeiro Imóveis', creci: 'CRECI-RJ 00000-F', cidade: 'Rio de Janeiro', dominio: 'anaribeiroimoveis.com.br', whatsapp: '(21) 90000-0000', consentId: 'CONSENT-HAB-2026-001', ficticio: true },
  imovel: {
    titulo: 'Apartamento 3 quartos com varanda na Tijuca', tipo: 'Apartamento', bairro: 'Tijuca', cidade: 'Rio de Janeiro', uf: 'RJ',
    area: 92, quartos: 3, suites: 1, banheiros: 2, vagas: 1, preco: 780000, condominio: 980, iptu: 210,
    diferenciais: ['Varanda com vista livre', 'Sol da manhã', 'A 300 m do metrô', 'Portaria 24 h'],
    slug: 'apartamento-3-quartos-tijuca',
    descricao: 'Apartamento de 92 m² com sala integrada à varanda, cozinha com ilha, suíte e dois quartos. A 300 metros do metrô, em rua arborizada da Tijuca.'
  },
  /* Arquivos em assets/. Fachada e sala trazem mídia real do Google Flow; demais ambientes ilustram o fluxo completo. */
  ambientes: [
    { id: 'fachada', nome: 'Fachada', legenda: 'Fachada real · tomada cinematográfica' },
    { id: 'sala', nome: 'Sala', legenda: 'Living integrado com luz natural' },
    { id: 'cozinha', nome: 'Cozinha', legenda: 'Cozinha com ilha' },
    { id: 'quarto', nome: 'Suíte', legenda: 'Suíte com armários' },
    { id: 'banheiro', nome: 'Banheiro', legenda: 'Banheiro com box de vidro' },
    { id: 'varanda', nome: 'Varanda', legenda: 'Varanda com vista livre' }
  ],
  assets: { foto: 'foto-{id}.jpg', thumb: 'thumb-{id}.jpg', clip: 'clip-{id}.mp4', clipPoster: 'clip-{id}-poster.jpg', tour: 'tour.mp4', tourPoster: 'tour-poster.jpg', tourWide: 'tour-wide.mp4', tourWidePoster: 'tour-wide-poster.jpg', manifest: 'manifest.json' },

  /* Metadados reais das 5 demonstrações em vídeo (Google Flow Veo 3.1 - Fast + FFmpeg) e 6 fotos reais. */
  realDemos: {
    resumoGasto: '80 créditos do Google Flow PRO (Veo 3.1 - Fast) + R$ 0,00 em edição FFmpeg',
    creditosFlow: 80,
    motorFlow: 'Google Flow PRO (Veo 3.1 - Fast)',
    custoEdicaoBrl: 0,
    dataProducao: '01/12/2026',
    videos: [
      {
        id: 'explicativo',
        arquivo: 'habitese-explicativo.mp4',
        vertical: 'habitese-explicativo.mp4',
        poster: 'casa-1-fachada.jpg',
        titulo: 'Vídeo explicativo da Habitese',
        badge: 'Áudio PT-BR · Pitch completo',
        comSom: true,
        motor: 'Google Flow PRO (Veo 3.1 - Fast) + montagem FFmpeg',
        custoReal: 'Parte dos 80 créditos do Flow PRO + R$ 0,00 em FFmpeg',
        compliance: 'Selo de conteúdo de IA ligado · sem alteração enganosa',
        descricao: 'Apresenta a proposta da Habitese combinando imagens reais, narração em português e edição automatizada.',
        fotos: ['casa-1-fachada.jpg', 'casa-2-living.jpg']
      },
      {
        id: 'casa-tour',
        arquivo: 'casa-tour-flow.mp4',
        vertical: 'tour.mp4',
        poster: 'casa-1-fachada.jpg',
        titulo: 'Fotos da casa → Tour cinematográfico',
        badge: 'Imóvel real · I2V 16:9 e 9:16',
        comSom: false,
        motor: 'Google Flow PRO (Veo 3.1 - Fast) · produção futura via Wan 2.2 I2V + Fun Camera',
        custoReal: '20 créditos no Flow PRO (em produção: estimativa R$ 0,31–R$ 0,89 via Wan 2.2)',
        compliance: 'Quality Gate DINOv2 + LPIPS + SSIM preserva paredes, móveis e fachada',
        descricao: 'Transforma fotos estáticas de fachada e living integrado em movimento suave de câmera sem deformar a arquitetura.',
        fotos: ['casa-1-fachada.jpg', 'casa-2-living.jpg']
      },
      {
        id: 'loteamento',
        arquivo: 'loteamento-flow.mp4',
        vertical: 'loteamento-vertical.mp4',
        poster: 'loteamento-poster.jpg',
        titulo: 'Terreno vazio → Loteamento pronto',
        badge: 'Time-lapse · 3 etapas reais',
        comSom: false,
        motor: 'Google Flow PRO (Veo 3.1 - Fast) · produção futura via Wan 2.2 InP (FLF2V)',
        custoReal: '20 créditos no Flow PRO (primeiro e último frame controlados)',
        compliance: 'Identificado como simulação visual de empreendimento com selo de IA',
        descricao: 'Sequência evolutiva mostrando terreno limpo, obra de infraestrutura e loteamento pronto com ruas e paisagismo.',
        fotos: ['loteamento-1-terreno.jpg', 'loteamento-2-obra.jpg', 'loteamento-3-pronto.jpg']
      },
      {
        id: 'apresentadora',
        arquivo: 'apresentadora-habitese-flow.mp4',
        vertical: 'apresentadora-vertical.mp4',
        poster: 'apresentadora-poster.jpg',
        titulo: 'Apresentadora virtual em PT-BR',
        badge: 'Áudio PT-BR · Avatar sintético',
        comSom: true,
        motor: 'Google Flow PRO (Veo 3.1 - Fast) · produção futura via LongCat-Video-Avatar 1.6 (MIT)',
        custoReal: '20 créditos no Flow PRO (em produção: estimativa ~R$ 1,33 em L40S)',
        compliance: 'Consentimento obrigatório CONSENT-HAB-2026-001 · Avatar 100% sintético (Regra #2)',
        descricao: 'Apresentadora falando em português do Brasil com sincronia labial natural para abrir e fechar tours de imóveis.',
        fotos: ['avatar-apresentadora.jpg']
      },
      {
        id: 'kenburns',
        arquivo: 'tour-fotos-kenburns.mp4',
        vertical: 'tour-fotos-kenburns.mp4',
        poster: 'casa-2-living.jpg',
        titulo: 'Modo econômico CPU (FFmpeg Ken Burns)',
        badge: 'R$ 0 GPU · 100% fidelidade',
        comSom: false,
        motor: 'FFmpeg determinístico na VPS (CPU pura, sem GPU)',
        custoReal: 'R$ 0,00 de GPU · render local em segundos',
        compliance: 'Fallback automático do Quality Gate quando a cena exige 0% de risco geométrico',
        descricao: 'Movimento suave de zoom/pan diretamente sobre as fotos reais: custo zero de GPU e fidelidade arquitetônica absoluta.',
        fotos: ['casa-1-fachada.jpg', 'casa-2-living.jpg']
      }
    ],
    fotos: [
      { id: 'casa-1-fachada', arquivo: 'casa-1-fachada.jpg', titulo: 'Casa — Fachada contemporânea', grupo: 'casa', legenda: 'Foto real de entrada para o tour cinematográfico e o modo econômico.' },
      { id: 'casa-2-living', arquivo: 'casa-2-living.jpg', titulo: 'Casa — Living integrado', grupo: 'casa', legenda: 'Interior amplo com iluminação natural preservado pelo Quality Gate.' },
      { id: 'loteamento-1-terreno', arquivo: 'loteamento-1-terreno.jpg', titulo: 'Loteamento — 1. Terreno vazio', grupo: 'loteamento', legenda: 'Etapa inicial antes da abertura de vias e terraplanagem.' },
      { id: 'loteamento-2-obra', arquivo: 'loteamento-2-obra.jpg', titulo: 'Loteamento — 2. Obra em andamento', grupo: 'loteamento', legenda: 'Etapa intermediária com drenagem, guias e pavimentação.' },
      { id: 'loteamento-3-pronto', arquivo: 'loteamento-3-pronto.jpg', titulo: 'Loteamento — 3. Empreendimento pronto', grupo: 'loteamento', legenda: 'Etapa final urbanizada com ruas, lotes demarcados e áreas verdes.' },
      { id: 'avatar-apresentadora', arquivo: 'avatar-apresentadora.jpg', titulo: 'Apresentadora — Foto-base sintética', grupo: 'avatar', legenda: 'Avatar 100% sintético vinculado ao registro CONSENT-HAB-2026-001.' }
    ]
  },

  /* Preços sugeridos pela pesquisa de concorrentes; a decisão é dos sócios. */
  pacotes: [
    { id: 'avulso', nome: 'Vídeo avulso', preco: 97, unidade: 'por imóvel', imoveisMes: 1, custoVar: 1.5, resumo: 'Um imóvel, um vídeo pronto para postar.',
      itens: ['Vídeo tour vertical e horizontal (Wan 2.2 + FFmpeg)', 'Narração PT-BR e legenda sincronizada (WhisperX)', 'Quality Gate anti-alucinação (DINOv2 + LPIPS + SSIM)', 'Entrega pelo WhatsApp após revisão humana'],
      agentes: ['recepcao', 'roteiro', 'voz', 'video', 'editor', 'conferencia', 'entrega'] },
    { id: 'essencial', nome: 'Essencial', preco: 247, unidade: 'por mês', imoveisMes: 10, custoVar: 1.8, resumo: 'Site SEO a R$ 0 e até 10 imóveis por mês em vídeo.',
      itens: ['Tudo do vídeo avulso, em até 10 imóveis por mês', 'Site do corretor em Astro + Cloudflare Pages (R$ 0/mês)', 'Página de cada imóvel com Schema RealEstateListing', 'Vídeo embutido e botão de WhatsApp rastreado'],
      agentes: ['recepcao', 'roteiro', 'voz', 'video', 'editor', 'conferencia', 'site', 'entrega'] },
    { id: 'profissional', nome: 'Profissional', preco: 497, unidade: 'por mês', imoveisMes: 20, custoVar: 3.6, destaque: true, resumo: 'Apresentador em vídeo e posts oficiais com placar de 48 h.',
      itens: ['Tudo do Essencial, em até 20 imóveis por mês', 'Avatar apresentador (LongCat 1.6) com consentimento', 'Posts via APIs oficiais com selo de IA obrigatório', 'Placar de 48 horas + repostagem do vídeo vencedor'],
      agentes: ['recepcao', 'roteiro', 'voz', 'video', 'avatar', 'editor', 'conferencia', 'site', 'redes', 'entrega'] },
    { id: 'imobiliaria', nome: 'Imobiliária', preco: 1497, unidade: 'por mês', imoveisMes: 60, custoVar: 3.6, resumo: 'A operação completa para a equipe, com anúncios em rascunho PAUSED.',
      itens: ['Tudo do Profissional, em até 60 imóveis por mês', 'Campanhas Meta v27.0 (HOUSING) e Google Ads em PAUSED', 'Vários corretores na mesma conta com CRECI individual', 'Relatório mensal e tráfego só nos vídeos validados'],
      agentes: ['recepcao', 'roteiro', 'voz', 'video', 'avatar', 'editor', 'conferencia', 'site', 'redes', 'anuncios', 'entrega'] }
  ],
  implantacao: { preco: 997, regra: 'Implantação do site, sem custo no plano anual.' },
  ancora: {
    texto: 'Contratar tudo separado custa de R$ 3.000 a R$ 3.900 por mês.',
    itens: [['Site de corretor', 'R$ 70 a R$ 250 por mês'], ['Vídeo de imóvel com captação', 'R$ 90 a R$ 99 por imóvel'], ['Social media', 'a partir de R$ 1.500 por mês'], ['Gestão de tráfego', 'R$ 980 a R$ 1.100 por mês'], ['Concorrente direto de vídeo', 'a partir de R$ 2.100 por mês por 6 vídeos, em 48 h']],
    fonte: 'Levantamento de preços públicos em dez/2026 + custos oficiais validados na Fase 0.'
  },

  /* Custos (docs/custos.md — 01/12/2026). Tarifas confirmadas em páginas oficiais; tempos de GPU são estimativas a medir na Fase 1. */
  custos: {
    estimativa: true,
    orcamentoGpu: {
      tetoMesBrl: 500,
      tetoMesUsd: 89.60,
      volumeAlvoDia: 10,
      volumeAlvoMes: 300,
      travaLoteBrl: 25,
      alertaPct: 80,
      alertaBrl: 400,
      pausaPct: 95,
      pausaBrl: 475,
      modalFreeUsd: 30,
      demoReal: '80 créditos do Google Flow PRO (Veo 3.1 - Fast) + R$ 0,00 em edição FFmpeg'
    },
    gpuPorImovel: [
      { cenario: 'Econômico', desc: 'Tour híbrido: 3 clipes Wan 2.2 + fotos Ken Burns (FFmpeg CPU) + Kokoro-82M R$ 0', min: 0.31, central: 0.65, max: 0.89 },
      { cenario: 'Padrão', desc: '6 a 8 clipes Wan 2.2 I2V + Fun Camera em RTX 4090 / A40 + Qwen3-TTS', min: 0.90, central: 1.47, max: 3.20 },
      { cenario: 'Premium', desc: 'Tour completo + Avatar LongCat 1.6 / InfiniteTalk (45–60 s) em L40S 48 GB', min: 1.80, central: 3.10, max: 6.50 }
    ],
    fixosMes: {
      minimo: 116,
      realista: 280,
      alto: 557,
      itens: [
        ['Hetzner CX32 (VPS sem GPU)', 41],
        ['Volume RunPod (150 GB pesos)', 59],
        ['Cloudflare R2 + LLM comercial', 16],
        ['GPU p/ testes e cold start', 164]
      ]
    },
    gpuHora: [
      ['NVIDIA L4 24 GB (TTS / WhisperX)', 'US$ 0,78 por hora'],
      ['RTX 4090 24 GB (I2V / Avatar quant.)', 'US$ 1,10 por hora'],
      ['NVIDIA A40 48 GB (I2V / Avatar 14B)', 'US$ 1,22 por hora'],
      ['NVIDIA L40S 48 GB (Avatar rápido)', 'US$ 1,89 por hora']
    ],
    capacidade: { gpuImoveisDia: '28 a 46', revisaoVideoHora: '12 a 20', revisaoCompletoHora: '4 a 8' },
    incertezas: [
      'Confirmado em 01/12/2026: tarifas oficiais de RunPod Flex, Modal Starter (US$ 30/mês grátis), Hetzner CX32 (€6,80/mês), Cloudflare R2 (egress R$ 0) e Groq/DeepSeek.',
      'A medir na Fase 1: segundos reais de inferência por clipe (Wan 2.2) e por minuto de avatar (LongCat 1.6 vs. InfiniteTalk vs. EchoMimicV3).',
      'Processar em lote diário dilui o cold start e mantém ~10 vídeos/dia (300/mês) dentro do teto de R$ 500/mês de GPU, com trava prática de R$ 25/lote e disjuntor em 80% (alerta) e 95% (pausa).',
      'Impostos, pró-labore, revisão humana e verba de aquisição não entram no custo variável de GPU.'
    ]
  },

  agentes: [
    { id: 'recepcao', nome: 'Recepção', curto: 'Recebe fotos e dados e abre o pedido', humano: false, ferramenta: 'API oficial do WhatsApp + FastAPI/PostgreSQL', custo: 'Centavos por conversa', tempo: '1 min',
      faz: 'Conversa com o corretor no WhatsApp, recebe as fotos e a ficha, confere CRECI, autorização do proprietário e consent_id e enfileira via PostgreSQL SKIP LOCKED.', entra: 'Mensagens do cliente', sai: 'Pedido completo na fila' },
    { id: 'roteiro', nome: 'Roteirista', curto: 'Escreve narração, legendas e hashtags', humano: false, ferramenta: 'Groq / DeepSeek / OpenRouter (Zero Data Retention)', custo: 'R$ 2 a R$ 10/mês (~300 vídeos)', tempo: '20 s',
      faz: 'Transforma a ficha em roteiro de 30 segundos, legenda nativa para cada rede, título SEO e hashtags. Inclui o número do CRECI sem treinar modelos nos dados do cliente.', entra: 'Ficha do imóvel', sai: 'Roteiro e textos' },
    { id: 'voz', nome: 'Voz', curto: 'Grava a narração em português', humano: false, ferramenta: 'Qwen3-TTS (Apache 2.0) · Kokoro-82M (CPU R$ 0)', custo: 'R$ 0 em CPU ou GPU grátis no Modal Starter', tempo: '30 s',
      faz: 'Gera a narração PT-BR em CPU sem custo de GPU (Kokoro-82M) ou com voz clonada via Qwen3-TTS apenas quando há consentimento CONSENT-HAB-2026-001 registrado.', entra: 'Roteiro', sai: 'Áudio de 30 segundos' },
    { id: 'video', nome: 'Vídeo', curto: 'Transforma cada foto em um clipe', humano: false, ferramenta: 'Wan 2.2 I2V + Fun Camera (Apache 2.0) em GPU RunPod', custo: 'R$ 0,31 a R$ 1,47 por imóvel (GPU)', tempo: '10 a 25 min',
      faz: 'Cada foto vira um clipe de 3 a 5 segundos com movimento controlado de câmera (pan/zoom/tilt). Não pode criar móveis nem alterar o imóvel; fachada pode usar Ken Burns CPU a R$ 0.', entra: 'Fotos', sai: 'Um clipe por foto' },
    { id: 'avatar', nome: 'Avatar', curto: 'Cria o apresentador do imóvel', humano: false, ferramenta: 'LongCat-Video-Avatar 1.6 (MIT) · InfiniteTalk · EchoMimicV3', custo: 'Maior custo de GPU (~R$ 1,33/vídeo)', tempo: '10 a 30 min',
      faz: 'Gera o apresentador em 9:16 ou 16:9 (suporta 10+ min no LongCat 1.6; MuseTalk 1.5 p/ vídeo gravado). Só roda com consent_id ativo no PostgreSQL.', entra: 'Foto do apresentador e narração', sai: 'Vídeo do apresentador' },
    { id: 'editor', nome: 'Editor', curto: 'Monta o vídeo final', humano: false, ferramenta: 'FFmpeg + HyperFrames v0.10.1 (Apache 2.0) + WhisperX', custo: 'Sem GPU (roda na VPS Hetzner)', tempo: '2 min',
      faz: 'Junta clipes, narração, legenda sincronizada palavra por palavra (WhisperX/whisper.cpp), marca do corretor e CRECI. Exporta 9:16, 1:1 e 16:9 sem pagar taxa de Remotion.', entra: 'Clipes, áudio e identidade', sai: 'Vídeo em três formatos' },
    { id: 'conferencia', nome: 'Conferência', curto: 'Barra clipes que alteram o imóvel', humano: true, ferramenta: 'Quality Gate (DINOv2 + LPIPS + SSIM) e 1 pessoa', custo: 'Sem GPU extra · 1 clique humano', tempo: '1 a 3 min',
      faz: 'Compara cada clipe com a foto original (sem pyiqa NC), refaz automaticamente ou cai para FFmpeg Ken Burns se deformar o ambiente, e entrega para aprovação humana.', entra: 'Vídeo e fotos originais', sai: 'Vídeo aprovado' },
    { id: 'site', nome: 'Site', curto: 'Publica a página do imóvel', humano: false, ferramenta: 'Astro + Cloudflare Pages (R$ 0) + PostHog Cloud Free', custo: 'Hospedagem R$ 0/mês (100 domínios)', tempo: '1 min',
      faz: 'Publica a página estática com Schema RealEstateListing, vídeo embutido via Cloudflare R2 (egress R$ 0) e 1M eventos/mês grátis no PostHog.', entra: 'Ficha, textos e vídeo aprovado', sai: 'Página no ar' },
    { id: 'redes', nome: 'Redes', curto: 'Agenda os posts e mede o resultado', humano: true, ferramenta: 'APIs oficiais diretas no FastAPI (IG, TikTok, YouTube)', custo: 'Sem GPU · 0% AGPL', tempo: '1 min',
      faz: 'Publica com selo obrigatório de IA (is_ai_generated=true, is_aigc: true, containsSyntheticMedia: true), mede o placar de 48 horas e propõe repostar o vencedor.', entra: 'Vídeo aprovado e legendas', sai: 'Posts agendados' },
    { id: 'anuncios', nome: 'Anúncios', curto: 'Monta a campanha em rascunho', humano: true, ferramenta: 'Meta Marketing API v27.0 (HOUSING) + Google Ads', custo: 'Verba paga pelo cliente', tempo: '2 min',
      faz: 'Cria a campanha sempre em status="PAUSED" com special_ad_categories: ["HOUSING"] na Meta e política Housing no Google Ads. Só impulsiona vídeo já validado; só o cliente ativa.', entra: 'Vídeo vencedor e página do imóvel', sai: 'Campanha pausada' },
    { id: 'entrega', nome: 'Entrega', curto: 'Manda tudo para o cliente', humano: false, ferramenta: 'API oficial do WhatsApp + Cloudflare R2', custo: 'Centavos por mensagem · Egress R$ 0', tempo: '10 s',
      faz: 'Envia o vídeo, o link da página SEO, os textos por rede e o resumo do que ficou pronto após aprovação humana.', entra: 'Tudo que foi produzido', sai: 'Mensagem de entrega' }
  ],

  /* Textos que os agentes "produzem" na demonstração. */
  roteiroTexto: {
    narracao: 'Na Tijuca, a 300 metros do metrô, este apartamento de 92 metros quadrados recebe o sol da manhã. A sala se abre para a varanda com vista livre. A cozinha tem ilha, a suíte tem armários, e são três quartos no total. Agende a sua visita com Ana Ribeiro, CRECI-RJ 00000.',
    titulo: 'Apartamento 3 quartos com varanda na Tijuca, a 300 m do metrô',
    legendas: {
      instagram: 'Sol da manhã, varanda com vista livre e metrô a 300 m. 3 quartos, 92 m², na Tijuca. Quer visitar? Chama no direct. Ana Ribeiro, CRECI-RJ 00000-F.',
      tiktok: 'Tour pelo apê de 3 quartos na Tijuca que fica a 300 m do metrô. Ana Ribeiro, CRECI-RJ 00000-F.',
      youtube: 'Tour: apartamento de 3 quartos e 92 m² na Tijuca, Rio de Janeiro. Varanda, suíte e 1 vaga. Ana Ribeiro Imóveis, CRECI-RJ 00000-F.'
    },
    hashtags: ['#tijuca', '#apartamentorj', '#imoveisrj', '#3quartos', '#tourdeimovel']
  },
  conferencia: [['fachada', 0.97, 'ok'], ['sala', 0.95, 'ok'], ['cozinha', 0.81, 'refeito'], ['quarto', 0.96, 'ok'], ['banheiro', 0.94, 'ok'], ['varanda', 0.93, 'ok']],

  conversa: [
    { de: 'cliente', txt: 'Oi! Quero o vídeo de um apartamento na Tijuca.' },
    { de: 'habitese', txt: 'Oi, Ana! Você está no plano Profissional: vídeo, página no site, apresentador e posts. Pode mandar as fotos do imóvel.' },
    { de: 'cliente', fotos: ['fachada', 'sala', 'cozinha', 'quarto', 'banheiro', 'varanda'] },
    { de: 'habitese', txt: 'Recebi 6 fotos, todas com boa luz. Agora me passe: tipo, área, quartos, vagas, preço e diferenciais.' },
    { de: 'cliente', txt: 'Apartamento, 92 m², 3 quartos sendo 1 suíte, 1 vaga, R$ 780 mil. Varanda com vista livre, sol da manhã, 300 m do metrô.' },
    { de: 'habitese', txt: 'Anotado. Você tem a autorização do proprietário para anunciar este imóvel?', botoes: ['Sim, tenho', 'Ainda não'] },
    { de: 'cliente', txt: 'Sim, tenho' },
    { de: 'habitese', txt: 'Pedido #1042 aberto. A entrega chega aqui em até 8 horas, com o seu CRECI no vídeo e nos textos.' },
    { de: 'sistema', txt: 'Produção e aprovação da Habitese' },
    { de: 'habitese', video: true, txt: 'Seu vídeo está pronto, em vertical, quadrado e horizontal.' },
    { de: 'habitese', link: 'anaribeiroimoveis.com.br/imoveis/apartamento-3-quartos-tijuca', txt: 'A página do imóvel já está no ar.' },
    { de: 'habitese', txt: 'Agendei 3 posts para amanhã às 11h30. Quer revisar as legendas antes?', botoes: ['Ver posts', 'Está ótimo'] }
  ],

  pedidos: [
    { id: 1042, cliente: 'Ana Ribeiro Imóveis', imovel: 'Apartamento 3 quartos · Tijuca', pacote: 'profissional', etapa: 'aprovar', agente: 'Conferência', gpu: 2.8, min: 34 },
    { id: 1041, cliente: 'Imobiliária Exemplo Barra', imovel: 'Casa 4 quartos · Recreio', pacote: 'imobiliaria', etapa: 'produzindo', agente: 'Vídeo', gpu: 1.4, min: 12 },
    { id: 1040, cliente: 'Corretor Exemplo Méier', imovel: 'Apartamento 2 quartos · Méier', pacote: 'essencial', etapa: 'produzindo', agente: 'Editor', gpu: 0.9, min: 21 },
    { id: 1039, cliente: 'Imobiliária Exemplo Barra', imovel: 'Cobertura 3 quartos · Barra', pacote: 'imobiliaria', etapa: 'recebido', agente: 'Recepção', gpu: 0, min: 1 },
    { id: 1038, cliente: 'Corretora Exemplo Centro', imovel: 'Studio · Centro', pacote: 'avulso', etapa: 'entregue', agente: 'Entrega', gpu: 0.65, min: 19 },
    { id: 1037, cliente: 'Ana Ribeiro Imóveis', imovel: 'Sala comercial · Tijuca', pacote: 'profissional', etapa: 'entregue', agente: 'Entrega', gpu: 2.4, min: 41 }
  ],

  placar: { nota: 'Números ilustrativos de exemplo', linhas: [['Instagram Reels', 4820, 61, 9], ['TikTok', 7350, 44, 5], ['YouTube Shorts', 1960, 12, 2]], colunas: ['Rede', 'Visualizações', 'Salvamentos', 'Conversas'] },
  anuncio: {
    objetivo: 'Conversas no WhatsApp', publico: 'Tijuca, Vila Isabel e Maracanã, raio de 15 km (regra Housing)', verbaDia: 30, dias: 7,
    texto: 'Apartamento de 3 quartos na Tijuca, a 300 m do metrô. Varanda com vista livre e sol da manhã. Agende a sua visita.', titulo: '3 quartos na Tijuca · R$ 780.000', cta: 'Enviar mensagem',
    metaApi: 'v27.0', metaStatus: 'PAUSED', metaCategory: 'HOUSING', googleStatus: 'PAUSED', googlePolicy: 'Housing (Personalized Ads Restricted)',
    google: { titulo: 'Apartamento 3 Quartos Tijuca | 92 m² com Varanda', url: 'anaribeiroimoveis.com.br/tijuca', desc: 'A 300 m do metrô, com suíte e 1 vaga. Veja o tour em vídeo e agende a visita.' }
  },

  regras: [
    ['CRECI em todo material', 'Número, estado e tipo aparecem no vídeo, na legenda e na narração. Sem CRECI o pedido não é publicado.', 'Lei 6.530 e Resolução COFECI 1.065/2007'],
    ['Autorização do proprietário', 'Registrada por imóvel no PostgreSQL antes de liberar a produção na GPU.', 'Lei 6.530, art. 20'],
    ['O imóvel não pode ser alterado', 'Só movimento de câmera controlado (Wan 2.2) validado pelo Quality Gate DINOv2 + LPIPS + SSIM, com fallback determinístico FFmpeg. Mobília virtual é modo separado com aviso fixo.', 'Código de Defesa do Consumidor, art. 37'],
    ['Rosto e voz só com consentimento', 'Registro obrigatório CONSENT-HAB-2026-001 específico, destacado e revogável no banco antes de rodar avatar ou voz clonada.', 'LGPD, art. 11 · Regra #2'],
    ['Rótulo de conteúdo de IA ligado', 'Enviado via API oficial em toda publicação: is_ai_generated=true (Instagram), is_aigc: true (TikTok) e containsSyntheticMedia: true (YouTube).', 'Políticas oficiais das plataformas (01/12/2026)'],
    ['Anúncio sempre pausado', 'A campanha nasce com status="PAUSED", special_ad_categories: ["HOUSING"] na Meta API v27.0 e política Housing no Google Ads. Só o cliente ativa e paga.', 'Regra #4 · Meta v27.0 & Google Ads'],
    ['WhatsApp com permissão', 'Sem disparo frio nem automação não oficial. A conversa começa pelo cliente ou por anúncio de clique para WhatsApp.', 'Política oficial do WhatsApp Business']
  ],
  prazosApi: [
    ['Meta (Instagram Graph e Marketing API v27.0)', '4 a 8 semanas', 'Revisão do app e verificação da empresa (HOUSING + is_ai_generated=true). Nas nossas contas funciona desde já.'],
    ['TikTok (Content Posting API)', '2 semanas ou mais', 'Auditoria obrigatória para sair do modo privado; enquanto aguarda, testa em rascunho (MEDIA_UPLOAD) com is_aigc: true.'],
    ['Google Ads (política Housing)', 'Cerca de 10 dias úteis', 'Campanhas sempre criadas em status PAUSED; nível inicial já permite testar.'],
    ['YouTube (Data API v3)', 'Sem espera', 'Até 100 envios por dia com containsSyntheticMedia: true ativo.']
  ],
  argumentos: [
    ['1.900%', 'de crescimento dos anúncios com vídeo vertical no Grupo OLX em 12 meses', 'Canaltech, nov/2026', 'https://canaltech.com.br/apps/zap-imoveis-e-vivareal-ganham-feed-de-videos-verticais-no-estilo-instagram/'],
    ['51%', 'dos compradores encontraram o imóvel pela internet (EUA)', 'NAR, 2025', 'https://www.nar.realtor/sites/default/files/2025-04/2025-home-buyers-and-sellers-generational-trends-04-01-2025.pdf'],
    ['39%', 'dos corretores dizem que os melhores leads vêm das redes sociais (EUA)', 'NAR Technology Survey, 2025', 'https://cms.nar.realtor/sites/default/files/2025-09/2025-realtors-technology-survey-report-09-18-2025.pdf'],
    ['até 468%', 'mais visualizações no programa de corretores criadores do QuintoAndar', 'Mundo do Marketing', 'https://mundodomarketing.com.br/quintoandar-transforma-corretores-em-creators-e-amplia-alcance-digital-em-ate-468'],
    ['84%', 'das empresas imobiliárias ficaram abaixo da meta de vendas em 2025', 'RD Station, Panorama 2026', 'https://www.rdstation.com/pesquisas/panorama-marketing-vendas/edicao-2026/segmentos/imobiliario/']
  ],

  /* [função, ferramenta, tipo: gratis|paga, custo/licença, observação, url, estrelas] — auditado em 01/12/2026 (docs/estudo.md e licencas.md) */
  ferramentas: [
    ['Avatar falante (10+ min)', 'LongCat-Video-Avatar 1.6', 'gratis', 'MIT', 'Lançado 15/11/2026: vídeos > 10 min em 9:16 e 16:9, destilado 8 passos + INT8.', 'https://github.com/meituan-longcat/LongCat-Video', 9826],
    ['Avatar fallback / leve', 'InfiniteTalk · EchoMimicV3 · MuseTalk 1.5', 'gratis', 'Apache 2.0 / MIT', 'InfiniteTalk (ilimitado), EchoMimicV3 (leve 1.3B) e MuseTalk 1.5 (vídeo gravado).', 'https://github.com/MeiGen-AI/InfiniteTalk', null],
    ['Foto para vídeo (I2V)', 'Wan 2.2 I2V + Fun Camera / InP', 'gratis', 'Apache 2.0', 'Controle explícito de pan/zoom/tilt e primeiro-último frame sem deformar imóveis.', 'https://github.com/Wan-Video/Wan2.2', 11200],
    ['Quality Gate (imóveis)', 'DINOv2 + LPIPS + SSIM', 'gratis', 'Apache 2.0 / BSD', 'Validação automática contra alucinações em imóveis (substitui pyiqa NC).', 'https://github.com/facebookresearch/dinov2', 10500],
    ['Narração e clonagem PT-BR', 'Qwen3-TTS + Kokoro-82M (CPU)', 'gratis', 'Apache 2.0', 'Qwen3-TTS clona com 3 s sob consentimento; Kokoro-82M roda em CPU a R$ 0.', 'https://github.com/QwenLM/Qwen3-TTS', null],
    ['Transcrição e cortes 9:16', 'WhisperX + whisper.cpp + MediaPipe / OpenCV YuNet', 'gratis', 'BSD-4 / MIT / Apache 2.0', 'Legenda palavra por palavra e crop facial 9:16 sem YOLOv8 AGPL.', 'https://github.com/m-bain/whisperX', 34200],
    ['Montagem e templates', 'FFmpeg + HyperFrames v0.10.1', 'gratis', 'Apache 2.0 / LGPL', 'Render HTML/CSS/GSAP → MP4 ilimitado na VPS (substitui Remotion).', 'https://github.com/heygen-com/hyperframes', 94180],
    ['Fila e orquestração', 'FastAPI + PostgreSQL (SKIP LOCKED)', 'gratis', 'MIT / PostgreSQL', 'Fila confiável direto no banco sem Redis nem Temporal no MVP.', 'https://github.com/fastapi/fastapi', 84000],
    ['Site SEO e analytics', 'Astro + Cloudflare Pages + PostHog Cloud Free', 'gratis', 'MIT · R$ 0/mês', '100 domínios SSL grátis, banda ilimitada e 1M eventos/mês grátis no PostHog.', 'https://astro.build', 50200],
    ['Publicação oficial', 'APIs diretas no FastAPI (IG, TikTok, YouTube)', 'gratis', 'Oficial (0% AGPL)', 'Selos obrigatórios de IA + placar de 48 h sem peso extra de Postiz/Temporal.', 'https://developers.facebook.com/docs/instagram-platform/content-publishing', null],
    ['Crédito GPU gratuito', 'Modal Starter (TTS e testes)', 'gratis', 'US$ 30/mês grátis', 'Escala a zero; absorve Qwen3-TTS, WhisperX e benchmarks da Fase 1.', 'https://modal.com/pricing', null],
    ['GPU sob demanda', 'RunPod Serverless + Network Volume', 'paga', 'Por segundo · Vol. US$ 0,07/GB/mês', 'Escala a zero sem pedido; egress R$ 0; teto mensal de R$ 500 (~300 vídeos).', 'https://www.runpod.io/pricing', null],
    ['Servidor sem GPU (VPS)', 'Hetzner Cloud CX32 (4 vCPU, 8 GB RAM)', 'paga', '€6,80/mês (~R$ 41/mês)', 'Plano de controle: FastAPI, PostgreSQL, FFmpeg, HyperFrames e Kokoro CPU.', 'https://www.hetzner.com/cloud/', null],
    ['Armazenamento de mídia', 'Cloudflare R2', 'paga', '~R$ 6/mês (egress R$ 0)', '10 GB grátis + US$ 0,015/GB; zero cobrança por tráfego de vídeo.', 'https://developers.cloudflare.com/r2/pricing/', null],
    ['Roteiro, copy e seleção', 'LLM comercial (Groq / DeepSeek / OpenRouter)', 'paga', '~R$ 2 a R$ 10/mês', 'Zero Data Retention (não treina nos dados); 300–500 roteiros por centavos.', 'https://openrouter.ai', null],
    ['WhatsApp e mídia paga', 'WhatsApp API + Meta v27.0 / Google Ads', 'paga', 'Centavos/conversa · Verba do cliente', 'Anúncios sempre criados em PAUSED (HOUSING); só o cliente ativa e paga.', '', null]
  ],

  /* Bloco executivo de vetos de compliance e proteção financeira (docs/licencas.md e docs/estudo.md — 01/12/2026). */
  vetoedTools: [
    {
      nome: 'flow-mcp (GTAI-1/flow-mcp)',
      risco: 'Sem licença + risco de banimento ToS',
      motivo: 'Repositório sem arquivo LICENSE (All Rights Reserved, Issue #39 em aberto). Automatiza o flow.google.com via Chrome CDP com cookies pessoais tentando burlar anti-bot — viola os Termos do Google e não roda em nuvem.',
      substituto: 'Wan 2.2 I2V (Apache 2.0) em RunPod Serverless · uso do Google Flow só manual no navegador'
    },
    {
      nome: 'Remotion',
      risco: 'US$ 100+/mês acima de 3 pessoas',
      motivo: 'Licença source-available gratuita apenas até 3 pessoas; a partir de 4 pessoas cobra US$ 0,01/render com mínimo de US$ 100/mês (Automators) — sozinho estouraria todo o nosso orçamento mensal de GPU.',
      substituto: 'HyperFrames v0.10.1 (Apache 2.0) + FFmpeg ilimitado na VPS'
    },
    {
      nome: 'HunyuanVideo-1.5',
      risco: 'Restrição territorial (UE / UK / Coreia)',
      motivo: 'A Tencent Hunyuan Community License proíbe uso comercial na União Europeia, Reino Unido e Coreia do Sul, criando bloqueio jurídico caso um cliente ou audiência opere fora do Brasil.',
      substituto: 'Wan 2.2 I2V + Fun Camera / InP (Apache 2.0 irrestrita)'
    },
    {
      nome: 'XTTS-v2 · F5-TTS · Fish Speech · pyiqa',
      risco: 'Licenças Não Comerciais (NC)',
      motivo: 'Pesos oficiais e biblioteca sob CPML (NC), CC-BY-NC-4.0, licença restrita NC e PolyForm-Noncommercial-1.0.0 — proibidos em qualquer produto comercial ou monetizado.',
      substituto: 'Qwen3-TTS (Apache 2.0) · Kokoro-82M (Apache 2.0) · DINOv2 + LPIPS + SSIM'
    },
    {
      nome: 'Ultralytics YOLOv8 / v11',
      risco: 'GNU AGPL-3.0 (descoberto no OpenShorts)',
      motivo: 'Auditoria da Fase 0 detectou YOLOv8 sob AGPL-3.0 no rastreamento facial TRACK do OpenShorts (além de pasta cloud/ restrita), exigindo abrir o código ou pagar licença Enterprise.',
      substituto: 'Pipeline próprio leve com MediaPipe (Apache 2.0) ou OpenCV YuNet (MIT)'
    },
    {
      nome: 'Google Gemini API — Free Tier',
      risco: 'Treina modelos nos dados do cliente',
      motivo: 'Nos termos do plano gratuito do Google AI Studio, prompts e saídas podem ser usados para treinar modelos com revisão humana — inaceitável para dados de clientes e imóveis.',
      substituto: 'Groq / DeepSeek / OpenRouter com Zero Data Retention (ou Gemini Paid Tier)'
    }
  ],

  /* Compliance técnico e rigor financeiro verificados em 01/12/2026. */
  complianceMeta: {
    dataVerificacao: '01/12/2026',
    consentId: 'CONSENT-HAB-2026-001',
    confirmadoOficial: 'Licenças comerciais (MIT / Apache 2.0 / BSD), versões (HyperFrames v0.10.1, LongCat 1.6, WhisperX v3.8.6) e tarifas públicas (RunPod, Modal, Hetzner, Cloudflare R2, Groq/DeepSeek) verificadas em páginas oficiais em 01/12/2026.',
    projecaoFase1: 'Tempos exatos de GPU por vídeo, consumo real de VRAM quantizada, custo unitário final e curvas de venda são estimativas/projeções a medir no benchmark controlado da Fase 1.',
    demoReal: 'Os 5 vídeos reais desta demonstração consumiram 80 créditos do Google Flow PRO (Veo 3.1 - Fast) + R$ 0,00 em edição FFmpeg.',
    anuncios: [
      { plataforma: 'Meta Marketing API v27.0', parametros: 'status="PAUSED" · special_ad_categories: ["HOUSING"]', regra: 'Campanha sempre nasce pausada na categoria especial de imóveis; só o cliente ativa e paga.' },
      { plataforma: 'Google Ads', parametros: 'status="PAUSED" · Política Housing', regra: 'Criação em rascunho pausado respeitando restrições de segmentação para imóveis.' }
    ],
    selosIA: [
      { rede: 'Instagram Reels', flag: 'is_ai_generated=true', api: 'Instagram Graph API' },
      { rede: 'TikTok', flag: 'is_aigc: true', api: 'TikTok Content Posting API' },
      { rede: 'YouTube Shorts', flag: 'containsSyntheticMedia: true', api: 'YouTube Data API v3' }
    ]
  },

  /* Estratégia multi-marca e ciclo de 6 etapas (tela Crescimento). */
  crescimentoExtra: {
    marcas: [
      { nome: 'Habitese', papel: 'Marca piloto (Imóveis B2B)', foco: 'Tours fiéis com Quality Gate + Site SEO Astro (R$ 0) + anúncios HOUSING em rascunho. Paga 100% da infraestrutura fixa.', frequencia: 'Diário · 9:16 + 16:9', destaque: true },
      { nome: 'TikTok Shop', papel: 'Monetização por comissão', foco: 'Demos rápidas de produtos e reviews em 9:16 usando o mesmo motor de avatar e cortes a custo marginal mínimo.', frequencia: '2–3 vídeos/dia · 9:16', destaque: false },
      { nome: 'Viral Instagram', papel: 'Audiência e alcance orgânico', foco: 'Reels de alto gancho (antes/depois, bastidores, cortes) com placar de 48 h e repostagem automática dos campeões.', frequencia: '1–2 Reels/dia · 9:16', destaque: false },
      { nome: 'YouTube Shorts', papel: 'Busca + escala sem fila', foco: 'Até 100 envios/dia sem espera de auditoria, reaproveitando os mesmos roteiros e clipes para descoberta contínua.', frequencia: '1–2 Shorts/dia · 9:16', destaque: false }
    ],
    ciclo6: [
      { n: 1, titulo: 'Vídeo-base multi-formato', desc: 'Uma única rodada na GPU gera vertical 9:16, quadrado 1:1 e horizontal 16:9 via FFmpeg/HyperFrames.' },
      { n: 2, titulo: 'Copy e gancho por rede', desc: 'LLM comercial adapta título, legenda, hashtags e gancho dos 2 primeiros segundos para cada plataforma.' },
      { n: 3, titulo: 'Selos oficiais de IA + aprovação', desc: 'Revisão humana em 1 clique com is_ai_generated, is_aigc e containsSyntheticMedia sempre travados.' },
      { n: 4, titulo: 'Teste orgânico simultâneo', desc: 'O mesmo imóvel ou tema vai ao ar em Reels, TikTok e Shorts sem gastar 1 real em mídia paga antes da prova.' },
      { n: 5, titulo: 'Placar automático de 48 horas', desc: 'Sistema lê visualizações, salvamentos e conversas no WhatsApp para eleger o vencedor real.' },
      { n: 6, titulo: 'Repostagem + anúncio só no validado', desc: 'Reposta o campeão com legenda nova e monta rascunho PAUSED (HOUSING) apenas no vídeo que já converteu.' }
    ]
  },

  roteiro: [
    { fase: 'Benchmark controlado (Fase 1)', quando: 'Agora', status: 'agora', txt: 'Testar Wan 2.2, LongCat 1.6, Qwen3-TTS e HyperFrames com nossas fotos e voz. Trava de R$ 25/lote.' },
    { fase: 'Piloto de vídeo (Habitese)', quando: 'Semanas 1 e 2', status: 'proximo', txt: 'Fotos entram, Quality Gate (DINOv2+LPIPS+SSIM) valida e o vídeo aprovado sai.' },
    { fase: 'Pedido e entrega pelo WhatsApp', quando: 'Semanas 3 e 4', status: 'depois', txt: 'Fila PostgreSQL SKIP LOCKED, aprovação em 1 clique e disjuntor de GPU 80%/95%.' },
    { fase: 'Site SEO e página do imóvel', quando: 'Semanas 5 e 6', status: 'depois', txt: 'Astro + Cloudflare Pages (R$ 0/mês) com vídeo no R2 (egress R$ 0) e Schema RealEstateListing.' },
    { fase: 'Avatar e distribuição oficial', quando: 'Depois da aprovação das redes', status: 'depois', txt: 'LongCat 1.6 com CONSENT-HAB-2026-001 + APIs oficiais com selo de IA e placar de 48 h.' },
    { fase: 'Anúncios em rascunho PAUSED', quando: 'Depois da aprovação do Meta', status: 'depois', txt: 'Meta Marketing API v27.0 (HOUSING) e Google Ads sempre pausados, só nos vídeos validados.' },
    { fase: 'Escala multi-marca e 2º revisor', quando: 'Acima de 300 imóveis por mês', status: 'depois', txt: 'Habitese + TikTok Shop + Viral Instagram + YouTube Shorts no mesmo motor.' }
  ],

  tour: [
    { route: 'site', title: 'O que o corretor vê', text: 'A página de vendas com vídeos reais do Google Flow, comparativo antes/depois e pacotes.', demo: false },
    { route: 'pedido', title: 'O pedido chega pelo WhatsApp', text: 'A recepção conversa com o corretor, recebe as fotos e monta o pedido sozinha.' },
    { route: 'producao', title: 'Os agentes produzem', text: 'Cada agente faz uma parte com Quality Gate DINOv2+LPIPS+SSIM. A Habitese aprova antes de sair.' },
    { route: 'corretor', title: 'A página do imóvel entra no ar', text: 'Site em Astro + Cloudflare Pages (R$ 0/mês) pronto para aparecer no Google.' },
    { route: 'redes', title: 'Os posts são agendados', text: 'APIs oficiais com selo obrigatório de IA e placar de 48 horas mostrando o vencedor.' },
    { route: 'anuncios', title: 'O anúncio fica em rascunho', text: 'Meta v27.0 (HOUSING) e Google Ads sempre em status PAUSED. Só o cliente ativa e paga.' },
    { route: 'hoje', title: 'O nosso dia', text: 'A rotina vira acompanhar a fila em lote e aprovar os vídeos com um clique.' },
    { route: 'pacotes', title: 'Quanto entra e quanto sobra', text: 'Simule clientes, margem por sócio e veja a governança de R$ 500/mês de GPU.' },
    { route: 'crescimento', title: 'Cada entrega divulga a marca', text: 'Ciclo de 6 etapas e 4 marcas próprias rodando sobre o mesmo motor.', demo: false },
    { route: 'roteiro', title: 'O que construir primeiro', text: 'Ordem de construção, regras de compliance, vetos e os prazos das plataformas.', demo: false }
  ]
};
/* `roteiro` é a lista de fases e também carrega os textos (narracao, titulo, legendas, hashtags). */
Object.assign(window.HB_DATA.roteiro, window.HB_DATA.roteiroTexto);
window.HB_DATA.fases = window.HB_DATA.roteiro;
