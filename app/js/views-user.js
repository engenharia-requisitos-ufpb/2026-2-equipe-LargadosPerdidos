/* Telas do usuário (celular): 1 Login · 2 Catálogo · 3 Detalhe e retirada · 4 Cadastrar · 5 Abandonados */
(function (LP) {
  const I = LP.icon, E = LP.esc;
  const MAX_FOTO_BYTES = 13 * 1024 * 1024;
  LP.ui = LP.ui || { q: '', cat: '', local: '', periodo: '', ordem: 'recentes', ordemAberta: false, filtrosAbertos: false, mostrarCodigo: false };
  if (!LP.ui.ordem) LP.ui.ordem = 'recentes';
  LP.uiAband = LP.uiAband || { q: '', cat: '', local: '', periodo: '', ordem: 'recentes', ordemAberta: false, filtrosAbertos: false, mostrarCodigo: false };
  if (!LP.uiAband.ordem) LP.uiAband.ordem = 'recentes';
  LP.views = LP.views || {};
  LP.actions = LP.actions || {};

  /* ---------- peças compartilhadas ---------- */
  LP.statusChip = function (status) {
    const s = LP.STATUS[status];
    return '<span class="chip ' + s.cls + '">' + s.nome + '</span>';
  };

  LP.statusChipUsuario = function (item, sessao) {
    const s = sessao !== undefined ? sessao : (LP.store && LP.store.state && LP.store.state.sessao);
    if (
      item &&
      item.status === 'solicitado' &&
      item.solicitacao &&
      item.solicitacao.estado === 'aprovada' &&
      s && s.matricula &&
      item.solicitacao.matricula === s.matricula
    ) {
      return '<span class="chip st-ok">Aprovada</span>';
    }
    return LP.statusChip(item.status);
  };

  LP.thumb = function (item, size, opts) {
    const c = LP.categoria(item.categoria);
    const cls = 'thumb thumb-' + (size || 'md');
    if (item.sensivel) {
      return '<div class="' + cls + ' thumb-hidden" title="Foto não divulgada">' + I('eyeOff', size === 'lg' ? 34 : 22) +
        (size === 'lg' ? '<span>Foto não divulgada<br><small>item de alto valor ou com dados pessoais</small></span>' : '') + '</div>';
    }
    if (item.foto) {
      if (size === 'lg' || (opts && opts.zoomable)) {
        return '<button type="button" class="' + cls + ' thumb-zoomable" data-action="abrir-foto" data-src="' + E(item.foto) + '" data-title="' + E(item.nome) + '" aria-label="Ampliar foto: ' + E(item.nome) + '">' +
          '<img src="' + E(item.foto) + '" alt="Foto: ' + E(item.nome) + '">' +
          '<span class="thumb-zoom-hint" aria-hidden="true">' + I('zoomIn', size === 'lg' ? 16 : 14) + (size === 'lg' ? '<span>Ampliar</span>' : '') + '</span>' +
          '</button>';
      }
      return '<div class="' + cls + '"><img src="' + E(item.foto) + '" alt="Foto: ' + E(item.nome) + '"></div>';
    }
    return '<div class="' + cls + '" style="--tile:' + c.cor + ';--ink-tile:' + c.tinta + '">' + I(LP.catIcon(c.id), size === 'lg' ? 64 : size === 'sm' ? 22 : 30) + '</div>';
  };

  /* Múltiplas fotos por item (Issue #14): oculta todas quando sensivel = true (RNF09). */
  LP.itemFotos = function (item) {
    if (!item || item.sensivel) return [];
    if (Array.isArray(item.fotos) && item.fotos.length) return item.fotos;
    return item.foto ? [item.foto] : [];
  };

  function galeriaConteudo(item) {
    const fotos = LP.itemFotos(item);
    if (item.sensivel || fotos.length <= 1) return LP.thumb(item, 'lg');
    LP.ui.galeriaIdx = LP.ui.galeriaIdx || {};
    const idx = Math.min(fotos.length - 1, Math.max(0, LP.ui.galeriaIdx[item.id] || 0));
    const atual = fotos[idx];
    return '<div class="gallery">' +
      '<div class="gallery-stage">' +
      '<button type="button" class="thumb thumb-lg thumb-zoomable" data-action="abrir-foto" data-src="' + E(atual) + '" data-title="' + E(item.nome + ' (' + (idx + 1) + '/' + fotos.length + ')') + '" aria-label="Ampliar foto ' + (idx + 1) + ' de ' + fotos.length + '">' +
      '<img src="' + E(atual) + '" alt="Foto ' + (idx + 1) + ' de ' + fotos.length + ': ' + E(item.nome) + '">' +
      '<span class="thumb-zoom-hint" aria-hidden="true">' + I('zoomIn', 16) + '<span>Ampliar</span></span>' +
      '</button>' +
      '<button type="button" class="gallery-nav gallery-prev" data-action="galeria-nav" data-id="' + E(item.id) + '" data-dir="-1" aria-label="Foto anterior">' + I('back', 20) + '</button>' +
      '<button type="button" class="gallery-nav gallery-next" data-action="galeria-nav" data-id="' + E(item.id) + '" data-dir="1" aria-label="Próxima foto">' + I('chevron', 20) + '</button>' +
      '<span class="gallery-counter" aria-live="polite">' + (idx + 1) + ' / ' + fotos.length + '</span>' +
      '</div>' +
      '<div class="gallery-thumbs" role="tablist" aria-label="Miniaturas das fotos">' +
      fotos.map(function (url, i) {
        const on = i === idx;
        return '<button type="button" role="tab" class="gallery-thumb' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-action="galeria-ir" data-id="' + E(item.id) + '" data-idx="' + i + '" aria-label="Ver foto ' + (i + 1) + '">' +
          '<img src="' + E(url) + '" alt=""></button>';
      }).join('') +
      '</div></div>';
  }

  LP.galeria = function (item) {
    return '<div data-region="galeria" data-item-id="' + E(item.id) + '">' + galeriaConteudo(item) + '</div>';
  };

  function atualizarGaleria(itemId) {
    const it = LP.store.item(itemId);
    if (!it) return;
    document.querySelectorAll('[data-region="galeria"][data-item-id="' + itemId + '"]').forEach(function (el) {
      el.innerHTML = galeriaConteudo(it);
    });
  }

  LP.actions['galeria-nav'] = function (el) {
    const it = LP.store.item(el.dataset.id);
    if (!it) return;
    const fotos = LP.itemFotos(it);
    if (fotos.length <= 1) return;
    LP.ui.galeriaIdx = LP.ui.galeriaIdx || {};
    const cur = LP.ui.galeriaIdx[it.id] || 0;
    const dir = Number(el.dataset.dir) || 1;
    LP.ui.galeriaIdx[it.id] = (cur + dir + fotos.length) % fotos.length;
    atualizarGaleria(it.id);
  };

  LP.actions['galeria-ir'] = function (el) {
    const it = LP.store.item(el.dataset.id);
    if (!it) return;
    const fotos = LP.itemFotos(it);
    const idx = Number(el.dataset.idx);
    if (!(idx >= 0 && idx < fotos.length)) return;
    LP.ui.galeriaIdx = LP.ui.galeriaIdx || {};
    LP.ui.galeriaIdx[it.id] = idx;
    atualizarGaleria(it.id);
  };

  LP.renderFotosInput = function (fotos, opts) {
    const lista = Array.isArray(fotos) ? fotos : [];
    const max = LP.MAX_FOTOS_ITEM || 5;
    if (!lista.length) {
      return '<label class="photo-drop">' + I('camera', 30) +
        '<strong>Adicionar fotos</strong>' +
        '<span>Opcional · até ' + max + ' fotos · JPG, PNG ou WebP até 13 MB</span>' +
        '<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-input="' + E(opts.inputName) + '" class="sr-only"></label>';
    }
    return '<div class="photo-multi">' +
      '<div class="photo-multi-head">' +
      '<span><strong>Fotos</strong> <small>(' + lista.length + '/' + max + ')</small></span>' +
      (lista.length < max
        ? '<label class="btn btn-ghost btn-sm photo-change-btn">' + I('plus', 15) + 'Adicionar<input type="file" accept="image/jpeg,image/png,image/webp" multiple data-input="' + E(opts.inputName) + '" class="sr-only"></label>'
        : '<span class="muted small">Limite atingido</span>') +
      '</div>' +
      '<div class="photo-multi-grid">' +
      lista.map(function (url, idx) {
        return '<div class="photo-tile">' +
          '<button type="button" class="photo-tile-img" data-action="abrir-foto" data-src="' + E(url) + '" data-title="' + E((opts.title || 'Foto do item') + ' (' + (idx + 1) + '/' + lista.length + ')') + '" aria-label="Ampliar foto ' + (idx + 1) + '">' +
          '<img src="' + E(url) + '" alt="Pré-visualização da foto ' + (idx + 1) + '">' +
          (idx === 0 ? '<span class="photo-tile-badge">Capa</span>' : '') +
          '</button>' +
          '<div class="photo-tile-bar">' +
          (idx > 0
            ? '<button type="button" class="photo-tile-act" data-action="' + E(opts.coverAction) + '" data-idx="' + idx + '" title="Definir como foto principal">Capa</button>'
            : '<span class="photo-tile-cap">Principal</span>') +
          '<button type="button" class="photo-tile-del" data-action="' + E(opts.removeAction) + '" data-idx="' + idx + '" aria-label="Remover foto ' + (idx + 1) + '" title="Remover foto">' + I('trash', 14) + '</button>' +
          '</div></div>';
      }).join('') +
      '</div></div>';
  };

  LP.adicionarFotosArquivos = function (fileList, targetObj, onRender) {
    const files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    const max = LP.MAX_FOTOS_ITEM || 5;
    if (!Array.isArray(targetObj.fotos)) targetObj.fotos = [];
    const restante = max - targetObj.fotos.length;
    if (restante <= 0) {
      LP.toast('Limite máximo de ' + max + ' fotos por item.', 'error');
      return;
    }
    if (files.length > restante) {
      LP.toast('Limite de ' + max + ' fotos por item. Apenas ' + restante + (restante === 1 ? ' foi adicionada.' : ' foram adicionadas.'), 'info');
    }
    const escolhidos = files.slice(0, restante);
    escolhidos.forEach(function (file) {
      let token = null;
      LP.lerFotoArquivo(file,
        function (dataUrl) {
          if (targetObj.fotos.length >= max) return;
          token = dataUrl;
          targetObj.fotos.push(dataUrl);
          targetObj.foto = targetObj.fotos[0] || null;
          onRender();
        },
        function (resized) {
          const idx = targetObj.fotos.indexOf(token);
          if (idx >= 0) {
            targetObj.fotos[idx] = resized;
            token = resized;
            targetObj.foto = targetObj.fotos[0] || null;
          }
        },
        function (msg, clearPreview) {
          if (clearPreview && token) {
            const idx = targetObj.fotos.indexOf(token);
            if (idx >= 0) {
              targetObj.fotos.splice(idx, 1);
              targetObj.foto = targetObj.fotos[0] || null;
              onRender();
            }
          }
          LP.toast(msg, 'error');
        }
      );
    });
  };

  function header(title, opts) {
    opts = opts || {};
    const s = LP.store.state.sessao;
    const navLinks = [
      ['catalogo', 'Achados', 'search'],
      ['abandonados', 'Abandonados', 'box'],
      ['perfil', 'Perfil', 'user']
    ];
    const deskNav = opts.back ? ''
      : '<a href="#/catalogo" class="d-brand" aria-label="Início"><img src="assets/mascote.webp" alt="" width="36" height="36"><span>Largados <b>&amp; Perdidos</b></span></a>' +
        '<nav class="d-nav" aria-label="Navegação principal">' + navLinks.map(function (n) {
          const on = opts.nav === n[0];
          return '<a href="#/' + n[0] + '" class="d-link' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' +
            '<span class="d-ic">' + I(n[2], 18) + '</span><span>' + n[1] + '</span></a>';
        }).join('') + '</nav>';
    const deskCta = opts.back ? ''
      : '<a class="btn btn-lime btn-sm d-cta' + (opts.nav === 'cadastrar' ? ' on' : '') + '" href="#/cadastrar">' + I('plus', 15) + 'Cadastrar</a>';
    return '<header class="m-header' + (opts.dark ? ' m-header-dark' : '') + (opts.back ? ' m-header-back' : '') + '">' +
      (opts.back ? '<a class="icon-btn" href="' + opts.back + '" aria-label="Voltar">' + I('back', 22) + '</a>' : '<a href="#/catalogo" class="m-logo-link" aria-label="Início"><img class="m-logo" src="assets/mascote.webp" alt="" width="34" height="34"></a>') +
      '<div class="m-title"><h1>' + title + '</h1>' + (opts.sub ? '<p>' + opts.sub + '</p>' : '') + '</div>' +
      deskNav +
      '<div class="header-actions">' +
      deskCta +
      (opts.right || (!s ? '<a class="btn btn-header-ghost btn-sm" href="#/login">Entrar</a>' : '')) +
      (s && s.perfil === 'gestor' ? '<a class="btn btn-header-ghost btn-sm" href="#/secretaria/solicitacoes">' + I('shield', 16) + 'Secretaria</a>' : '') +
      (s && s.perfil === 'usuario' ? '<button type="button" class="btn btn-header-ghost btn-sm btn-header-logout" data-action="sair" aria-label="Sair da conta" title="Sair">' + I('logout', 16) + '<span class="btn-header-label">Sair</span></button>' : '') +
      '</div></header>';
  }

  function tabbar(active) {
    const tabs = [
      ['catalogo', 'Achados', 'search'],
      ['cadastrar', 'Cadastrar', 'plus'],
      ['abandonados', 'Abandonados', 'box'],
      ['perfil', 'Perfil', 'user']
    ];
    return '<nav class="tabbar" aria-label="Navegação principal">' + tabs.map(function (t) {
      const on = t[0] === active;
      return '<a href="#/' + t[0] + '" class="tab' + (on ? ' on' : '') + (t[0] === 'cadastrar' ? ' tab-cta' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-ic">' + I(t[2], 22) + '</span><span>' + t[1] + '</span></a>';
    }).join('') + '</nav>';
  }

  function screen(body, opts) {
    opts = opts || {};
    return '<div class="m-screen' + (opts.tabs ? ' has-tabs' : '') + (opts.footer ? ' has-footer' : '') + '">' + body +
      (opts.footer ? '<div class="m-footer">' + opts.footer + '</div>' : '') +
      (opts.tabs ? tabbar(opts.tabs) : '') + '</div>';
  }

  function opcoesLocais(selecionado) {
    return LP.LOCAIS_GRUPOS.map(function (g) {
      return '<optgroup label="' + E(g.grupo) + '">' + g.locais.map(function (l) {
        return '<option value="' + E(l) + '"' + (selecionado === l ? ' selected' : '') + '>' + E(l) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }
  LP.opcoesLocais = opcoesLocais;

  function prazoMeta(it) {
    const dias = LP.diasRestantes(it);
    const dataLim = LP.fmt.curta(LP.dataLimite(it));
    if (dias < 0) return '<p class="meta meta-expired">' + I('clock', 14) + 'Prazo venceu em ' + dataLim + '</p>';
    if (dias === 0) return '<p class="meta meta-expired">' + I('clock', 14) + 'Prazo vence hoje (' + dataLim + ')</p>';
    if (dias === 1) return '<p class="meta meta-expired">' + I('clock', 14) + 'Vence amanhã (' + dataLim + ')</p>';
    if (dias <= 7) return '<p class="meta meta-expired">' + I('clock', 14) + 'Vence em ' + dias + ' dias (' + dataLim + ')</p>';
    return '<p class="meta">' + I('clock', 14) + 'Guarda até ' + dataLim + ' (' + dias + ' dias)</p>';
  }

  function itemCard(it) {
    const c = LP.categoria(it.categoria);
    const rel = LP.fmt.relativo(it.achadoEm);
    return '<a class="item-card" href="#/item/' + it.id + '">' + LP.thumb(it, 'md') +
      '<div class="item-card-body">' +
      '<div class="item-card-top"><div class="item-card-kicker">' + (LP.ui.mostrarCodigo ? '<span class="item-code">' + E(it.id) + '</span>' : '') + '<span class="cat-label" style="--ink-tile:' + c.tinta + '">' + E(c.nome) + '</span></div>' + LP.statusChipUsuario(it) + '</div>' +
      '<h3>' + E(it.nome) + '</h3>' +
      '<p class="meta">' + I('pin', 14) + E(it.local) + '</p>' +
      '<p class="meta' + (rel === 'hoje' ? ' meta-today' : '') + '">' + I('calendar', 14) + 'Achado ' + rel + '</p>' +
      (LP.ui.ordem === 'prazo' ? prazoMeta(it) : '') +
      '</div></a>';
  }

  /* ---------- 1 · Login (RF01, RF02) ---------- */
  function nomeDoEmail(email) {
    return email.split('@')[0].split(/[._-]+/).filter(Boolean)
      .map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join(' ');
  }

  LP.views.login = function () {
    const cadastro = !!LP.ui.modoCadastro;
    const emailSalvo = LP.ui.ultimoEmail || '';
    const card = cadastro
      ? '<form class="login-card" data-form="criar-conta" novalidate>' +
        '<h2>Criar conta</h2>' +
        '<p class="hint">Cadastre-se com seu e-mail (institucional ou pessoal).</p>' +
        '<label class="field"><span>E-mail</span>' +
        '<input type="email" name="email" autocomplete="username" placeholder="nome@academico.ufpb.br" value="' + E(emailSalvo) + '" required></label>' +
        '<label class="field"><span>Nome completo</span><input name="nome" autocomplete="name" placeholder="Nome e sobrenome" value="' + E(emailSalvo ? nomeDoEmail(emailSalvo) : '') + '" required></label>' +
        '<label class="field"><span>Matrícula</span><input name="matricula" inputmode="numeric" autocomplete="off" placeholder="Ex.: 20240012345" required></label>' +
        '<label class="field"><span>Crie uma senha</span><div class="pw-wrap"><input type="password" name="senha" autocomplete="new-password" minlength="6" placeholder="Mínimo de 6 caracteres" required>' +
        '<button type="button" class="icon-btn pw-toggle" data-action="toggle-senha" aria-label="Mostrar senha" aria-pressed="false">' + I('eye', 18) + '</button></div></label>' +
        '<p class="hint">Usamos nome e matrícula só para registrar quem cadastrou, pediu ou retirou um item.</p>' +
        '<p class="form-error" data-error hidden></p>' +
        '<button class="btn btn-primary btn-block" type="submit">Criar conta e entrar</button>' +
        '<button type="button" class="link-btn center" data-action="voltar-login">Já tenho conta · Entrar</button>' +
        '</form>'
      : '<form class="login-card" data-form="login" novalidate>' +
        '<h2>Entrar</h2>' +
        '<p class="hint">Use seu e-mail e senha para acessar.</p>' +
        '<label class="field"><span>E-mail</span>' +
        '<input type="email" name="email" autocomplete="username" placeholder="nome@academico.ufpb.br" value="' + E(emailSalvo) + '" required></label>' +
        '<label class="field"><span>Senha</span>' +
        '<div class="pw-wrap"><input type="password" name="senha" autocomplete="current-password" placeholder="Sua senha" required>' +
        '<button type="button" class="icon-btn pw-toggle" data-action="toggle-senha" aria-label="Mostrar senha" aria-pressed="false">' + I('eye', 18) + '</button></div></label>' +
        '<p class="form-error" data-error hidden></p>' +
        '<button class="btn btn-primary btn-block" type="submit">Entrar</button>' +
        '<button type="button" class="link-btn center" data-action="abrir-cadastro">Primeiro acesso? Criar conta</button>' +
        '</form>';
    return '<div class="m-screen login">' +
      '<div class="login-hero">' +
      '<div class="login-emblem"><img src="assets/mascote.webp" alt="Mascote: jacaré detetive com lupa" width="144" height="144"></div>' +
      '<h1>Largados<br><span>&amp; Perdidos</span></h1>' +
      '<p class="tagline">Achados e perdidos do Centro de Informática</p>' +
      '</div><div class="login-right">' + card +
      '<a class="login-public" href="#/catalogo">Ver o catálogo sem entrar ' + I('chevron', 16) + '</a>' +
      '</div></div>';
  };

  LP.forms = LP.forms || {};
  function depoisDeEntrar(s) {
    const destino = LP.afterLogin;
    LP.afterLogin = null;
    LP.ui.modoCadastro = false;
    LP.toast('Bem-vindo(a), ' + s.nome.split(' ')[0] + '!');
    if (s.perfil === 'gestor') LP.go(destino && destino.indexOf('#/secretaria') === 0 ? destino : '#/secretaria/solicitacoes');
    else LP.go(destino && destino.indexOf('#/secretaria') !== 0 ? destino : '#/catalogo');
  }
  LP.forms.login = async function (form) {
    const email = form.email.value.trim().toLowerCase();
    const senha = form.senha.value;
    const err = form.querySelector('[data-error]');
    const btn = form.querySelector('[type=submit]');
    function erro(msg, campo) { err.textContent = msg; err.hidden = false; if (campo) campo.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro('Informe um e-mail válido.', form.email);
    if (!senha) return erro('Informe sua senha.', form.senha);
    LP.ui.ultimoEmail = email;
    err.hidden = true;
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Entrando…'; }
    try {
      const res = await LP.store.autenticar(email, senha);
      if (!res.ok) {
        if (btn) { btn.disabled = false; btn.textContent = label; }
        return erro(res.error || 'E-mail ou senha incorretos.', form.senha);
      }
      depoisDeEntrar(res.sessao);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      erro((e && e.message) || 'Não foi possível entrar agora.');
    }
  };
  LP.forms['criar-conta'] = async function (form) {
    const f = form.elements, err = form.querySelector('[data-error]');
    const btn = form.querySelector('[type=submit]');
    const email = f.email.value.trim().toLowerCase();
    const nome = f.nome.value.trim(), mat = f.matricula.value.trim(), senha = f.senha.value;
    function erro(msg, campo) { err.textContent = msg; err.hidden = false; if (campo) campo.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro('Informe um e-mail válido.', f.email);
    if (nome.split(/\s+/).length < 2) return erro('Informe nome e sobrenome.', f.nome);
    if (!/^\d{6,12}$/.test(mat)) return erro('A matrícula deve ter só números (6 a 12 dígitos).', f.matricula);
    if (senha.length < 6) return erro('A senha precisa ter pelo menos 6 caracteres.', f.senha);
    LP.ui.ultimoEmail = email;
    err.hidden = true;
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Criando conta…'; }
    try {
      const res = await LP.store.criarConta({ email: email, nome: nome, matricula: mat, senha: senha });
      if (!res.ok) {
        if (btn) { btn.disabled = false; btn.textContent = label; }
        return erro(res.error || 'Não foi possível criar a conta.');
      }
      depoisDeEntrar(res.sessao);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      erro((e && e.message) || 'Não foi possível criar a conta agora.');
    }
  };
  LP.actions['abrir-cadastro'] = function (el) {
    const form = el.closest('form');
    if (form && form.email && form.email.value.trim()) LP.ui.ultimoEmail = form.email.value.trim().toLowerCase();
    LP.ui.modoCadastro = true;
    LP.render();
  };
  LP.actions['voltar-login'] = function (el) {
    const form = el.closest('form');
    if (form && form.email && form.email.value.trim()) LP.ui.ultimoEmail = form.email.value.trim().toLowerCase();
    LP.ui.modoCadastro = false;
    LP.render();
  };
  LP.actions['toggle-senha'] = function (el) {
    const wrap = el.closest('.pw-wrap');
    const inp = wrap && wrap.querySelector('input');
    if (!inp) return;
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    el.setAttribute('aria-pressed', show ? 'true' : 'false');
    el.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
    el.innerHTML = I(show ? 'eyeOff' : 'eye', 18);
  };

  /* ---------- 2 · Catálogo de achados (RF07, RF08, RF09) ---------- */
  function filtrar() {
    const ui = LP.ui, q = ui.q.trim().toLowerCase();
    const limite = ui.periodo ? Date.now() - Number(ui.periodo) * LP.DAY : 0;
    const filtrados = LP.store.state.itens
      .filter(function (it) {
        return it.status === 'disponivel' ||
          (it.status === 'solicitado' && (!it.solicitacao || it.solicitacao.statusOrigem !== 'abandonado'));
      })
      .filter(function (it) { return !ui.cat || it.categoria === ui.cat; })
      .filter(function (it) { return !ui.local || it.local === ui.local; })
      .filter(function (it) { return !limite || new Date(it.achadoEm).getTime() >= limite; })
      .filter(function (it) {
        if (!q) return true;
        return (it.nome + ' ' + it.descricao + ' ' + it.local + ' ' + it.id + ' ' + LP.categoria(it.categoria).nome).toLowerCase().indexOf(q) >= 0;
      });
    return LP.ordenarItens(filtrados, ui.ordem, { campoData: 'achadoEm' });
  }

  function catalogoContagem(itens) {
    const lista = itens || filtrar();
    const ui = LP.ui;
    const ativos = (ui.local ? 1 : 0) + (ui.periodo ? 1 : 0);
    const temFiltro = !!(ui.q || ui.cat || ativos);
    const ordemAlterada = !!(ui.ordem && ui.ordem !== 'recentes');
    return '<span><strong>' + lista.length + '</strong> ' + (lista.length === 1 ? 'item encontrado' : 'itens encontrados') + '</span>' +
      (temFiltro
        ? '<button type="button" class="link-btn" data-action="limpar-filtros">Limpar filtros</button>'
        : (ordemAlterada ? '<button type="button" class="link-btn" data-action="resetar-ordem">Ordem padrão</button>' : ''));
  }

  function catalogoLista(itens) {
    const lista = itens || filtrar();
    if (!lista.length) {
      return '<div class="empty"><img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Nada por aqui</h3>' +
        '<p>Nenhum item combina com a busca. Tente outra palavra ou limpe os filtros.</p></div>';
    }
    return '<div class="item-list">' + lista.map(itemCard).join('') + '</div>';
  }

  function sortStateForScope(scope) {
    if (scope === 'gestor') return LP.gui || null;
    if (scope === 'abandonados') return LP.uiAband;
    return LP.ui;
  }

  LP.renderSortControl = function (opts) {
    opts = opts || {};
    const scope = opts.scope || 'user';
    const options = Array.isArray(opts.options) && opts.options.length ? opts.options : LP.ORDENACOES;
    const defaultId = opts.defaultValue || (options[0] && options[0].id) || 'recentes';
    const currentId = opts.value || defaultId;
    const open = !!opts.open;
    const compact = !!opts.compact;
    const id = opts.id || ('sort-' + scope);
    const current = options.find(function (o) { return o.id === currentId; }) || options[0];
    const active = current.id !== defaultId;
    const iconSize = compact ? 18 : 20;
    const caretSize = compact ? 16 : 18;
    return '<div class="sort-field' + (compact ? ' sort-field-inline' : '') + (open ? ' is-open' : '') + '" data-sort-root="' + E(scope) + '">' +
      '<span class="sort-field-label" id="' + E(id) + '-label">' + E(opts.label || 'Ordenar por') + '</span>' +
      '<div class="sort-dropdown">' +
      '<button type="button" class="sort-trigger' + (active ? ' on' : '') + '"' +
      ' data-action="toggle-sort" data-scope="' + E(scope) + '"' +
      ' aria-haspopup="listbox" aria-expanded="' + (open ? 'true' : 'false') + '"' +
      ' aria-labelledby="' + E(id) + '-label ' + E(id) + '-val">' +
      '<span class="sort-icon" aria-hidden="true">' + I('sort', iconSize) + '</span>' +
      '<span class="sort-value" id="' + E(id) + '-val">' + E(current.nome) + '</span>' +
      '<span class="sort-caret" aria-hidden="true">' + I('chevronDown', caretSize) + '</span>' +
      '</button>' +
      '<ul class="sort-menu" role="listbox" aria-labelledby="' + E(id) + '-label"' + (open ? '' : ' hidden') + '>' +
      options.map(function (o) {
        const sel = o.id === current.id;
        return '<li role="presentation"><button type="button" role="option" class="sort-option' + (sel ? ' is-selected' : '') + '"' +
          ' aria-selected="' + (sel ? 'true' : 'false') + '"' +
          ' data-action="select-sort" data-scope="' + E(scope) + '" data-value="' + E(o.id) + '">' +
          '<span>' + E(o.nome) + '</span>' +
          (sel ? '<span class="sort-check" aria-hidden="true">' + I('check', 18) + '</span>' : '') +
          '</button></li>';
      }).join('') +
      '</ul></div></div>';
  };

  LP.closeSortMenus = function (opts) {
    opts = opts || {};
    let changed = false;
    if (LP.ui && LP.ui.ordemAberta) { LP.ui.ordemAberta = false; changed = true; }
    if (LP.uiAband && LP.uiAband.ordemAberta) { LP.uiAband.ordemAberta = false; changed = true; }
    if (LP.gui && LP.gui.ordemAberta) { LP.gui.ordemAberta = false; changed = true; }
    document.querySelectorAll('[data-sort-root].is-open').forEach(function (root) {
      root.classList.remove('is-open');
      const trig = root.querySelector('.sort-trigger');
      const menu = root.querySelector('.sort-menu');
      if (trig) trig.setAttribute('aria-expanded', 'false');
      if (menu) menu.hidden = true;
      if (opts.restoreFocus && trig) trig.focus();
      changed = true;
    });
    return changed;
  };

  LP.actions['toggle-sort'] = function (el) {
    const scope = el.dataset.scope || 'user';
    const root = el.closest('[data-sort-root]');
    if (!root) return;
    const isOpen = root.classList.contains('is-open');
    LP.closeSortMenus();
    if (!isOpen) {
      root.classList.add('is-open');
      el.setAttribute('aria-expanded', 'true');
      const menu = root.querySelector('.sort-menu');
      if (menu) menu.hidden = false;
      const st = sortStateForScope(scope);
      if (st) st.ordemAberta = true;
    }
  };

  LP.actions['select-sort'] = function (el) {
    const scope = el.dataset.scope || 'user';
    const val = el.dataset.value || 'recentes';
    const st = sortStateForScope(scope);
    if (st) {
      st.ordem = val;
      st.ordemAberta = false;
    }
    LP.render();
  };

  LP.views.catalogo = function () {
    const ui = LP.ui, st = LP.store.state, s = st.sessao, cfg = st.config || LP.CONFIG_PADRAO;
    const ativos = (ui.local ? 1 : 0) + (ui.periodo ? 1 : 0);
    const ordemAtual = ui.ordem || 'recentes';
    const itens = filtrar();
    const chips = [['', 'Todos']].concat(LP.categorias().map(function (c) { return [c.id, c.nome]; }));
    const localRetirada = cfg.localRetirada || LP.CONFIG_PADRAO.localRetirada;
    const horario = cfg.horario || '';
    const locSecretaria = '<div class="secretaria-loc" role="region" aria-label="Localização da secretaria">' +
      '<span class="secretaria-loc-ic" aria-hidden="true">' + I('pin', 16) + '</span>' +
      '<div class="secretaria-loc-text">' +
      '<strong>' + E(localRetirada) + '</strong>' +
      (horario ? '<span>' + I('clock', 13) + E(horario) + '</span>' : '') +
      '</div></div>';
    const body = header('Achados no CI', {
      nav: 'catalogo',
      sub: s ? 'Olá, ' + E(s.nome.split(' ')[0]) + '!' : 'Catálogo público',
      right: s ? '' : '<a class="btn btn-header-ghost btn-sm" href="#/login">Entrar</a>'
    }) +
      '<div class="m-body">' +
      '<div class="home-head">' +
      '<div class="page-head"><div><h2>Achados no CI</h2><p>' +
      (s ? 'Olá, ' + E(s.nome.split(' ')[0]) + '! Confira o que foi encontrado no centro.' : 'Consulte o que foi encontrado no Centro de Informática.') +
      '</p></div></div>' +
      locSecretaria +
      '</div>' +
      '<div class="search-row">' +
      '<label class="search">' + I('search', 20) + '<input type="search" placeholder="Buscar item ou local…" value="' + E(ui.q) + '" data-input="q" aria-label="Buscar itens"></label>' +
      '<button type="button" class="icon-btn filter-btn' + (ui.filtrosAbertos || ativos ? ' on' : '') + '" data-action="toggle-filtros" aria-label="Filtros" aria-expanded="' + ui.filtrosAbertos + '">' + I('filter', 20) +
      (ativos ? '<span class="dot">' + ativos + '</span>' : '') + '</button>' +
      '</div>' +
      '<div class="filters"' + (ui.filtrosAbertos ? '' : ' hidden') + '>' +
      '<label class="field field-sm"><span>Local</span><select data-input="local"><option value="">Qualquer local</option>' +
      opcoesLocais(ui.local) + '</select></label>' +
      '<label class="field field-sm"><span>Período</span><select data-input="periodo">' +
      [['', 'Qualquer data'], ['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias']].map(function (p) {
        return '<option value="' + p[0] + '"' + (ui.periodo === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
      }).join('') + '</select></label>' +
      '<label class="filter-toggle"><input type="checkbox" data-input="mostrar-codigo"' + (ui.mostrarCodigo ? ' checked' : '') + '><span>Mostrar código do item nos cartões</span></label>' +
      '</div>' +
      '<div class="chip-scroll-wrap"><div class="chip-scroll" role="tablist" aria-label="Categorias">' + chips.map(function (c) {
        return '<button type="button" role="tab" class="cat-chip' + (ui.cat === c[0] ? ' on' : '') + '" aria-selected="' + (ui.cat === c[0]) + '" data-action="set-cat" data-cat="' + E(c[0]) + '">' + E(c[1]) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="catalog-toolbar">' +
      '<div class="result-line" data-region="contagem">' + catalogoContagem(itens) + '</div>' +
      LP.renderSortControl({ scope: 'user', value: ordemAtual, open: ui.ordemAberta, id: 'sort-catalogo' }) +
      '</div>' +
      '<div data-region="lista">' + catalogoLista(itens) + '</div>' +
      '</div>';
    return screen(body, { tabs: 'catalogo' });
  };

  LP.inputs = LP.inputs || {};
  LP.inputs.q = function (el) {
    LP.ui.q = el.value;
    const itens = filtrar();
    LP.refreshRegion('contagem', function () { return catalogoContagem(itens); });
    LP.refreshRegion('lista', function () { return catalogoLista(itens); });
  };
  LP.inputs.local = function (el) { LP.ui.local = el.value; LP.render(); };
  LP.inputs.periodo = function (el) { LP.ui.periodo = el.value; LP.render(); };
  LP.inputs['mostrar-codigo'] = function (el) { LP.ui.mostrarCodigo = !!el.checked; LP.render(); };
  LP.actions['set-cat'] = function (el) { LP.ui.cat = el.dataset.cat; LP.render(); };
  LP.actions['toggle-filtros'] = function () { LP.ui.filtrosAbertos = !LP.ui.filtrosAbertos; LP.render(); };
  LP.actions['resetar-ordem'] = function () { LP.ui.ordem = 'recentes'; LP.ui.ordemAberta = false; LP.render(); };
  LP.actions['limpar-filtros'] = function () { Object.assign(LP.ui, { q: '', cat: '', local: '', periodo: '', ordem: 'recentes', ordemAberta: false }); LP.render(); };

  /* ---------- Comentários nos itens (Issue #15) ---------- */
  LP.comentariosCache = LP.comentariosCache || {};

  function iniciaisNome(nome) {
    return String(nome || '?').trim().split(/\s+/).map(function (p) { return p[0] || ''; }).slice(0, 2).join('').toUpperCase() || '?';
  }

  function atualizarRegiaoComentarios(itemId) {
    const el = document.querySelector('[data-region="comentarios"][data-item-id="' + itemId + '"]');
    if (!el) return;
    const isManager = el.dataset.manager === '1';
    el.innerHTML = LP.comentariosBloco(itemId, { manager: isManager, skipFetch: true });
  }

  LP.carregarComentarios = function (itemId, force) {
    const cur = LP.comentariosCache[itemId];
    if (!force && cur && (cur.loading || (cur.loadedAt && Date.now() - cur.loadedAt < 15000))) return;
    LP.comentariosCache[itemId] = {
      loading: true,
      error: null,
      lista: cur && Array.isArray(cur.lista) ? cur.lista : [],
      loadedAt: cur ? cur.loadedAt : 0
    };
    Promise.resolve().then(async function () {
      try {
        const lista = await LP.store.listarComentarios(itemId);
        LP.comentariosCache[itemId] = { loading: false, error: null, lista: lista, loadedAt: Date.now() };
      } catch (e) {
        LP.comentariosCache[itemId] = {
          loading: false,
          error: (e && e.message) || 'Não foi possível carregar os comentários.',
          lista: [],
          loadedAt: 0
        };
      }
      atualizarRegiaoComentarios(itemId);
    });
  };

  LP.comentariosBloco = function (itemId, opts) {
    opts = opts || {};
    const s = LP.store.state.sessao;
    const isG = !!(s && s.perfil === 'gestor');
    const entry = LP.comentariosCache[itemId];
    if (!opts.skipFetch) LP.carregarComentarios(itemId, false);

    const carregando = !entry || (entry.loading && (!entry.lista || !entry.lista.length));
    const lista = (entry && Array.isArray(entry.lista)) ? entry.lista : [];
    const erro = entry && entry.error;

    let corpo = '';
    if (carregando) {
      corpo = '<p class="comment-empty muted">Carregando comentários…</p>';
    } else if (erro) {
      corpo = '<div class="comment-empty"><p class="muted">' + E(erro) + '</p>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-action="recarregar-comentarios" data-id="' + E(itemId) + '">Tentar novamente</button></div>';
    } else if (!lista.length) {
      corpo = '<div class="comment-empty">' + I('message', 24) + '<p>Nenhum comentário ainda. Use este espaço para tirar dúvidas ou ajudar a identificar o dono.</p></div>';
    } else {
      corpo = '<ul class="comment-list">' + lista.map(function (c) {
        const ehMeu = !!(s && s.id === c.usuarioId);
        const podeExcluir = ehMeu || isG;
        const tituloExcluir = ehMeu ? 'Excluir meu comentário' : 'Excluir comentário (moderação)';
        return '<li class="comment-item">' +
          '<div class="comment-avatar" aria-hidden="true">' + E(iniciaisNome(c.autorNome)) + '</div>' +
          '<div class="comment-body">' +
          '<div class="comment-meta">' +
          '<strong class="comment-author">' + E(c.autorNome) + (ehMeu ? ' <span class="comment-you">você</span>' : '') + '</strong>' +
          '<span class="comment-time">' + LP.fmt.dataHora(c.criadoEm) + '</span>' +
          '</div>' +
          '<p class="comment-text">' + E(c.texto) + '</p>' +
          '</div>' +
          (podeExcluir
            ? '<button type="button" class="icon-btn comment-del" data-action="excluir-comentario" data-id="' + E(c.id) + '" data-item-id="' + E(itemId) + '" title="' + tituloExcluir + '" aria-label="' + tituloExcluir + '">' + I('trash', 16) + '</button>'
            : '') +
          '</li>';
      }).join('') + '</ul>';
    }

    let formHtml = '';
    if (s) {
      formHtml = '<form class="comment-form" data-form="comentario" data-item-id="' + E(itemId) + '" novalidate>' +
        '<label class="field"><span class="sr-only">Escrever comentário</span>' +
        '<textarea name="texto" rows="2" maxlength="500" placeholder="Escreva um detalhe útil para ajudar a identificar o item…" data-input="comentario-texto" required></textarea></label>' +
        '<div class="comment-form-foot">' +
        '<span class="comment-counter" data-comment-counter>0 / 500</span>' +
        '<button type="submit" class="btn btn-primary btn-sm">' + I('send', 15) + 'Comentar</button>' +
        '</div>' +
        '<p class="form-error" data-error hidden></p>' +
        '</form>';
    } else if (!opts.manager) {
      formHtml = '<div class="comment-login-cta">' +
        '<span>Quer comentar ou ajudar a identificar este item?</span>' +
        '<a class="btn btn-ghost btn-sm" href="#/login" data-action="login-then" data-next="#/item/' + E(itemId) + '">Entrar para comentar</a>' +
        '</div>';
    }

    const titulo = opts.manager ? '<h2 class="card-title">Comentários' + (lista.length ? ' <span class="comments-count">' + lista.length + '</span>' : '') + '</h2>'
      : '<div class="comments-head"><h3>' + I('message', 18) + 'Comentários' + (lista.length ? ' <span class="comments-count">' + lista.length + '</span>' : '') + '</h3></div>';

    return '<section class="' + (opts.manager ? 'card card-pad comments-section comments-section-card' : 'comments-section') + '" aria-label="Comentários do item">' +
      titulo + corpo + formHtml + '</section>';
  };

  LP.inputs['comentario-texto'] = function (el) {
    const form = el.closest('form');
    const counter = form && form.querySelector('[data-comment-counter]');
    if (counter) counter.textContent = el.value.length + ' / 500';
  };

  LP.actions['recarregar-comentarios'] = function (el) {
    LP.carregarComentarios(el.dataset.id, true);
    atualizarRegiaoComentarios(el.dataset.id);
  };

  LP.forms.comentario = async function (form) {
    const itemId = form.dataset.itemId;
    const campo = form.elements.texto;
    const err = form.querySelector('[data-error]');
    const btn = form.querySelector('[type=submit]');
    const texto = campo.value.trim();
    if (!texto) {
      err.textContent = 'Escreva um comentário antes de enviar.';
      err.hidden = false;
      campo.focus();
      return;
    }
    if (texto.length > 500) {
      err.textContent = 'O comentário pode ter no máximo 500 caracteres.';
      err.hidden = false;
      return;
    }
    err.hidden = true;
    const htmlBtn = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando…'; }
    try {
      const novo = await LP.store.publicarComentario(itemId, texto);
      const cur = LP.comentariosCache[itemId] || { loading: false, error: null, lista: [], loadedAt: Date.now() };
      LP.comentariosCache[itemId] = {
        loading: false,
        error: null,
        lista: (cur.lista || []).concat([novo]),
        loadedAt: Date.now()
      };
      LP.toast('Comentário publicado.');
      atualizarRegiaoComentarios(itemId);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.innerHTML = htmlBtn; }
      err.textContent = (e && e.message) || 'Não foi possível publicar o comentário.';
      err.hidden = false;
    }
  };

  LP.actions['excluir-comentario'] = function (el) {
    const cid = Number(el.dataset.id);
    const itemId = el.dataset.itemId;
    if (!cid || !itemId) return;
    LP.confirm({
      title: 'Excluir comentário?',
      body: '<p>Este comentário será removido permanentemente do item.</p>',
      ok: 'Excluir',
      danger: true,
      onOk: async function () {
        try {
          await LP.store.excluirComentario(cid);
          const cur = LP.comentariosCache[itemId];
          if (cur && Array.isArray(cur.lista)) {
            cur.lista = cur.lista.filter(function (c) { return Number(c.id) !== cid; });
          }
          LP.toast('Comentário excluído.', 'info');
          atualizarRegiaoComentarios(itemId);
        } catch (e) {
          LP.toast((e && e.message) || 'Não foi possível excluir o comentário.', 'error');
        }
      }
    });
  };

  /* ---------- 3 · Detalhe e retirada (RF10, RF11) ---------- */
  LP.views.item = function (p) {
    const it = LP.store.item(p.id);
    if (!it) return screen(header('Item não encontrado', { back: '#/catalogo' }) + '<div class="m-body"><div class="empty"><p>Esse código não existe.</p></div></div>');
    const c = LP.categoria(it.categoria);
    const st = LP.store.state, s = st.sessao;
    const minha = it.solicitacao && s && s.matricula && it.solicitacao.matricula === s.matricula;
    const dias = LP.diasRestantes(it);
    const ehAband = it.status === 'abandonado' || !!(it.solicitacao && it.solicitacao.statusOrigem === 'abandonado');
    const ehReap = ehAband || !!(it.solicitacao && it.solicitacao.tipo === 'reaproveitamento');
    const voltar = ehAband ? '#/abandonados' : '#/catalogo';
    const podeEditarAutor = LP.podeEditarProprioItem(it, s);
    const editHref = (s && s.perfil === 'gestor') ? ('#/secretaria/editar/' + it.id) : ('#/editar/' + it.id);
    const ownerBar = podeEditarAutor
      ? '<div class="notice notice-info detail-owner-bar">' +
        '<div><strong>Você cadastrou este item</strong><p>Enquanto ele estiver disponível, você pode corrigir os dados ou fotos.</p></div>' +
        '<a class="btn btn-ghost btn-sm" href="' + editHref + '">' + I('edit', 15) + 'Editar cadastro</a>' +
        '</div>'
      : '';

    let aviso = '';
    if (minha) {
      const tituloMinha = it.solicitacao.estado === 'aprovada'
        ? (ehReap ? 'Reaproveitamento aprovado' : 'Solicitação aprovada')
        : (ehReap ? 'Reaproveitamento solicitado' : 'Retirada solicitada');
      aviso = '<div class="notice notice-ok">' + I('check', 20) + '<div><strong>' + tituloMinha + '</strong>' +
        '<p>Vá até a <b>' + E(st.config.localRetirada) + '</b> com um documento com foto.</p>' +
        '<p class="notice-time">' + I('clock', 16) + E(st.config.horario) + '</p></div></div>';
    } else if (it.status === 'solicitado') {
      aviso = '<div class="notice notice-wait">' + I('info', 20) + '<div><strong>' +
        (ehAband ? 'Alguém já pediu o reaproveitamento deste item' : 'Alguém já pediu este item') +
        '</strong><p>' +
        (ehAband ? 'O pedido está em análise pela secretaria.' : 'Se ele for seu, procure a secretaria levando algo que comprove: a conferência acontece na hora da entrega.') +
        '</p></div></div>';
    } else if (it.status === 'devolvido') {
      aviso = '<div class="notice notice-info">' + I('info', 20) + '<div><strong>Item devolvido</strong><p>Este item já foi devolvido ao dono.</p></div></div>';
    } else if (it.status === 'destinado') {
      aviso = '<div class="notice notice-info">' + I('info', 20) + '<div><strong>Destinação registrada</strong><p>Este item já teve destinação final registrada.</p></div></div>';
    }

    let footer;
    if (it.status === 'disponivel') {
      footer = '<button class="btn btn-primary btn-block btn-lg" type="button" data-action="solicitar" data-id="' + it.id + '">' + I('hand', 20) + 'É meu! Solicitar retirada</button>';
    } else if (it.status === 'abandonado') {
      footer = '<button class="btn btn-primary btn-block btn-lg" type="button" data-action="solicitar" data-id="' + it.id + '">' + I('recycle', 20) + 'Solicitar reaproveitamento</button>';
    } else if (minha) {
      footer = '<button class="btn btn-ghost btn-block" type="button" data-action="cancelar-solicitacao" data-id="' + it.id + '">Cancelar solicitação</button>';
    }

    const howBlock = it.status === 'disponivel'
      ? '<div class="how"><h3>Como funciona a retirada</h3><ol>' +
        '<li><b>Solicite</b> aqui pelo site. O item fica reservado como “Solicitado”.</li>' +
        '<li><b>Vá à secretaria</b> no horário: ' + E(st.config.horario.toLowerCase()) + '.</li>' +
        '<li><b>Comprove</b> que é seu: documento, nome no item ou um detalhe que só o dono conhece.</li></ol></div>'
      : '';

    const body = header(E(it.id), { back: voltar, sub: E(c.nome) }) +
      '<div class="m-body detail">' +
      '<div class="detail-layout">' +
      '<div class="detail-media">' + LP.galeria(it) + '</div>' +
      '<div class="detail-info">' +
      '<div class="detail-head"><h2>' + E(it.nome) + '</h2>' + LP.statusChipUsuario(it, s) + '</div>' +
      aviso +
      ownerBar +
      '<p class="detail-desc">' + E(it.descricao) + '</p>' +
      '<dl class="facts">' +
      '<div><dt>' + I('pin', 18) + 'Onde foi achado</dt><dd>' + E(it.local) + '</dd></div>' +
      '<div><dt>' + I('calendar', 18) + 'Quando</dt><dd>' + LP.fmt.dataHora(it.achadoEm) + '</dd></div>' +
      '<div><dt>' + I('tag', 18) + 'Categoria</dt><dd>' + E(c.nome) + '</dd></div>' +
      (ehAband
        ? '<div><dt>' + I('alert', 18) + 'Prazo</dt><dd>Venceu em ' + LP.fmt.data(LP.dataAbandono(it)) + '</dd></div>'
        : '<div><dt>' + I('clock', 18) + 'Fica guardado até</dt><dd>' + LP.fmt.data(LP.dataLimite(it)) + (dias <= 7 && dias >= 0 ? ' <span class="chip st-old">' + (dias === 0 ? 'vence hoje' : dias + ' dias') + '</span>' : '') + '</dd></div>') +
      '</dl>' +
      (footer ? '<div class="detail-cta-desk">' + footer + '</div>' : '') +
      howBlock +
      '<div data-region="comentarios" data-item-id="' + E(it.id) + '">' + LP.comentariosBloco(it.id) + '</div>' +
      '</div></div></div>';
    return screen(body, { footer: footer });
  };

  let solicitacaoEmAndamento = false;

  async function tratarItemIndisponivel(destino, msg) {
    try { await LP.store.sync(); } catch (_) { /* mantém último estado conhecido */ }
    LP.toast(msg || 'Não é possível solicitar a retirada deste item no momento, pois ele não está mais disponível.', 'error');
    LP.go(destino || '#/catalogo');
  }

  LP.actions.solicitar = function (el) {
    if (!LP.store.state.sessao) {
      LP.afterLogin = '#/item/' + el.dataset.id;
      LP.toast('Entre na sua conta para solicitar.', 'info');
      LP.go('#/login');
      return;
    }
    const it = LP.store.item(el.dataset.id);
    if (!it || (it.status !== 'disponivel' && it.status !== 'abandonado')) {
      const destinoInd = (it && it.solicitacao && it.solicitacao.statusOrigem === 'abandonado') ? '#/abandonados' : '#/catalogo';
      tratarItemIndisponivel(destinoInd);
      return;
    }
    const ehReap = it.status === 'abandonado';
    const destinoVolta = ehReap ? '#/abandonados' : '#/catalogo';
    const msgIndisponivel = ehReap
      ? 'Não é possível solicitar o reaproveitamento deste item no momento, pois ele não está mais disponível.'
      : 'Não é possível solicitar a retirada deste item no momento, pois ele não está mais disponível.';
    LP.confirm({
      title: ehReap ? 'Solicitar reaproveitamento?' : 'Solicitar retirada?',
      body: '<p><b>' + E(it.nome) + '</b> ficará reservado no seu nome' +
        (ehReap ? ' para reaproveitamento após aprovação da secretaria.' : '. Depois, vá à secretaria para buscar.') + '</p>' +
        '<p class="notice-time">' + I('clock', 16) + E(LP.store.state.config.horario) + '</p>',
      ok: 'Solicitar',
      onOk: async function () {
        if (solicitacaoEmAndamento) return;
        solicitacaoEmAndamento = true;
        try {
          const ok = await LP.store.solicitar(it.id);
          if (ok) {
            LP.toast(ehReap ? 'Pedido feito! O reaproveitamento está aguardando análise.' : 'Pedido feito! O item agora está como “Solicitado”.');
            LP.render();
          } else {
            LP.toast(msgIndisponivel, 'error');
            LP.go(destinoVolta);
          }
        } catch (e) {
          try { await LP.store.sync(); } catch (_) { /* ignora erro secundário de sync */ }
          const atual = LP.store.item(it.id);
          if (!atual || (atual.status !== 'disponivel' && atual.status !== 'abandonado')) {
            LP.toast(msgIndisponivel, 'error');
            LP.go(destinoVolta);
          } else {
            LP.toast((e && e.message) || 'Não foi possível enviar a solicitação.', 'error');
            LP.render();
          }
        } finally {
          solicitacaoEmAndamento = false;
        }
      }
    });
  };
  LP.actions['cancelar-solicitacao'] = function (el) {
    const it = LP.store.item(el.dataset.id);
    if (!it || it.status !== 'solicitado') {
      tratarItemIndisponivel('#/catalogo', 'Esta solicitação não está mais ativa no momento.');
      return;
    }
    LP.confirm({
      title: 'Cancelar solicitação?',
      body: '<p>O item <b>' + E(it.nome) + '</b> voltará a ficar disponível para outras pessoas solicitarem.</p>',
      ok: 'Cancelar solicitação',
      danger: true,
      onOk: async function () {
        try {
          const ok = await LP.store.cancelarSolicitacao(it.id);
          if (ok) {
            LP.toast('Solicitação cancelada.', 'info');
            LP.render();
          } else {
            LP.toast('Esta solicitação não está mais ativa no momento.', 'info');
            LP.go('#/catalogo');
          }
        } catch (e) {
          LP.toast((e && e.message) || 'Não foi possível cancelar a solicitação.', 'error');
        }
      }
    });
  };

  /* ---------- 4 · Cadastrar item (RF03, RF04, RF05) ---------- */
  LP.draft = LP.draft || {};
  LP.views.cadastrar = function () {
    if (!LP.store.state.sessao) {
      return screen(header('Cadastrar item', { nav: 'cadastrar' }) + '<div class="m-body"><div class="empty">' +
        '<img src="assets/mascote.webp" alt="" width="110" height="110"><h3>Achou algo no CI?</h3>' +
        '<p>Entre na sua conta para cadastrar. Assim a secretaria sabe quem trouxe o item.</p>' +
        '<a class="btn btn-primary" href="#/login" data-action="login-then" data-next="#/cadastrar">Entrar para cadastrar</a></div></div>', { tabs: 'cadastrar' });
    }
    const d = LP.draft;
    const hoje = new Date(); const tz = hoje.getTimezoneOffset() * 60000;
    const agora = new Date(hoje - tz).toISOString().slice(0, 16);
    const body = header('Cadastrar item achado', { nav: 'cadastrar', sub: 'Leva menos de 1 minuto' }) +
      '<form class="m-body form" data-form="cadastrar" novalidate>' +
      '<div class="page-head"><div><h2>Cadastrar item achado</h2><p>Preencha os detalhes para ajudar o dono a reconhecer.</p></div></div>' +
      LP.renderFotosInput(Array.isArray(d.fotos) ? d.fotos : (d.foto ? [d.foto] : []), {
        inputName: 'foto',
        removeAction: 'remover-foto',
        coverAction: 'capa-foto',
        title: d.nome || 'Pré-visualização da foto'
      }) +
      '<label class="field"><span>Nome do item <em>*</em></span><input name="nome" maxlength="60" placeholder="Ex.: Garrafa térmica azul" value="' + E(d.nome || '') + '" required></label>' +
      '<fieldset class="field"><legend>Categoria <em>*</em></legend><div class="cat-grid">' +
      LP.categorias().map(function (c) {
        return '<label class="cat-opt" style="--tile:' + c.cor + ';--ink-tile:' + c.tinta + '"><input type="radio" name="categoria" value="' + E(c.id) + '" data-input="cad-cat"' + (d.categoria === c.id ? ' checked' : '') + ' required>' +
          '<span>' + I(LP.catIcon(c.id), 22) + E(c.nome) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="field"><span>Descrição <em>*</em></span><textarea name="descricao" rows="3" maxlength="280" placeholder="Cor, marca, detalhes que ajudam o dono a reconhecer" required>' + E(d.descricao || '') + '</textarea></label>' +
      '<label class="field"><span>Onde achou <em>*</em></span><select name="local" required><option value="">Escolha o local</option>' +
      opcoesLocais(d.local) + '</select></label>' +
      '<label class="field"><span>Quando achou <em>*</em></span><input type="datetime-local" name="achadoEm" max="' + agora + '" value="' + E(d.achadoEm || agora) + '" required></label>' +
      (d.categoria === 'documentos'
        ? '<div class="notice notice-wait" data-lgpd-doc>' + I('shield', 18) + '<div><strong>Proteção LGPD para documentos</strong><p>Documentos pessoais (RG, CPF, CNH, crachás, cartões) não devem ter foto exposta no catálogo público. A ocultação da foto foi ativada automaticamente.</p></div></div>'
        : '') +
      '<label class="check"><input type="checkbox" name="sensivel"' + (d.sensivel ? ' checked' : '') + '><span><b>Item de valor ou com dados pessoais</b><small>A foto não aparece no catálogo público, só a descrição.</small></span></label>' +
      '<div class="notice notice-info">' + I('info', 18) + '<p>Itens com comida ou líquido têm o conteúdo descartado na secretaria antes de serem guardados.</p></div>' +
      '<p class="form-error" data-error hidden></p>' +
      '<button class="btn btn-primary btn-block btn-lg" type="submit">' + I('check', 20) + 'Cadastrar item</button>' +
      '</form>';
    return screen(body, { tabs: 'cadastrar' });
  };

  function capturar(form) {
    const f = form.elements;
    Object.assign(LP.draft, {
      nome: f.nome.value, descricao: f.descricao.value, local: f.local.value, achadoEm: f.achadoEm.value,
      sensivel: f.sensivel.checked, categoria: (form.querySelector('[name=categoria]:checked') || {}).value
    });
  }
  LP.inputs['cad-cat'] = function (el) {
    const form = el.form || (el.closest && el.closest('form'));
    if (form) capturar(form);
    LP.draft.categoria = el.value;
    if (el.value === 'documentos') LP.draft.sensivel = true;
    LP.render();
  };

  LP.lerFotoArquivo = function (file, onPreview, onResized, onError) {
    if (!file) return;
    if (!file.type || !/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      if (onError) onError('Formato inválido. Use JPG, PNG ou WebP.', false);
      return;
    }
    if (file.size > MAX_FOTO_BYTES) {
      if (onError) onError('A foto excede o limite de 13 MB.', false);
      return;
    }
    const reader = new FileReader();
    reader.onerror = function () {
      if (onError) onError('Não foi possível ler a imagem selecionada.', false);
    };
    reader.onload = function () {
      const dataUrl = reader.result;
      if (onPreview) onPreview(dataUrl);
      const img = new Image();
      img.onload = function () {
        try {
          const max = 720, k = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * k));
          cv.height = Math.max(1, Math.round(img.height * k));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          const resized = cv.toDataURL('image/jpeg', 0.8);
          if (resized && resized.indexOf('data:image/') === 0 && onResized) onResized(resized);
        } catch (e) { /* mantém dataUrl original se o canvas falhar */ }
      };
      img.onerror = function () {
        if (onError) onError('Formato de imagem não suportado pelo navegador. Use JPG, PNG ou WebP.', true);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  LP.inputs.foto = function (el) {
    if (!el.files || !el.files.length) return;
    const form = el.form || el.closest('form');
    if (form) capturar(form);
    if (!Array.isArray(LP.draft.fotos)) LP.draft.fotos = LP.draft.foto ? [LP.draft.foto] : [];
    LP.adicionarFotosArquivos(el.files, LP.draft, function () { LP.render(); });
    el.value = '';
  };
  LP.actions['remover-foto'] = function (el) {
    const form = el.closest('form');
    if (form) capturar(form);
    if (!Array.isArray(LP.draft.fotos)) LP.draft.fotos = LP.draft.foto ? [LP.draft.foto] : [];
    const idx = Number(el.dataset.idx);
    if (idx >= 0 && idx < LP.draft.fotos.length) LP.draft.fotos.splice(idx, 1);
    else LP.draft.fotos = [];
    LP.draft.foto = LP.draft.fotos[0] || null;
    LP.render();
  };
  LP.actions['capa-foto'] = function (el) {
    const form = el.closest('form');
    if (form) capturar(form);
    const idx = Number(el.dataset.idx);
    if (!Array.isArray(LP.draft.fotos) || !(idx > 0 && idx < LP.draft.fotos.length)) return;
    const chosen = LP.draft.fotos.splice(idx, 1)[0];
    LP.draft.fotos.unshift(chosen);
    LP.draft.foto = LP.draft.fotos[0] || null;
    LP.render();
  };
  LP.actions['login-then'] = function (el, ev) { ev.preventDefault(); LP.afterLogin = el.dataset.next; LP.go('#/login'); };

  LP.forms.cadastrar = async function (form) {
    capturar(form);
    const d = LP.draft, err = form.querySelector('[data-error]');
    const btn = form.querySelector('[type=submit]');
    const faltando = [];
    if (!d.nome || !d.nome.trim()) faltando.push('nome');
    if (!d.categoria) faltando.push('categoria');
    if (!d.descricao || !d.descricao.trim()) faltando.push('descrição');
    if (!d.local) faltando.push('local');
    if (!d.achadoEm) faltando.push('data');
    form.querySelectorAll('.invalid').forEach(function (n) { n.classList.remove('invalid'); });
    if (faltando.length) {
      err.textContent = 'Falta preencher: ' + faltando.join(', ') + '.';
      err.hidden = false;
      ['nome', 'descricao', 'local'].forEach(function (n) { if (!form.elements[n].value.trim()) form.elements[n].classList.add('invalid'); });
      return;
    }
    err.hidden = true;
    const htmlBtn = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Cadastrando…'; }
    try {
      const fotosEnvio = Array.isArray(d.fotos) ? d.fotos.slice() : (d.foto ? [d.foto] : []);
      const item = await LP.store.cadastrar({
        nome: d.nome.trim(), categoria: d.categoria, descricao: d.descricao.trim(), local: d.local,
        achadoEm: new Date(d.achadoEm).toISOString(), foto: fotosEnvio[0] || null, fotos: fotosEnvio, sensivel: d.sensivel
      });
      LP.draft = {};
      LP.go('#/cadastrado/' + item.id);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.innerHTML = htmlBtn; }
      err.textContent = (e && e.message) || 'Não foi possível cadastrar o item.';
      err.hidden = false;
    }
  };

  LP.views.cadastrado = function (p) {
    const it = LP.store.item(p.id);
    if (!it) return LP.views.cadastrar();
    const st = LP.store.state;
    const body = '<div class="m-body success">' +
      '<div class="success-badge">' + I('check', 40) + '</div>' +
      '<h2>Item cadastrado!</h2><p>Obrigado por ajudar. Agora leve o item até a secretaria.</p>' +
      '<div class="code-card"><span>Código do item</span><strong>' + it.id + '</strong><small>Informe este código ao entregar</small></div>' +
      '<div class="notice notice-info">' + I('pin', 18) + '<div><strong>' + E(st.config.localRetirada) + '</strong><p class="notice-time">' + I('clock', 16) + E(st.config.horario) + '</p></div></div>' +
      '<div class="success-actions"><a class="btn btn-primary btn-block" href="#/item/' + it.id + '">Ver no catálogo</a>' +
      '<a class="btn btn-ghost btn-block" href="#/cadastrar">Cadastrar outro</a></div>' +
      '</div>';
    return screen(header('Cadastro concluído', { back: '#/catalogo' }) + body, { tabs: 'cadastrar' });
  };

  /* ---------- 4b · Editar próprio item (Issue #40, RF06, RF02) ---------- */
  LP.userEditDraft = LP.userEditDraft || {};

  function toLocalInputUser(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function capturarUserEdit(form) {
    const f = form.elements;
    const cat = (form.querySelector('[name=categoria]:checked') || {}).value;
    Object.assign(LP.userEditDraft, {
      id: form.dataset.id,
      nome: f.nome.value,
      descricao: f.descricao.value,
      local: f.local.value,
      achadoEm: f.achadoEm.value,
      categoria: cat,
      sensivel: cat === 'documentos' ? true : f.sensivel.checked
    });
  }

  LP.views.editar = function (p) {
    const s = LP.store.state.sessao;
    if (!s) {
      return screen(header('Editar item', { back: '#/perfil' }) + '<div class="m-body"><div class="empty">' +
        '<img src="assets/mascote.webp" alt="" width="110" height="110"><h3>Entre para editar</h3>' +
        '<p>Você precisa estar autenticado para editar um item que cadastrou.</p>' +
        '<a class="btn btn-primary" href="#/login" data-action="login-then" data-next="#/editar/' + E(p.id) + '">Entrar</a></div></div>', { tabs: 'perfil' });
    }
    const it = p.id && LP.store.item(p.id);
    if (!it) {
      return screen(header('Item não encontrado', { back: '#/perfil' }) + '<div class="m-body"><div class="empty">' +
        '<img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Cadastro não encontrado</h3>' +
        '<p>Esse código não existe ou foi removido pela secretaria.</p>' +
        '<a class="btn btn-primary" href="#/perfil">Voltar ao perfil</a></div></div>', { tabs: 'perfil' });
    }
    if (!LP.ehMeuCadastro(it, s)) {
      return screen(header('Edição indisponível', { back: '#/item/' + it.id }) + '<div class="m-body"><div class="empty">' +
        '<img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Acesso restrito ao autor</h3>' +
        '<p>Você só pode editar itens cadastrados por você.</p>' +
        '<a class="btn btn-primary" href="#/item/' + E(it.id) + '">Ver detalhes do item</a></div></div>', { tabs: 'perfil' });
    }
    if (it.status !== 'disponivel') {
      const statusNome = (LP.STATUS[it.status] && LP.STATUS[it.status].nome) || it.status;
      return screen(header('Edição bloqueada', { back: '#/perfil' }) + '<div class="m-body"><div class="empty">' +
        '<img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Item não pode mais ser editado</h3>' +
        '<p>O item <b>' + E(it.nome) + '</b> está com status <b>' + E(statusNome) + '</b>. Apenas itens disponíveis podem ser editados pelo autor.</p>' +
        '<div class="success-actions"><a class="btn btn-primary" href="#/item/' + E(it.id) + '">Ver detalhes do item</a>' +
        '<a class="btn btn-ghost" href="#/perfil">Voltar ao perfil</a></div></div></div>', { tabs: 'perfil' });
    }

    if (LP.userEditDraft.id !== it.id) {
      const fotosAtuais = LP.itemFotos(it).slice();
      LP.userEditDraft = {
        id: it.id,
        nome: it.nome,
        categoria: it.categoria,
        descricao: it.descricao,
        local: it.local,
        achadoEm: toLocalInputUser(it.achadoEm),
        foto: fotosAtuais[0] || null,
        fotos: fotosAtuais,
        sensivel: !!it.sensivel || it.categoria === 'documentos'
      };
    }

    const d = LP.userEditDraft;
    const ehDoc = d.categoria === 'documentos';
    const sensivel = ehDoc || !!d.sensivel;
    const agora = toLocalInputUser(new Date().toISOString());
    const fotoBloco = sensivel
      ? '<div class="notice notice-wait" data-lgpd-fotos>' + I('eyeOff', 18) + '<div><strong>Fotos ocultadas por privacidade (LGPD)</strong><p>Itens sensíveis ou da categoria Documentos não exibem fotos no catálogo público. Nenhuma foto pública será mantida ao salvar.</p></div></div>'
      : LP.renderFotosInput(Array.isArray(d.fotos) ? d.fotos : (d.foto ? [d.foto] : []), {
          inputName: 'u-edit-foto',
          removeAction: 'u-edit-remover-foto',
          coverAction: 'u-edit-capa-foto',
          title: d.nome || 'Foto do item'
        });

    const body = header('Editar ' + E(it.id), { back: '#/perfil', sub: 'Item cadastrado por você' }) +
      '<form class="m-body form" data-form="u-editar-item" data-id="' + E(it.id) + '" novalidate>' +
      '<div class="page-head"><div><h2>Editar item ' + E(it.id) + '</h2><p>Corrija os dados ou fotos enquanto o item ainda está disponível.</p></div></div>' +
      fotoBloco +
      '<label class="field"><span>Nome do item <em>*</em></span><input name="nome" maxlength="60" placeholder="Ex.: Garrafa térmica azul" value="' + E(d.nome || '') + '" required></label>' +
      '<fieldset class="field"><legend>Categoria <em>*</em></legend><div class="cat-grid">' +
      LP.categorias().map(function (c) {
        return '<label class="cat-opt" style="--tile:' + c.cor + ';--ink-tile:' + c.tinta + '"><input type="radio" name="categoria" value="' + E(c.id) + '" data-input="u-edit-cat"' + (d.categoria === c.id ? ' checked' : '') + ' required>' +
          '<span>' + I(LP.catIcon(c.id), 22) + E(c.nome) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="field"><span>Descrição <em>*</em></span><textarea name="descricao" rows="3" maxlength="280" placeholder="Cor, marca, detalhes que ajudam o dono a reconhecer" required>' + E(d.descricao || '') + '</textarea></label>' +
      '<label class="field"><span>Onde achou <em>*</em></span><select name="local" required><option value="">Escolha o local</option>' +
      opcoesLocais(d.local) + '</select></label>' +
      '<label class="field"><span>Quando achou <em>*</em></span><input type="datetime-local" name="achadoEm" max="' + agora + '" value="' + E(d.achadoEm || agora) + '" required></label>' +
      (ehDoc
        ? '<div class="notice notice-wait" data-lgpd-doc>' + I('shield', 18) + '<div><strong>Proteção LGPD para documentos</strong><p>Documentos pessoais (RG, CPF, CNH, crachás, cartões) não podem ter foto exposta no catálogo público. A ocultação da foto permanece ativa automaticamente.</p></div></div>'
        : '') +
      '<label class="check"><input type="checkbox" name="sensivel" data-input="u-edit-sensivel"' + (sensivel ? ' checked' : '') + (ehDoc ? ' disabled' : '') + '><span><b>Item de valor ou com dados pessoais</b><small>A foto não aparece no catálogo público, só a descrição.</small></span></label>' +
      '<div class="notice notice-info">' + I('history', 18) + '<p>As alterações atualizam o catálogo imediatamente e ficam registradas no histórico da secretaria. Para remover um cadastro duplicado, procure a secretaria.</p></div>' +
      '<p class="form-error" data-error hidden></p>' +
      '<div class="form-actions">' +
      '<a class="btn btn-ghost" href="#/perfil" data-action="u-cancelar-editar">Cancelar</a>' +
      '<button class="btn btn-primary" type="submit">' + I('check', 18) + 'Salvar alterações</button>' +
      '</div>' +
      '</form>';
    return screen(body, { tabs: 'perfil' });
  };

  LP.inputs['u-edit-cat'] = function (el) {
    const form = el.form || (el.closest && el.closest('form'));
    if (form) capturarUserEdit(form);
    LP.userEditDraft.categoria = el.value;
    if (el.value === 'documentos') LP.userEditDraft.sensivel = true;
    LP.render();
  };

  LP.inputs['u-edit-sensivel'] = function (el) {
    const form = el.form || (el.closest && el.closest('form'));
    if (form) capturarUserEdit(form);
    LP.userEditDraft.sensivel = LP.userEditDraft.categoria === 'documentos' ? true : !!el.checked;
    LP.render();
  };

  LP.inputs['u-edit-foto'] = function (el) {
    if (!el.files || !el.files.length) return;
    const form = el.form || el.closest('form');
    if (form) capturarUserEdit(form);
    if (!Array.isArray(LP.userEditDraft.fotos)) LP.userEditDraft.fotos = LP.userEditDraft.foto ? [LP.userEditDraft.foto] : [];
    LP.adicionarFotosArquivos(el.files, LP.userEditDraft, function () { LP.render(); });
    el.value = '';
  };

  LP.actions['u-edit-remover-foto'] = function (el) {
    const form = el.closest('form');
    if (form) capturarUserEdit(form);
    if (!Array.isArray(LP.userEditDraft.fotos)) LP.userEditDraft.fotos = LP.userEditDraft.foto ? [LP.userEditDraft.foto] : [];
    const idx = Number(el.dataset.idx);
    if (idx >= 0 && idx < LP.userEditDraft.fotos.length) LP.userEditDraft.fotos.splice(idx, 1);
    else LP.userEditDraft.fotos = [];
    LP.userEditDraft.foto = LP.userEditDraft.fotos[0] || null;
    LP.render();
  };

  LP.actions['u-edit-capa-foto'] = function (el) {
    const form = el.closest('form');
    if (form) capturarUserEdit(form);
    const idx = Number(el.dataset.idx);
    if (!Array.isArray(LP.userEditDraft.fotos) || !(idx > 0 && idx < LP.userEditDraft.fotos.length)) return;
    const chosen = LP.userEditDraft.fotos.splice(idx, 1)[0];
    LP.userEditDraft.fotos.unshift(chosen);
    LP.userEditDraft.foto = LP.userEditDraft.fotos[0] || null;
    LP.render();
  };

  LP.actions['u-cancelar-editar'] = function () {
    LP.userEditDraft = {};
  };

  LP.forms['u-editar-item'] = async function (form) {
    capturarUserEdit(form);
    const d = LP.userEditDraft, err = form.querySelector('[data-error]');
    const btn = form.querySelector('[type=submit]');
    const faltando = [];
    if (!d.nome || !d.nome.trim()) faltando.push('nome');
    if (!d.categoria) faltando.push('categoria');
    if (!d.descricao || !d.descricao.trim()) faltando.push('descrição');
    if (!d.local) faltando.push('local');
    if (!d.achadoEm) faltando.push('data');
    form.querySelectorAll('.invalid').forEach(function (n) { n.classList.remove('invalid'); });
    if (faltando.length) {
      err.textContent = 'Falta preencher: ' + faltando.join(', ') + '.';
      err.hidden = false;
      ['nome', 'descricao', 'local', 'achadoEm'].forEach(function (n) {
        if (form.elements[n] && !form.elements[n].value.trim()) form.elements[n].classList.add('invalid');
      });
      return;
    }
    const dataAchado = new Date(d.achadoEm);
    if (isNaN(dataAchado.getTime())) {
      err.textContent = 'Informe uma data e hora válidas.';
      err.hidden = false;
      if (form.elements.achadoEm) form.elements.achadoEm.classList.add('invalid');
      return;
    }
    if (dataAchado.getTime() > Date.now() + 60000) {
      err.textContent = 'A data e hora em que o item foi achado não pode estar no futuro.';
      err.hidden = false;
      if (form.elements.achadoEm) form.elements.achadoEm.classList.add('invalid');
      return;
    }
    err.hidden = true;
    const itemId = form.dataset.id;
    const htmlBtn = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Salvando…'; }
    try {
      const sensivel = !!d.sensivel || d.categoria === 'documentos';
      const fotosEnvio = sensivel ? [] : (Array.isArray(d.fotos) ? d.fotos.slice() : (d.foto ? [d.foto] : []));
      await LP.store.editarProprioItem(itemId, {
        nome: d.nome.trim(),
        categoria: d.categoria,
        descricao: d.descricao.trim(),
        local: d.local,
        achadoEm: dataAchado.toISOString(),
        foto: fotosEnvio[0] || null,
        fotos: fotosEnvio,
        sensivel: sensivel
      });
      LP.userEditDraft = {};
      LP.toast('Cadastro atualizado.');
      LP.go('#/item/' + itemId);
    } catch (e) {
      try { await LP.store.sync(); } catch (_) { /* mantém último estado conhecido */ }
      const atual = LP.store.item(itemId);
      if (atual && atual.status !== 'disponivel') {
        LP.userEditDraft = {};
        LP.toast('Este item não está mais disponível para edição.', 'error');
        LP.go('#/item/' + itemId);
        return;
      }
      if (btn) { btn.disabled = false; btn.innerHTML = htmlBtn; }
      err.textContent = (e && e.message) || 'Não foi possível salvar as alterações.';
      err.hidden = false;
    }
  };

  /* ---------- 5 · Catálogo de abandonados (RF18, RF19, RNF04) ---------- */
  function itensAbandonadosBase() {
    return LP.store.state.itens.filter(function (i) {
      return i.status === 'abandonado' ||
        (i.status === 'solicitado' && i.solicitacao && i.solicitacao.statusOrigem === 'abandonado');
    });
  }

  function filtrarAbandonados(base) {
    const ui = LP.uiAband, q = ui.q.trim().toLowerCase();
    const limite = ui.periodo ? Date.now() - Number(ui.periodo) * LP.DAY : 0;
    const origem = base || itensAbandonadosBase();
    const filtrados = origem
      .filter(function (it) { return !ui.cat || it.categoria === ui.cat; })
      .filter(function (it) { return !ui.local || it.local === ui.local; })
      .filter(function (it) { return !limite || new Date(LP.dataAbandono(it)).getTime() >= limite; })
      .filter(function (it) {
        if (!q) return true;
        return ((it.nome || '') + ' ' + (it.descricao || '') + ' ' + (it.local || '') + ' ' + (it.id || '') + ' ' + LP.categoria(it.categoria).nome).toLowerCase().indexOf(q) >= 0;
      });
    return LP.ordenarItens(filtrados, ui.ordem, {
      obterData: LP.dataAbandono,
      opcoes: LP.ORDENACOES_ABANDONADOS
    });
  }

  function abandonadoCard(it) {
    const s = LP.store.state.sessao;
    const c = LP.categoria(it.categoria);
    const minha = it.status === 'solicitado' && it.solicitacao && s && s.matricula && it.solicitacao.matricula === s.matricula;
    const minhaAprovada = minha && it.solicitacao.estado === 'aprovada';
    return '<a class="item-card" href="#/item/' + it.id + '">' + LP.thumb(it, 'md') +
      '<div class="item-card-body"><div class="item-card-top"><div class="item-card-kicker">' + (LP.uiAband.mostrarCodigo ? '<span class="item-code">' + E(it.id) + '</span>' : '') + '<span class="cat-label" style="--ink-tile:' + c.tinta + '">' + E(c.nome) + '</span></div>' + LP.statusChipUsuario(it, s) + '</div>' +
      '<h3>' + E(it.nome) + '</h3>' +
      '<p class="meta meta-expired">' + I('alert', 14) + 'Venceu em ' + LP.fmt.data(LP.dataAbandono(it)) + '</p>' +
      (minha ? '<p class="meta meta-ok">' + I('check', 14) + (minhaAprovada ? 'Reaproveitamento aprovado' : 'Você solicitou o reaproveitamento') + '</p>' : '<p class="meta">' + I('pin', 14) + E(it.local) + '</p>') +
      '</div></a>';
  }

  function abandonadosContagem(itens) {
    const lista = itens || filtrarAbandonados();
    const ui = LP.uiAband;
    const ativos = (ui.local ? 1 : 0) + (ui.periodo ? 1 : 0);
    const temFiltro = !!(ui.q || ui.cat || ativos);
    const ordemAtual = LP.ORDENACOES_ABANDONADOS.some(function (o) { return o.id === ui.ordem; }) ? ui.ordem : 'recentes';
    const ordemAlterada = ordemAtual !== 'recentes';
    return '<span><strong>' + lista.length + '</strong> ' + (lista.length === 1 ? 'item encontrado' : 'itens encontrados') + '</span>' +
      (temFiltro
        ? '<button type="button" class="link-btn" data-action="aband-limpar-filtros">Limpar filtros</button>'
        : (ordemAlterada ? '<button type="button" class="link-btn" data-action="aband-resetar-ordem">Ordem padrão</button>' : ''));
  }

  function abandonadosLista(itens, totalBase) {
    const total = totalBase != null ? totalBase : itensAbandonadosBase().length;
    const lista = itens || filtrarAbandonados();
    if (!lista.length) {
      if (!total) {
        return '<div class="empty"><img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Nenhum item abandonado</h3>' +
          '<p>Todos os itens vencidos já tiveram destino.</p></div>';
      }
      return '<div class="empty"><img src="assets/mascote.webp" alt="" width="96" height="96"><h3>Nada por aqui</h3>' +
        '<p>Nenhum item abandonado combina com a busca. Tente outra palavra ou limpe os filtros.</p></div>';
    }
    return '<div class="item-list">' + lista.map(abandonadoCard).join('') + '</div>';
  }

  LP.views.abandonados = function () {
    const st = LP.store.state, ui = LP.uiAband;
    const base = itensAbandonadosBase();
    const itens = filtrarAbandonados(base);
    const doados = st.itens.filter(function (i) { return i.status === 'destinado'; }).length;
    const ativos = (ui.local ? 1 : 0) + (ui.periodo ? 1 : 0);
    const ordemAtual = ui.ordem || 'recentes';
    const chips = [['', 'Todos']].concat(LP.categorias().map(function (c) { return [c.id, c.nome]; }));
    const body = header('Abandonados', { nav: 'abandonados', sub: 'Prazo de ' + st.config.prazoDias + ' dias vencido' }) +
      '<div class="m-body">' +
      '<div class="page-head"><div><h2>Itens abandonados</h2><p>Objetos com prazo de ' + st.config.prazoDias + ' dias vencido na secretaria.</p></div></div>' +
      '<div class="banner">' +
      '<div><strong>Ninguém veio buscar.</strong><p>Depois de ' + st.config.prazoDias + ' dias na secretaria, o item vem para cá. Itens em bom estado podem ser reaproveitados pela comunidade antes da doação.</p></div>' +
      '<div class="banner-stats"><span><b>' + base.length + '</b> aguardando destino</span><span><b>' + doados + '</b> já destinados</span></div>' +
      '</div>' +
      '<div class="search-row">' +
      '<label class="search">' + I('search', 20) + '<input type="search" placeholder="Buscar item abandonado ou local…" value="' + E(ui.q) + '" data-input="aband-q" aria-label="Buscar itens abandonados"></label>' +
      '<button type="button" class="icon-btn filter-btn' + (ui.filtrosAbertos || ativos ? ' on' : '') + '" data-action="aband-toggle-filtros" aria-label="Filtros" aria-expanded="' + ui.filtrosAbertos + '">' + I('filter', 20) +
      (ativos ? '<span class="dot">' + ativos + '</span>' : '') + '</button>' +
      '</div>' +
      '<div class="filters"' + (ui.filtrosAbertos ? '' : ' hidden') + '>' +
      '<label class="field field-sm"><span>Local</span><select data-input="aband-local"><option value="">Qualquer local</option>' +
      opcoesLocais(ui.local) + '</select></label>' +
      '<label class="field field-sm"><span>Período</span><select data-input="aband-periodo">' +
      [['', 'Qualquer data'], ['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias'], ['90', 'Últimos 90 dias']].map(function (p) {
        return '<option value="' + p[0] + '"' + (ui.periodo === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
      }).join('') + '</select></label>' +
      '<label class="filter-toggle"><input type="checkbox" data-input="aband-mostrar-codigo"' + (ui.mostrarCodigo ? ' checked' : '') + '><span>Mostrar código do item nos cartões</span></label>' +
      '</div>' +
      '<div class="chip-scroll-wrap"><div class="chip-scroll" role="tablist" aria-label="Categorias">' + chips.map(function (c) {
        return '<button type="button" role="tab" class="cat-chip' + (ui.cat === c[0] ? ' on' : '') + '" aria-selected="' + (ui.cat === c[0]) + '" data-action="aband-set-cat" data-cat="' + E(c[0]) + '">' + E(c[1]) + '</button>';
      }).join('') + '</div></div>' +
      '<div class="catalog-toolbar">' +
      '<div class="result-line" data-region="abandonados-contagem">' + abandonadosContagem(itens) + '</div>' +
      LP.renderSortControl({ scope: 'abandonados', value: ordemAtual, open: ui.ordemAberta, id: 'sort-abandonados', options: LP.ORDENACOES_ABANDONADOS }) +
      '</div>' +
      '<div data-region="abandonados-lista">' + abandonadosLista(itens, base.length) + '</div>' +
      '</div>';
    return screen(body, { tabs: 'abandonados' });
  };

  LP.inputs['aband-q'] = function (el) {
    LP.uiAband.q = el.value;
    const base = itensAbandonadosBase();
    const itens = filtrarAbandonados(base);
    LP.refreshRegion('abandonados-contagem', function () { return abandonadosContagem(itens); });
    LP.refreshRegion('abandonados-lista', function () { return abandonadosLista(itens, base.length); });
  };
  LP.inputs['aband-local'] = function (el) { LP.uiAband.local = el.value; LP.render(); };
  LP.inputs['aband-periodo'] = function (el) { LP.uiAband.periodo = el.value; LP.render(); };
  LP.inputs['aband-mostrar-codigo'] = function (el) { LP.uiAband.mostrarCodigo = !!el.checked; LP.render(); };
  LP.actions['aband-set-cat'] = function (el) { LP.uiAband.cat = el.dataset.cat; LP.render(); };
  LP.actions['aband-toggle-filtros'] = function () { LP.uiAband.filtrosAbertos = !LP.uiAband.filtrosAbertos; LP.render(); };
  LP.actions['aband-resetar-ordem'] = function () { LP.uiAband.ordem = 'recentes'; LP.uiAband.ordemAberta = false; LP.render(); };
  LP.actions['aband-limpar-filtros'] = function () { Object.assign(LP.uiAband, { q: '', cat: '', local: '', periodo: '', ordem: 'recentes', ordemAberta: false }); LP.render(); };

  /* ---------- Perfil: minhas solicitações ---------- */
  LP.views.perfil = function () {
    const st = LP.store.state, s = st.sessao;
    if (!s) {
      return screen(header('Perfil', { nav: 'perfil' }) + '<div class="m-body"><div class="empty"><img src="assets/mascote.webp" alt="" width="110" height="110">' +
        '<h3>Você não entrou</h3><p>Entre para acompanhar suas solicitações e os itens que cadastrou.</p>' +
        '<a class="btn btn-primary" href="#/login">Entrar</a></div></div>', { tabs: 'perfil' });
    }
    const minhas = st.itens.filter(function (i) {
      return (i.solicitacao && i.solicitacao.matricula === s.matricula) || (i.devolucao && i.devolucao.matricula === s.matricula);
    });
    const recusas = [];
    st.itens.forEach(function (i) {
      if (!Array.isArray(i.historicoRecusas)) return;
      i.historicoRecusas.forEach(function (r) {
        if (r.matricula === s.matricula) recusas.push({ item: i, recusa: r });
      });
    });
    recusas.sort(function (a, b) {
      return new Date(b.recusa.recusadaEm || b.recusa.em) - new Date(a.recusa.recusadaEm || a.recusa.em);
    });
    const cadastrados = st.itens.filter(function (i) { return LP.ehMeuCadastro(i, s); });
    function linha(i, extra, chip) {
      return '<a class="row-link" href="#/item/' + i.id + '">' + LP.thumb(i, 'sm') + '<div><strong>' + E(i.nome) + '</strong><span>' + extra + '</span></div>' + (chip || LP.statusChip(i.status)) + '</a>';
    }
    function linhaCadastrado(i) {
      const extra = i.id + ' · ' + LP.fmt.relativo(i.entrada);
      if (!LP.podeEditarProprioItem(i, s)) return linha(i, extra);
      const hrefEditar = s.perfil === 'gestor' ? ('#/secretaria/editar/' + i.id) : ('#/editar/' + i.id);
      return '<div class="row-item">' +
        '<a class="row-link row-link-main" href="#/item/' + i.id + '">' + LP.thumb(i, 'sm') + '<div><strong>' + E(i.nome) + '</strong><span>' + extra + '</span></div></a>' +
        '<div class="row-item-end">' + LP.statusChip(i.status) +
        '<a class="icon-btn icon-btn-box row-edit-btn" href="' + hrefEditar + '" title="Editar ' + E(i.id) + '" aria-label="Editar ' + E(i.nome) + '">' + I('edit', 16) + '</a>' +
        '</div></div>';
    }
    const body = header('Perfil', { nav: 'perfil' }) +
      '<div class="m-body">' +
      '<div class="page-head"><div><h2>Meu perfil</h2><p>Acompanhe suas solicitações e os itens que cadastrou.</p></div></div>' +
      '<div class="profile-card"><div class="avatar">' + E(s.nome.split(' ').map(function (p) { return p[0]; }).slice(0, 2).join('')) + '</div>' +
      '<div><strong>' + E(s.nome) + '</strong><span>' + E(s.email) + '</span><span>Matrícula ' + E(s.matricula) + '</span></div></div>' +
      '<h3 class="section-title">Minhas solicitações</h3>' +
      (minhas.length ? '<div class="rows">' + minhas.map(function (i) {
        const txt = i.status === 'destinado' && i.devolucao ? 'Reaproveitado em ' + LP.fmt.data(i.devolucao.em)
          : i.status === 'devolvido' ? 'Retirado em ' + LP.fmt.data(i.devolucao.em)
          : i.solicitacao && i.solicitacao.estado === 'aprovada'
            ? (i.solicitacao.tipo === 'reaproveitamento' ? 'Reaproveitamento aprovado' : 'Aprovada') + ': pode buscar na secretaria'
            : (i.solicitacao && i.solicitacao.tipo === 'reaproveitamento' ? 'Reaproveitamento pedido ' : 'Pedida ') + LP.fmt.relativo(i.solicitacao.em);
        return linha(i, txt, LP.statusChipUsuario(i, s));
      }).join('') + '</div>' : '<p class="muted pad">Você ainda não solicitou nenhum item.</p>') +
      (recusas.length ? '<h3 class="section-title">Solicitações recusadas</h3><div class="rows">' + recusas.map(function (x) {
        const dt = x.recusa.recusadaEm || x.recusa.em;
        return '<a class="row-link" href="#/item/' + x.item.id + '">' + LP.thumb(x.item, 'sm') +
          '<div><strong>' + E(x.item.nome) + '</strong><span>Recusada ' + LP.fmt.relativo(dt) + '</span>' +
          '<span class="row-reason">Motivo: ' + E(x.recusa.motivo) + '</span></div>' +
          '<span class="chip st-old">Recusada</span></a>';
      }).join('') + '</div>' : '') +
      '<h3 class="section-title">Itens que cadastrei</h3>' +
      (cadastrados.length ? '<div class="rows">' + cadastrados.map(linhaCadastrado).join('') + '</div>'
        : '<p class="muted pad">Nenhum item cadastrado por você.</p>') +
      '<div class="lgpd">' + I('shield', 18) + '<p><b>Seus dados (LGPD).</b> Guardamos só nome, matrícula e e-mail, para registrar quem cadastrou, pediu ou retirou um item. Apenas a secretaria vê esses dados, e eles são apagados ao fim do prazo de retenção.</p></div>' +
      (s.perfil === 'gestor' ? '<a class="btn btn-primary btn-block" href="#/secretaria/solicitacoes">' + I('shield', 18) + 'Abrir painel da secretaria</a>' : '') +
      '<button type="button" class="btn btn-ghost btn-block" data-action="sair">' + I('logout', 18) + 'Sair</button>' +
      '</div>';
    return screen(body, { tabs: 'perfil' });
  };
  LP.actions.sair = async function () {
    LP.userEditDraft = {};
    await LP.store.sair();
    LP.toast('Você saiu.', 'info');
    LP.go('#/catalogo');
  };
})(window.LP);
