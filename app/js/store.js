/* Estado do app conectado ao Supabase (Postgres + Auth + Storage + RLS). */
(function (LP) {
  const STATUS = {
    disponivel: { nome: 'Disponível', cls: 'st-ok' },
    solicitado: { nome: 'Solicitado', cls: 'st-wait' },
    devolvido: { nome: 'Devolvido', cls: 'st-done' },
    abandonado: { nome: 'Abandonado', cls: 'st-old' },
    destinado: { nome: 'Destinado', cls: 'st-gone' }
  };
  const DESTINOS = {
    reaproveitamento: { nome: 'Reaproveitamento', icon: 'recycle', desc: 'Fica com alguém da comunidade do CI.' },
    doacao: { nome: 'Doação', icon: 'gift', desc: 'Segue para uma instituição parceira.' },
    descarte: { nome: 'Descarte', icon: 'trash', desc: 'Item sem condição de uso.' }
  };
  LP.STATUS = STATUS;
  LP.DESTINOS = DESTINOS;

  if (!window.supabase || !LP.SUPABASE || !LP.SUPABASE.url || !LP.SUPABASE.key) {
    throw new Error('Configuração do Supabase ausente.');
  }
  const sb = window.supabase.createClient(LP.SUPABASE.url, LP.SUPABASE.key);

  const state = {
    itens: [],
    config: JSON.parse(JSON.stringify(LP.CONFIG_PADRAO)),
    sessao: null,
    carregado: false
  };

  let lastSyncAt = 0;
  let syncInFlight = null;

  /* ---------- utilidades ---------- */
  const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fmtCurta = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });
  const fmtHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

  LP.fmt = {
    data: function (iso) { return fmtData.format(new Date(iso)); },
    curta: function (iso) { return fmtCurta.format(new Date(iso)).replace('.', ''); },
    hora: function (iso) { return fmtHora.format(new Date(iso)); },
    dataHora: function (iso) { return fmtData.format(new Date(iso)) + ' às ' + fmtHora.format(new Date(iso)); },
    relativo: function (iso) {
      const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      const d = new Date(iso); d.setHours(0, 0, 0, 0);
      const n = Math.round((hoje - d) / LP.DAY);
      if (n === 0) return 'hoje';
      if (n === 1) return 'ontem';
      if (n < 7) return 'há ' + n + ' dias';
      return fmtCurta.format(new Date(iso)).replace('.', '');
    }
  };

  LP.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  LP.categorias = function () {
    return (state && state.config && state.config.categorias) || LP.CATEGORIAS;
  };

  LP.catIcon = function (id) {
    return LP.hasIcon && LP.hasIcon('cat_' + id) ? 'cat_' + id : 'tag';
  };

  LP.categoria = function (id) {
    const lista = LP.categorias();
    return lista.find(function (c) { return c.id === id; }) ||
      lista.find(function (c) { return c.id === 'outros'; }) ||
      lista[lista.length - 1];
  };

  LP.dataLimite = function (item) {
    return new Date(new Date(item.entrada).getTime() + state.config.prazoDias * LP.DAY).toISOString();
  };

  LP.dataAbandono = function (item) {
    return (item && item.abandonadoEm) || LP.dataLimite(item);
  };

  LP.diasRestantes = function (item) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const lim = new Date(LP.dataLimite(item)); lim.setHours(0, 0, 0, 0);
    return Math.round((lim - hoje) / LP.DAY);
  };

  // RF21: uma linha por item, mesmo se entrada e saída estiverem no período.
  LP.movimentacoes = function (itens, filtros) {
    let inicio = -Infinity, fim = Infinity;
    if (filtros.filtroPeriodo === 'personalizado') {
      if (filtros.de) inicio = Date.parse(filtros.de + 'T00:00:00');
      if (filtros.ate) {
        const seguinte = new Date(filtros.ate + 'T00:00:00');
        fim = seguinte.setDate(seguinte.getDate() + 1);
      }
    } else if (filtros.filtroPeriodo) {
      inicio = Date.now() - Number(filtros.filtroPeriodo) * LP.DAY;
    }
    function noPeriodo(data) {
      const t = Date.parse(data);
      return t >= inicio && t < fim;
    }
    const resultado = [];
    itens.forEach(function (item) {
      const saida = item.devolucao?.em || item.destinacao?.em || item.saidaRegistrada;
      const entrou = filtros.movimento !== 'saida' && noPeriodo(item.entrada);
      const saiu = filtros.movimento !== 'entrada' && noPeriodo(saida);
      if (!entrou && !saiu) return;
      const movimentoEm = saiu && (!entrou || Date.parse(saida) >= Date.parse(item.entrada))
        ? saida : item.entrada;
      resultado.push({ ...item, saida, movimentoEm });
    });
    return resultado;
  };

  /* Critérios de ordenação do catálogo e da listagem do gestor (Issue #11 / Issue #23) */
  LP.ORDENACOES = [
    { id: 'recentes', nome: 'Mais recentes' },
    { id: 'antigos', nome: 'Mais antigos' },
    { id: 'prazo', nome: 'Próximo de vencer' },
    { id: 'nome', nome: 'Nome (A–Z)' }
  ];

  LP.ORDENACOES_ABANDONADOS = LP.ORDENACOES.filter(function (o) {
    return o.id !== 'prazo';
  });

  LP.ordenarItens = function (lista, ordem, opts) {
    opts = opts || {};
    const campoData = opts.campoData || 'achadoEm';
    const obterData = typeof opts.obterData === 'function'
      ? opts.obterData
      : function (it) { return it && it[campoData]; };
    const opcoes = Array.isArray(opts.opcoes) && opts.opcoes.length ? opts.opcoes : LP.ORDENACOES;
    const criterioValido = opcoes.some(function (o) { return o.id === ordem; });
    const criterio = criterioValido ? ordem : ((opcoes[0] && opcoes[0].id) || 'recentes');
    function ts(iso) {
      const n = new Date(iso).getTime();
      return isNaN(n) ? 0 : n;
    }
    function prioridadePrazo(it) {
      if (it.status === 'disponivel' || it.status === 'solicitado') return 0;
      if (it.status === 'abandonado') return 1;
      return 2;
    }
    return lista.slice().sort(function (a, b) {
      if (criterio === 'antigos') {
        const diff = ts(obterData(a)) - ts(obterData(b));
        if (diff) return diff;
        const ent = ts(a.entrada) - ts(b.entrada);
        return ent || String(a.id || '').localeCompare(String(b.id || ''), 'pt-BR');
      }
      if (criterio === 'prazo') {
        const pa = prioridadePrazo(a), pb = prioridadePrazo(b);
        if (pa !== pb) return pa - pb;
        if (pa < 2) {
          const lim = ts(LP.dataLimite(a)) - ts(LP.dataLimite(b));
          if (lim) return lim;
        }
        const diff = ts(obterData(b)) - ts(obterData(a));
        return diff || String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' });
      }
      if (criterio === 'nome') {
        const cmp = String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR', { sensitivity: 'base' });
        if (cmp) return cmp;
        return ts(obterData(b)) - ts(obterData(a));
      }
      const diff = ts(obterData(b)) - ts(obterData(a));
      if (diff) return diff;
      const ent = ts(b.entrada) - ts(a.entrada);
      return ent || String(b.id || '').localeCompare(String(a.id || ''), 'pt-BR');
    });
  };

  function find(id) {
    return state.itens.find(function (i) { return i.id === id; });
  }

  function isGestor() {
    return !!(state.sessao && state.sessao.perfil === 'gestor');
  }

  function traduzirErro(err) {
    const raw = (err && err.message) ? String(err.message) : String(err || '');
    if (/invalid login credentials/i.test(raw)) return 'E-mail ou senha incorretos.';
    if (/user already registered/i.test(raw)) return 'Já existe uma conta com este e-mail. Tente entrar.';
    if (/password should be at least/i.test(raw)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/rate limit/i.test(raw)) return 'Muitas tentativas seguidas. Aguarde um momento e tente novamente.';
    if (/email not confirmed/i.test(raw)) return 'Confirme seu e-mail antes de entrar.';
    if (/failed to fetch|networkerror|load failed/i.test(raw)) return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.';
    if (/could not find the function public\.editar_proprio_item/i.test(raw)) {
      return 'A função editar_proprio_item ainda não foi aplicada no Supabase. Execute a migration SQL antes de salvar.';
    }
    return raw || 'Erro inesperado ao falar com o servidor.';
  }

  function slugCategoria(nome) {
    const base = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'cat';
    const existe = function (id) { return state.config.categorias.some(function (c) { return c.id === id; }); };
    if (!existe(base)) return base;
    let i = 2;
    while (existe(base + '-' + i)) i++;
    return base + '-' + i;
  }

  /* ---------- mapeamento DB -> estado das telas ---------- */
  function mapConfig(row) {
    if (!row) return JSON.parse(JSON.stringify(LP.CONFIG_PADRAO));
    return {
      prazoDias: Number(row.prazo_dias) || LP.CONFIG_PADRAO.prazoDias,
      horario: row.horario || LP.CONFIG_PADRAO.horario,
      localRetirada: row.local_retirada || LP.CONFIG_PADRAO.localRetirada,
      criterios: Array.isArray(row.criterios) && row.criterios.length ? row.criterios : LP.CONFIG_PADRAO.criterios.slice(),
      categorias: Array.isArray(row.categorias) && row.categorias.length ? row.categorias : JSON.parse(JSON.stringify(LP.CATEGORIAS)),
      destinatarios: [],
      ultimaVerificacao: row.ultima_verificacao || null
    };
  }

  const MAX_FOTOS_ITEM = 5;
  LP.MAX_FOTOS_ITEM = MAX_FOTOS_ITEM;

  /* Autoria do cadastro sem expor cadastrado_por_id de terceiros (Issue #40 / RNF09) */
  LP.ehMeuCadastro = function (item, sessao) {
    const s = sessao !== undefined ? sessao : state.sessao;
    if (!item || !s) return false;
    if (typeof item.ehMeuCadastro === 'boolean') return item.ehMeuCadastro;
    return !!(item.cadastradoPor && s.matricula && item.cadastradoPor.matricula === s.matricula);
  };

  LP.podeEditarProprioItem = function (item, sessao) {
    return !!(item && item.status === 'disponivel' && LP.ehMeuCadastro(item, sessao));
  };

  function mapItem(row, aud, recusasList, imagensList, sessao) {
    const g = !!(sessao && sessao.perfil === 'gestor');
    const fotos = row.sensivel
      ? []
      : (imagensList && imagensList.length
          ? imagensList.map(function (im) { return im.url; })
          : (row.foto ? [row.foto] : []));
    const it = {
      id: row.id,
      nome: row.nome,
      categoria: row.categoria,
      descricao: row.descricao,
      local: row.local,
      achadoEm: row.achado_em,
      entrada: row.entrada,
      abandonadoEm: row.abandonado_em || null,
      foto: fotos[0] || null,
      fotos: fotos,
      sensivel: !!row.sensivel,
      status: row.status,
      ehMeuCadastro: !!(sessao && row.cadastrado_por_id === sessao.id),
      cadastradoPor: null,
      log: (g && aud && Array.isArray(aud.log)) ? aud.log : []
    };

    if (g && aud && aud.cadastrado_por) {
      it.cadastradoPor = aud.cadastrado_por;
    } else if (sessao && row.cadastrado_por_id === sessao.id) {
      it.cadastradoPor = { nome: sessao.nome, matricula: sessao.matricula };
    }

    if (row.status === 'solicitado') {
      if (g && aud && aud.solicitacao) {
        it.solicitacao = aud.solicitacao;
      } else if (sessao && row.solicitante_id === sessao.id) {
        it.solicitacao = {
          nome: sessao.nome,
          matricula: sessao.matricula,
          email: sessao.email,
          em: row.solicitacao_em,
          estado: row.solicitacao_estado,
          tipo: row.solicitacao_tipo,
          statusOrigem: row.solicitacao_origem
        };
      } else {
        it.solicitacao = {
          em: row.solicitacao_em,
          estado: row.solicitacao_estado,
          tipo: row.solicitacao_tipo,
          statusOrigem: row.solicitacao_origem
        };
      }
    }

    if (g) it.saidaRegistrada = row.devolvido_em || row.destinado_em || null;
    if (g && aud && aud.devolucao) {
      it.devolucao = aud.devolucao;
    } else if (sessao && row.solicitante_id === sessao.id && row.devolvido_em) {
      it.devolucao = {
        nome: sessao.nome,
        matricula: sessao.matricula,
        em: row.devolvido_em,
        tipo: row.devolucao_tipo || 'retirada'
      };
    }

    if (g && aud && aud.destinacao) {
      it.destinacao = aud.destinacao;
    } else if (row.destinado_em) {
      it.destinacao = {
        tipo: row.destinacao_tipo || 'doacao',
        em: row.destinado_em
      };
    }

    if (recusasList && recusasList.length) {
      it.historicoRecusas = recusasList.map(function (r) {
        return {
          nome: r.solicitante_nome,
          matricula: r.solicitante_matricula,
          email: r.solicitante_email,
          tipo: r.tipo,
          motivo: r.motivo,
          em: r.solicitado_em,
          recusadaEm: r.recusada_em,
          gestor: r.gestor_nome
        };
      });
    }
    return it;
  }

  async function loadPerfil(user) {
    if (!user) return null;
    const res = await sb.from('perfis').select('id, nome, email, matricula, perfil, setor').eq('id', user.id).maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function sync() {
    if (syncInFlight) return syncInFlight;
    syncInFlight = (async function () {
      const s = state.sessao;
      const g = !!(s && s.perfil === 'gestor');

      const reqs = [
        sb.from('config').select('prazo_dias, horario, local_retirada, criterios, categorias, ultima_verificacao').eq('id', 1).maybeSingle(),
        sb.from('itens').select('*').order('entrada', { ascending: false }),
        sb.from('item_imagens').select('id, item_id, url, ordem, criado_em').order('ordem', { ascending: true })
      ];
      if (g) {
        reqs.push(sb.from('itens_auditoria').select('item_id, cadastrado_por, solicitacao, devolucao, destinacao, log'));
        reqs.push(sb.from('recusas').select('*').order('recusada_em', { ascending: true }));
      } else if (s) {
        reqs.push(sb.from('recusas').select('*').order('recusada_em', { ascending: true }));
      }

      const results = await Promise.all(reqs);
      const cfgRes = results[0];
      const itensRes = results[1];
      const imgRes = results[2];
      if (cfgRes.error) throw cfgRes.error;
      if (itensRes.error) throw itensRes.error;
      if (imgRes.error) throw imgRes.error;

      const imgMap = {};
      (imgRes.data || []).forEach(function (im) {
        if (!imgMap[im.item_id]) imgMap[im.item_id] = [];
        imgMap[im.item_id].push(im);
      });

      const audMap = {};
      const recMap = {};
      if (g) {
        if (results[3].error) throw results[3].error;
        if (results[4].error) throw results[4].error;
        (results[3].data || []).forEach(function (a) { audMap[a.item_id] = a; });
        (results[4].data || []).forEach(function (r) {
          if (!recMap[r.item_id]) recMap[r.item_id] = [];
          recMap[r.item_id].push(r);
        });
      } else if (s) {
        if (results[3].error) throw results[3].error;
        (results[3].data || []).forEach(function (r) {
          if (!recMap[r.item_id]) recMap[r.item_id] = [];
          recMap[r.item_id].push(r);
        });
      }

      state.config = mapConfig(cfgRes.data);
      state.itens = (itensRes.data || []).map(function (row) {
        return mapItem(row, audMap[row.id], recMap[row.id], imgMap[row.id], s);
      });
      lastSyncAt = Date.now();
      return state;
    })();

    try {
      return await syncInFlight;
    } finally {
      syncInFlight = null;
    }
  }

  async function syncIfStale(ms) {
    if (!state.carregado) return false;
    if (Date.now() - lastSyncAt < (ms || 15000)) return false;
    await sync();
    return true;
  }

  async function load() {
    try {
      const sessRes = await sb.auth.getSession();
      const user = sessRes.data && sessRes.data.session && sessRes.data.session.user;
      if (user) {
        state.sessao = await loadPerfil(user);
      } else {
        state.sessao = null;
      }
      await sync();
    } finally {
      state.carregado = true;
    }

    sb.auth.onAuthStateChange(function (event) {
      if (event === 'SIGNED_OUT') {
        state.sessao = null;
      }
    });
  }

  /* Pré-processamento via <canvas>: redimensiona (máx. 1280px), comprime em JPEG e remove metadados EXIF/GPS (RNF05/RNF09). */
  function preprocessarImagem(dataUrl) {
    return new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || typeof Image === 'undefined') {
        reject(new Error('Ambiente sem suporte a processamento de imagem.'));
        return;
      }
      const img = new Image();
      img.onload = function () {
        try {
          const max = 1280;
          const w = img.naturalWidth || img.width || 1;
          const h = img.naturalHeight || img.height || 1;
          const k = Math.min(1, max / Math.max(w, h));
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w * k));
          cv.height = Math.max(1, Math.round(h * k));
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          if (cv.toBlob) {
            cv.toBlob(function (blob) {
              if (!blob) reject(new Error('Falha ao comprimir a imagem.'));
              else resolve({ blob: blob, mime: 'image/jpeg', ext: 'jpg' });
            }, 'image/jpeg', 0.82);
          } else {
            const out = cv.toDataURL('image/jpeg', 0.82);
            const m = out.match(/^data:(image\/jpeg);base64,(.+)$/i);
            const bin = atob(m[2]);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            resolve({ blob: new Blob([bytes], { type: 'image/jpeg' }), mime: 'image/jpeg', ext: 'jpg' });
          }
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = function () {
        reject(new Error('Imagem inválida ou formato não suportado. Use JPG, PNG ou WebP.'));
      };
      img.src = dataUrl;
    });
  }

  /* LGPD + RNF05: itens sensíveis nunca enviam foto para o bucket público; fotos válidas passam por <canvas> antes do upload. */
  async function uploadFoto(dataUrl, sensivel) {
    if (sensivel || !dataUrl) return null;
    if (typeof dataUrl === 'string' && dataUrl.indexOf('data:image/') !== 0) return dataUrl;
    const m = String(dataUrl).match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
    if (!m) throw new Error('Formato de imagem inválido. Use JPG, PNG ou WebP.');
    const proc = await preprocessarImagem(dataUrl);
    if (proc.blob.size > 13 * 1024 * 1024) throw new Error('A foto excede o limite de 13 MB.');
    const uid = (state.sessao && state.sessao.id) || 'anon';
    const path = uid + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + proc.ext;
    const up = await sb.storage.from('itens-fotos').upload(path, proc.blob, { contentType: proc.mime, upsert: false });
    if (up.error) throw new Error('Não foi possível enviar a foto: ' + traduzirErro(up.error));
    const pub = sb.storage.from('itens-fotos').getPublicUrl(path);
    return pub.data.publicUrl;
  }

  async function uploadFotos(fotosInput, sensivel) {
    if (sensivel) return [];
    const brutas = Array.isArray(fotosInput)
      ? fotosInput
      : (fotosInput ? [fotosInput] : []);
    const validas = brutas.filter(function (f) { return typeof f === 'string' && f.trim().length > 0; });
    if (validas.length > MAX_FOTOS_ITEM) {
      throw new Error('Limite máximo de ' + MAX_FOTOS_ITEM + ' fotos por item.');
    }
    const urls = [];
    for (let i = 0; i < validas.length; i++) {
      const url = await uploadFoto(validas[i], false);
      if (url) urls.push(url);
    }
    return urls;
  }

  LP.store = {
    client: sb,
    load: load,
    sync: sync,
    syncIfStale: syncIfStale,
    get state() { return state; },
    item: find,

    /* RF01: e-mail institucional + senha via Supabase Auth */
    autenticar: async function (email, senha) {
      const emailNorm = String(email || '').trim().toLowerCase();
      const res = await sb.auth.signInWithPassword({ email: emailNorm, password: senha });
      if (res.error) return { ok: false, error: traduzirErro(res.error) };
      const perfil = await loadPerfil(res.data.user);
      if (!perfil) {
        await sb.auth.signOut();
        return { ok: false, error: 'Perfil da conta não encontrado. Contate a secretaria.' };
      }
      state.sessao = perfil;
      await sync();
      return { ok: true, sessao: perfil };
    },

    criarConta: async function (dados) {
      const emailNorm = String(dados.email || '').trim().toLowerCase();
      const res = await sb.auth.signUp({
        email: emailNorm,
        password: dados.senha,
        options: { data: { nome: dados.nome, matricula: dados.matricula } }
      });
      if (res.error) return { ok: false, error: traduzirErro(res.error) };
      if (!res.data.session || !res.data.user) {
        return { ok: false, error: 'Conta criada, mas o servidor pediu confirmação por e-mail.' };
      }
      let perfil = await loadPerfil(res.data.user);
      if (!perfil) {
        const ins = await sb.from('perfis').upsert({
          id: res.data.user.id,
          nome: dados.nome,
          email: emailNorm,
          matricula: dados.matricula,
          perfil: 'usuario'
        });
        if (ins.error) return { ok: false, error: traduzirErro(ins.error) };
        perfil = await loadPerfil(res.data.user);
      }
      state.sessao = perfil;
      await sync();
      return { ok: true, sessao: perfil };
    },

    sair: async function () {
      await sb.auth.signOut();
      state.sessao = null;
      await sync();
    },

    /* RF03 + RF04 + múltiplas fotos (até 5) */
    cadastrar: async function (dados) {
      const sensivel = !!dados.sensivel || dados.categoria === 'documentos';
      const fotosOrig = Array.isArray(dados.fotos) ? dados.fotos : (dados.foto ? [dados.foto] : []);
      const fotosUrls = await uploadFotos(fotosOrig, sensivel);
      const res = await sb.rpc('cadastrar_item', {
        p_nome: dados.nome,
        p_categoria: dados.categoria,
        p_descricao: dados.descricao,
        p_local: dados.local,
        p_achado_em: dados.achadoEm,
        p_foto: fotosUrls[0] || null,
        p_sensivel: sensivel,
        p_fotos: fotosUrls
      });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return find(res.data) || { id: res.data };
    },

    /* RF10 + RF11 + RF19 */
    solicitar: async function (id) {
      const res = await sb.rpc('solicitar_item', { p_item_id: id });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    cancelarSolicitacao: async function (id) {
      const res = await sb.rpc('cancelar_solicitacao', { p_item_id: id });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    /* RF12 + RF13 */
    aprovar: async function (id) {
      const res = await sb.rpc('aprovar_solicitacao', { p_item_id: id });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    recusar: async function (id, motivo) {
      const res = await sb.rpc('recusar_solicitacao', { p_item_id: id, p_motivo: motivo });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    /* RF14 + RF15 + RF19 */
    devolver: async function (id, dados) {
      const res = await sb.rpc('registrar_devolucao', {
        p_item_id: id,
        p_nome: dados.nome,
        p_matricula: dados.matricula,
        p_criterio: dados.criterio,
        p_obs: dados.obs || ''
      });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    /* RF20 */
    destinar: async function (id, dados) {
      const res = await sb.rpc('registrar_destinacao', {
        p_item_id: id,
        p_tipo: dados.tipo,
        p_destinatario: dados.destinatario || '',
        p_justificativa: dados.justificativa,
        p_data: dados.data
      });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    /* RF16 */
    salvarConfig: async function (patch) {
      const update = {};
      if (patch.prazoDias !== undefined) update.prazo_dias = patch.prazoDias;
      if (patch.horario !== undefined) update.horario = patch.horario;
      if (patch.localRetirada !== undefined) update.local_retirada = patch.localRetirada;
      if (patch.criterios !== undefined) update.criterios = patch.criterios;
      if (patch.categorias !== undefined) update.categorias = patch.categorias;
      const res = await sb.from('config').update(update).eq('id', 1);
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
    },

    /* RF17 + RNF06: pg_cron roda diariamente; o gestor também pode acionar sob demanda */
    verificarPrazos: async function () {
      if (!isGestor()) return 0;
      const res = await sb.rpc('verificar_prazos');
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return Number(res.data) || 0;
    },

    /* RF05: categorias editáveis pelo gestor */
    adicionarCategoria: async function (nome) {
      if (!isGestor()) return { ok: false, error: 'Apenas o gestor pode editar categorias.' };
      const limpo = String(nome || '').trim();
      if (!limpo) return { ok: false, error: 'Informe o nome da categoria.' };
      if (state.config.categorias.some(function (c) { return c.nome.toLowerCase() === limpo.toLowerCase(); })) {
        return { ok: false, error: 'Já existe uma categoria com esse nome.' };
      }
      const paleta = LP.CAT_PALETA || [{ cor: '#ECEFEA', tinta: '#4F5E53' }];
      const tom = paleta[state.config.categorias.length % paleta.length];
      const cat = { id: slugCategoria(limpo), nome: limpo, cor: tom.cor, tinta: tom.tinta };
      const novas = state.config.categorias.slice();
      const idxOutros = novas.findIndex(function (c) { return c.id === 'outros'; });
      if (idxOutros >= 0) novas.splice(idxOutros, 0, cat);
      else novas.push(cat);
      await this.salvarConfig({ categorias: novas });
      return { ok: true, cat: cat };
    },

    renomearCategoria: async function (id, novoNome) {
      if (!isGestor()) return { ok: false, error: 'Apenas o gestor pode editar categorias.' };
      const limpo = String(novoNome || '').trim();
      if (!limpo) return { ok: false, error: 'Informe o nome da categoria.' };
      const existe = state.config.categorias.find(function (c) { return c.id === id; });
      if (!existe) return { ok: false, error: 'Categoria não encontrada.' };
      if (state.config.categorias.some(function (c) { return c.id !== id && c.nome.toLowerCase() === limpo.toLowerCase(); })) {
        return { ok: false, error: 'Já existe uma categoria com esse nome.' };
      }
      const novas = state.config.categorias.map(function (c) {
        return c.id === id ? Object.assign({}, c, { nome: limpo }) : c;
      });
      await this.salvarConfig({ categorias: novas });
      return { ok: true, cat: novas.find(function (c) { return c.id === id; }) };
    },

    removerCategoria: async function (id) {
      if (!isGestor()) return { ok: false, error: 'Apenas o gestor pode remover categorias.' };
      if (id === 'outros' || state.config.categorias.length <= 1) {
        return { ok: false, error: 'A categoria Outros é padrão e não pode ser removida.' };
      }
      const idx = state.config.categorias.findIndex(function (c) { return c.id === id; });
      if (idx < 0) return { ok: false, error: 'Categoria não encontrada.' };
      const novas = state.config.categorias.filter(function (c) { return c.id !== id; });
      const res = await sb.rpc('remover_categoria_e_migrar', { p_cat_id: id, p_novas_categorias: novas });
      if (res.error) return { ok: false, error: traduzirErro(res.error) };
      if (LP.ui && LP.ui.cat === id) LP.ui.cat = '';
      if (LP.uiAband && LP.uiAband.cat === id) LP.uiAband.cat = '';
      await sync();
      return { ok: true, movidos: Number(res.data) || 0 };
    },

    /* RF06 + RF02: edição e remoção de item restritas ao gestor */
    editarItem: async function (id, dados) {
      if (!isGestor()) throw new Error('Apenas o gestor pode editar cadastros.');
      const sensivel = !!dados.sensivel;
      const atual = find(id);
      const fotosInput = Array.isArray(dados.fotos)
        ? dados.fotos
        : (dados.foto !== undefined ? (dados.foto ? [dados.foto] : []) : (atual && Array.isArray(atual.fotos) ? atual.fotos : []));
      const fotosUrls = await uploadFotos(fotosInput, sensivel);
      const res = await sb.rpc('editar_item', {
        p_item_id: id,
        p_nome: dados.nome,
        p_categoria: dados.categoria,
        p_descricao: dados.descricao,
        p_local: dados.local,
        p_achado_em: dados.achadoEm,
        p_foto: fotosUrls[0] || null,
        p_sensivel: sensivel,
        p_fotos: fotosUrls
      });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return find(id);
    },

    /* RF06 (evolução Issue #40): edição pelo próprio autor enquanto o item estiver Disponível */
    editarProprioItem: async function (id, dados) {
      if (!state.sessao) throw new Error('Entre na sua conta para editar o item.');
      const atual = find(id);
      if (atual && !LP.ehMeuCadastro(atual, state.sessao)) {
        throw new Error('Você só pode editar itens cadastrados por você.');
      }
      if (atual && atual.status !== 'disponivel') {
        throw new Error('Só é possível editar itens que ainda estão disponíveis.');
      }
      const sensivel = !!dados.sensivel || dados.categoria === 'documentos';
      const fotosInput = Array.isArray(dados.fotos)
        ? dados.fotos
        : (dados.foto !== undefined ? (dados.foto ? [dados.foto] : []) : (atual && Array.isArray(atual.fotos) ? atual.fotos : []));
      const fotosUrls = await uploadFotos(fotosInput, sensivel);
      const res = await sb.rpc('editar_proprio_item', {
        p_item_id: id,
        p_nome: dados.nome,
        p_categoria: dados.categoria,
        p_descricao: dados.descricao,
        p_local: dados.local,
        p_achado_em: dados.achadoEm,
        p_foto: fotosUrls[0] || null,
        p_sensivel: sensivel,
        p_fotos: fotosUrls
      });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return find(id);
    },

    removerItem: async function (id) {
      if (!isGestor()) throw new Error('Apenas o gestor pode remover cadastros.');
      const res = await sb.rpc('remover_item', { p_item_id: id });
      if (res.error) throw new Error(traduzirErro(res.error));
      await sync();
      return !!res.data;
    },

    /* Comentários nos itens do catálogo (Issue #10) */
    listarComentarios: async function (itemId) {
      if (!itemId) return [];
      const res = await sb
        .from('comentarios')
        .select('id, item_id, usuario_id, autor_nome, texto, criado_em')
        .eq('item_id', itemId)
        .order('criado_em', { ascending: true });
      if (res.error) throw new Error(traduzirErro(res.error));
      return (res.data || []).map(function (c) {
        return {
          id: c.id,
          itemId: c.item_id,
          usuarioId: c.usuario_id,
          autorNome: c.autor_nome,
          texto: c.texto,
          criadoEm: c.criado_em
        };
      });
    },

    publicarComentario: async function (itemId, texto) {
      if (!state.sessao) throw new Error('Entre na sua conta para comentar.');
      const limpo = String(texto || '').trim();
      if (!limpo) throw new Error('Escreva um comentário antes de enviar.');
      if (limpo.length > 500) throw new Error('O comentário pode ter no máximo 500 caracteres.');
      const res = await sb
        .from('comentarios')
        .insert({
          item_id: itemId,
          usuario_id: state.sessao.id,
          autor_nome: state.sessao.nome,
          texto: limpo
        })
        .select('id, item_id, usuario_id, autor_nome, texto, criado_em')
        .single();
      if (res.error) throw new Error(traduzirErro(res.error));
      const c = res.data;
      return {
        id: c.id,
        itemId: c.item_id,
        usuarioId: c.usuario_id,
        autorNome: c.autor_nome,
        texto: c.texto,
        criadoEm: c.criado_em
      };
    },

    excluirComentario: async function (comentarioId) {
      if (!state.sessao) throw new Error('Entre na sua conta para excluir comentários.');
      const res = await sb
        .from('comentarios')
        .delete()
        .eq('id', comentarioId)
        .select('id');
      if (res.error) throw new Error(traduzirErro(res.error));
      if (!res.data || !res.data.length) {
        throw new Error('Comentário não encontrado ou sem permissão para excluir.');
      }
      return true;
    }
  };
})(window.LP);
