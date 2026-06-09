// ============================================================================
// ── JAVA SCRIPT: MODULO - UI REQUERENTES
//    Gerenciamento dinâmico de beneficiários
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const UIRequerentes = (function () {
  'use strict';

  // ── Constantes CSS ────────────────────────────────────────────────────────
  const CSS = {
    CAMPO: 'campo-flutuante',
    CAMPOS_GRID: 'campos-grid',
    SUBTITULO: 'subtitulo-secao-form',
    GRID_2: 'form-grid-2',
    GRID_3: 'form-grid-3',
    GRID_4: 'form-grid-4',
    GRID_5: 'form-grid-5',
    GRID_6: 'form-grid-6',
    GRID_7: 'form-grid-7',
    GRID_8: 'form-grid-8',
    GRID_9: 'form-grid-9',
    HIDDEN: 'hidden',
    SPAN_2: 'span-2',
    SPAN_3: 'span-3',
    SPAN_4: 'span-4',
  };

  const CARD_IDS = {
    requerente: 'cardRequerentes1',
    perdaDireito: 'cardRequerentes3',
    cotaReserva: 'cardRequerentes4',
  };

  /** UID fixo por tipo — cada card tem apenas um formulário permanente. */
  const FORM_UIDS = {
    requerente: 1001,
    perdaDireito: 1003,
    cotaReserva: 1004,
  };

  let _tipoAtivo = 'requerente';

  /**
   * Entradas salvas por tipo — cada item é um snapshot completo dos campos.
   * Estrutura: { uid: number, seq: number, campos: {}, nome, cpf, grau }
   */
  const _entradas = {
    requerente: [],
    perdaDireito: [],
    cotaReserva: [],
  };

  /** Sequência global por tipo para numeração contínua mesmo após exclusões. */
  const _seqEntradas = {
    requerente: 0,
    perdaDireito: 0,
    cotaReserva: 0,
  };

  /**
   * UID da entrada em modo de edição (null = nova entrada).
   * Quando não null, Salvar atualiza a entrada em vez de criar nova.
   */
  const _editandoUid = {
    requerente: null,
    perdaDireito: null,
    cotaReserva: null,
  };

  const FILTRO_CARD_MAP = {
    requerente: { cardId: CARD_IDS.requerente },
    perdaDireito: { cardId: CARD_IDS.perdaDireito },
    cotaReserva: { cardId: CARD_IDS.cotaReserva },
  };

  const TIPO_LABELS = {
    requerente: 'Requerente',
    perdaDireito: 'Perda do Direito',
    cotaReserva: 'Cota Reserva',
  };

  /**
   * Configuração de snapshot por tipo: prefixo de _uid, campos de
   * nome/CPF/grau exibidos na tabela resumo.
   */
  const SNAPSHOT_CFG = {
    requerente: {
      pref: 'req',
      nomeCampo: 'nomeReq',
      cpfCampo: 'cpfReq',
      grauCampo: 'grauParentescoReq',
    },
    perdaDireito: {
      pref: 'pd',
      nomeCampo: 'nomePd',
      cpfCampo: 'cpfPd',
      grauCampo: 'grauParentescoPd',
    },
    cotaReserva: {
      pref: 'cr',
      nomeCampo: 'nomeCr',
      cpfCampo: null, // cota reserva não tem CPF
      grauCampo: 'grauParentescoCr',
    },
  };

  // ── Helpers gerais ────────────────────────────────────────────────────────

  /**
   * Gera ID único no padrão: req-<prefixo>-<uid>-<campo>
   * Garante que cada card possua IDs de DOM exclusivos (Fortify CWE-116).
   */
  function _uid(prefixo, uid, campo) {
    return 'req-' + prefixo + '-' + uid + '-' + campo;
  }

  function _criarCampoTexto(id, label, attrs, extraClasses) {
    attrs = attrs || {};
    extraClasses = extraClasses || [];
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO].concat(extraClasses).join(' ');
    const input = document.createElement('input');
    input.type = attrs.type || 'text';
    input.id = id;
    input.name = id;
    input.placeholder = attrs.placeholder || ' ';
    input.autocomplete = attrs.autocomplete || 'off';
    if (attrs.maxlength) input.maxLength = attrs.maxlength;
    if (attrs.required) input.required = true;
    if (attrs.readonly) input.readOnly = true;
    if (attrs.spellcheck === false) input.spellcheck = false;
    Object.keys(attrs)
      .filter((k) => k.startsWith('data-'))
      .forEach((attr) => input.setAttribute(attr, attrs[attr]));
    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;
    wrapper.appendChild(input);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  function _criarCampoTextarea(id, label, attrs, extraClasses) {
    attrs = attrs || {};
    extraClasses = extraClasses || [];
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, 'campo-textarea'].concat(extraClasses).join(' ');
    const ta = document.createElement('textarea');
    ta.id = id;
    ta.name = id;
    ta.placeholder = attrs.placeholder || ' ';
    ta.rows = attrs.rows || 4;
    if (attrs.maxlength) ta.maxLength = attrs.maxlength;
    if (attrs.required) ta.required = true;
    if (attrs.readonly) ta.readOnly = true;
    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;
    wrapper.appendChild(ta);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

    // ── Construção de linhas ───────────────────────────────────
  function _criarLinha(classeLinha, filhos) {
    filhos = filhos || [];
    const linha = document.createElement('div');
    linha.className = classeLinha;
    filhos.forEach((f) => {
      if (f) linha.appendChild(f);
    });
    return linha;
  }

  // ── Construção de subtítulos com ícones (WCAG 1.3.5 / Fortify CWE-116) ─────────────────
  function _criarSubtitulo(icone, texto, subtexto) {
    const h4 = document.createElement('h4');
    h4.className = 'subtitulo-secao-form';
    const si = document.createElement('span');
    si.className = 'fas ' + icone;
    si.setAttribute('aria-hidden', 'true');
    h4.appendChild(si);
    h4.appendChild(document.createTextNode(' ' + texto));
    if (subtexto) {
      const small = document.createElement('small');
      small.className = 'subtitulo-subtexto';
      small.textContent = ' ' + subtexto;
      h4.appendChild(small);
    }
    return h4;
  }

  // ── Helpers específicos de selects (alimentados pela API-MANAGER) ──────────────────

  /**
   * Cria um <div class="campo-flutuante"> com <select> e <label>.
   *
   * FLUXO DE DADOS (API first / fallback offline):
   *   1. Na criação: o select é montado com as opções do fallback local (offline).
   *   2. Após fetch bem-sucedido: APIManager.Utils.populateSelect() sobrescreve
   *      as opções pelo conteúdo da planilha — o placeholder é sempre recriado.
   *   3. Em modo offline total: o select permanece com os fallbacks passados aqui.
   *
   * PLACEHOLDER (WCAG 1.3.5 / Fortify CWE-116 / SonarQube S1940):
   *   - value=""   → não persiste no estado interno
   *   - disabled   → não selecionável pelo usuário
   *   - hidden     → oculto no dropdown (aparece apenas o texto em branco no campo)
   *   - selected   → ativo por padrão enquanto nenhuma opção real for escolhida
   *   - textContent="" → campo aparece visualmente em branco (requisito visual)
   *   - selectedIndex=0 explícito após append → garante exibição correta em
   *     todos os browsers (alguns ignoram selected=true se outro opt foi rendered)
   *
   * @param {string}   id           - ID único do select no DOM (Fortify CWE-116)
   * @param {string}   label        - Texto da label flutuante
   * @param {Array}    opcoes       - [{value, label}] — fallback offline
   * @param {Object}   attrs        - Atributos adicionais (required, hint, etc.)
   * @param {string[]} extraClasses - Classes extras para o wrapper
   */

  function criarSelect(id, label, opcoes, attrs = {}, extraClasses = []) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...extraClasses].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.autocomplete = 'off';
    if (attrs.required) select.required = true;
    const placeholder = document.createElement('option');
    placeholder.value = ''; // nunca salvo em _estado
    placeholder.textContent = ''; // campo visualmente vazio quando ativo
    select.appendChild(placeholder); // append direto antes do loop: índice 0

    // ── Opções reais (fallback offline) ───────────────────────────────────
    // Modelo de snapshot: o formulário inicia em branco; a restauração em edição
    // é feita por _preencherFormulario(), portanto não há valor pré-selecionado.
    opcoes.forEach(({ value, label: optLabel }) => {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = optLabel;
      select.appendChild(opt);
    });
    select.selectedIndex = 0;

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);

    if (attrs.hint) {
      const hint = document.createElement('small');
      hint.className = 'campo-hint';
      hint.textContent = attrs.hint;
      wrapper.appendChild(hint);
    }

    return wrapper;
  }

  // ── Helpers de selects — API first, fallback se offline ──────────────────
  //
  // CONVENÇÃO DE VALUE:
  //   - Postos  → item.sigla  (identificador único do posto, ex: "Cel", "1° Ten")
  //   - Outros  → item.cod    (código numérico da planilha, ex: "0", "1", "05")
  //
  // O APIManager.UI.render*() sobrescreve o select após o fetch usando o mesmo
  // critério de value, garantindo consistência entre modo online e offline.

  // ── Helpers privados de resolução de opções ───────────────────────────────
  // Fonte única: APIManager.Fallbacks (modo offline) → CacheDados (pós-API).
  // Elimina cópias locais de dados estáticos (SRP — Prompt §3).

  // ── Helpers de criação de campos e linhas ────────────────────────────────

  // ── Selects alimentados UNICAMENTE pela API-MANAGER ───────────────────────
  // Fonte única de dados: o cache do APIManager (globalThis.CacheDados →
  // APIManager.cache), populado pela API (Google Sheets) com o fallback offline
  // do próprio APIManager. A UI não mantém listas locais para estes campos.

  /**
   * Fonte única de dados da API-MANAGER para uma chave, na ordem de prioridade:
   *   1. globalThis.CacheDados[chave]   — cache global atualizado pós-fetch
   *   2. APIManager.cache[chave]        — cache interno do APIManager
   *   3. APIManager.Fallbacks[chave]()  — dados offline do próprio APIManager
   *
   * O passo 3 (fallback) é essencial: os formulários de requerente são
   * renderizados por EventManager.init() ANTES de APIManager.init() resolver,
   * então sem ele os selects ficariam vazios até o fetch terminar. Replica o
   * comportamento de _resolverOpcoes() do ui-instituidor (que já funciona).
   */
  function _cacheAPI(chave) {
    const c1 = globalThis.CacheDados?.[chave];
    if (Array.isArray(c1) && c1.length) return c1;
    const c2 = globalThis.APIManager?.cache?.[chave];
    if (Array.isArray(c2) && c2.length) return c2;
    const fb = globalThis.APIManager?.Fallbacks?.[chave];
    if (typeof fb === 'function') {
      const arr = fb();
      if (Array.isArray(arr) && arr.length) return arr;
    }
    return [];
  }

  /** (Re)popula um <select> a partir do cache da API preservando o valor atual. */
  function _popularSelectAPI(select, chave, mapFn, ordenar) {
    const valorAtual = select.value;
    while (select.options.length > 0) select.remove(0);
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '';
    select.appendChild(ph);

    let dados = _cacheAPI(chave);
    if (typeof ordenar === 'function') dados = [...dados].sort(ordenar);
    dados.forEach((item) => {
      const opt = mapFn(item);
      if (opt) select.appendChild(opt);
    });

    select.selectedIndex = 0;
    if (valorAtual) {
      const existe = Array.from(select.options).some((o) => !o.disabled && o.value === valorAtual);
      if (existe) select.value = valorAtual;
    }
  }

  /** Cria um campo flutuante com <select> marcado para repopulação pela API. */
  function _criarSelectAPI(id, label, kind, chave, mapFn, extraClasses, ordenar) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...(extraClasses || [])].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.required = true;
    select.autocomplete = 'off';
    select.dataset.selectKind = kind; // marcador para os atualizar*() correspondentes
    select.dataset.cacheKey = chave;
    _popularSelectAPI(select, chave, mapFn, ordenar);

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  // Mapeadores opção (value/label) por tipo de dado da API.
  const _mapTiposProcessos = (tp) => {
    const o = document.createElement('option');
    o.value = tp.cod;
    o.textContent = tp.descricao;
    return o;
  };
  const _mapTipoBanco = (tb) => {
    const o = document.createElement('option');
    o.value = tb.cod;
    o.textContent = tb.cod ? `${tb.cod} — ${tb.descricao}` : tb.descricao;
    return o;
  };
  const _ordenarPorDescricao = (a, b) => (a.descricao || '').localeCompare(b.descricao || '');

  // SVP Regional (aba REGIOES): value/label = SIGLA (coluna G = siglaParecer);
  // o nome da região ({nomeRegiao}) vem da coluna H (descricaoParecer).
  const _mapSVPR = (r) => {
    const sigla = r.siglaParecer || r.sigla || '';
    if (!sigla) return null;
    const o = document.createElement('option');
    o.value = sigla;
    o.textContent = sigla;
    o.title = r.descricaoParecer || r.descricao || '';
    return o;
  };

  // ── Select: Tipos de Processos (API) ──────────────────────────────────────
  function _criarSelectTiposProcessos(id, label, extraClasses = []) {
    return _criarSelectAPI(id, label, 'tiposProcessos', 'tiposProcessos', _mapTiposProcessos, extraClasses);
  }

  // ── Select: Tipos de Bancos (API) ─────────────────────────────────────────
  function _criarSelectTiposBancos(id, label, extraClasses = []) {
    return _criarSelectAPI(id, label, 'tiposBancos', 'tiposBancos', _mapTipoBanco, extraClasses, _ordenarPorDescricao);
  }

  // ── Select: SVP Regional (API REGIOES) ────────────────────────────────────
  function _criarSelectSVPR(id, label, extraClasses = []) {
    return _criarSelectAPI(id, label, 'svpr', 'regioes', _mapSVPR, extraClasses);
  }

  /** Repopula os selects de SVP Regional quando a API REGIOES atualiza o cache. */
  function atualizarSVPR() {
    document
      .querySelectorAll('select[data-select-kind="svpr"]')
      .forEach((s) => _popularSelectAPI(s, 'regioes', _mapSVPR));
  }

  /** Nome da Região (coluna H) correspondente à sigla SVPR selecionada. */
  function _nomeRegiaoPorSigla(sigla) {
    const s = String(sigla ?? '').trim();
    if (!s) return '';
    const r = _cacheAPI('regioes').find(
      (it) => (it.siglaParecer || it.sigla) === s,
    );
    return r ? (r.descricaoParecer || r.descricao || '') : '';
  }

  /** Repopula todos os selects de Tipo de Processo quando a API atualiza o cache. */
  function atualizarTiposProcessos() {
    document
      .querySelectorAll('select[data-select-kind="tiposProcessos"]')
      .forEach((s) => _popularSelectAPI(s, 'tiposProcessos', _mapTiposProcessos));
  }

  /** Repopula todos os selects de Banco quando a API atualiza o cache. */
  function atualizarTiposBancos() {
    document
      .querySelectorAll('select[data-select-kind="tiposBancos"]')
      .forEach((s) => _popularSelectAPI(s, 'tiposBancos', _mapTipoBanco, _ordenarPorDescricao));
  }

  // ── Select: Estado Civil ────────────────────────
  /** (Re)popula um select de Estado Civil a partir do cache da API, preservando o valor salvo. */
  function _popularEstadoCivil(select) {
    while (select.options.length > 1) select.remove(1); // mantém o placeholder (índice 0)
    _cacheAPI('estadoCivil').forEach((ec) => {
      const opt = document.createElement('option');
      opt.value = ec.cod;
      opt.textContent = ec.descricao;
      opt.title = ec.descricao;
      select.appendChild(opt);
    });
    select.selectedIndex = 0;
  }

  function _criarSelectEstadoCivil(id, labelTexto, extraClasses = []) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...extraClasses].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.required = true;
    select.autocomplete = 'off';
    select.dataset.selectKind = 'estadoCivil'; // marcador para atualizarEstadoCivil()

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '';
    select.appendChild(placeholder);

    _popularEstadoCivil(select);

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = labelTexto;

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  /** Repopula todos os selects de Estado Civil quando o cache da API é atualizado. */
  function atualizarEstadoCivil() {
    document.querySelectorAll('select[data-select-kind="estadoCivil"]').forEach(_popularEstadoCivil);
  }

  // ── Select: Condição do Requerente (Grau de Parentesco) ────────────────────

  /** Fonte de dados de Grau de Parentesco (CacheDados → APIManager.cache → Fallbacks). */
  function _obterDadosGrauParentesco() {
    return _cacheAPI('grauParentesco');
  }

  /**
   * (Re)popula um select de Condição do Requerente preservando o valor atual.
   * Cada opção carrega o amparo legal em data-amparo para alimentar o campo.
   */
  function _popularSelectGrauParentesco(select) {
    const valorAtual = select.value;
    while (select.options.length > 0) select.remove(0);
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '';
    select.appendChild(ph);

    const frag = document.createDocumentFragment();
    _obterDadosGrauParentesco().forEach((item) => {
      const opt = document.createElement('option');
      opt.value = String(item.cod ?? item.codigo ?? '');
      opt.textContent = item.descricao || '';
      if (item.amparoLegal) opt.dataset.amparo = item.amparoLegal;
      frag.appendChild(opt);
    });
    select.appendChild(frag);

    select.selectedIndex = 0;
    if (valorAtual) {
      const existe = Array.from(select.options).some((o) => !o.disabled && o.value === valorAtual);
      if (existe) select.value = valorAtual;
    }
  }

  /**
   * Cria o campo Grau de Parentesco, alimentado UNICAMENTE pela API-MANAGER.
   * O marcador data-select-kind permite a repopulação confiável quando a API
   * termina de carregar (substitui a antiga fila de pendências, que descartava
   * o select se a primeira tentativa ocorresse com o cache ainda vazio).
   */
  function _criarSelectGrauParentesco(id, label, extraClasses = []) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...extraClasses].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.autocomplete = 'off';
    select.required = true;
    select.dataset.selectKind = 'grauParentesco'; // marcador para atualizarGrauParentesco()

    _popularSelectGrauParentesco(select);

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label || 'Condição do Requerente';

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  /** Religa o campo Amparo Legal ao select de Grau de Parentesco do Requerente. */
  function _reconectarAmparo(select) {
    const match = select.id ? /^req-req-(\d+)-grauParentescoReq$/.exec(String(select.id)) : null;
    if (!match) return;
    const inputAmparo = document.getElementById(_uid('req', match[1], 'amparoLegal'));
    if (inputAmparo) _conectarAmparoAoGrauParentesco(select, inputAmparo);
  }

  /** Repopula todos os selects de Grau de Parentesco quando a API atualiza o cache. */
  function atualizarGrauParentesco() {
    document.querySelectorAll('select[data-select-kind="grauParentesco"]').forEach((s) => {
      _popularSelectGrauParentesco(s);
      _reconectarAmparo(s);
    });
  }

  /**
   * Select de OM — construção manual para suportar tooltip (title) por opção.
   */
  /** (Re)popula um select de OM a partir do cache da API, preservando o valor salvo. */
  function _popularOM(select) {
    while (select.options.length > 1) select.remove(1); // mantém o placeholder (índice 0)
    _cacheAPI('orgaos').forEach((om) => {
      const opt = document.createElement('option');
      opt.value = om.sigla;
      opt.textContent = om.sigla;
      opt.title = om.descricao;
      select.appendChild(opt);
    });
    select.selectedIndex = 0;
  }

  function _criarSelectOM(id, label, extraClasses = []) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...extraClasses].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.required = true;
    select.autocomplete = 'off';
    select.dataset.selectKind = 'om'; // marcador para atualizarOM()

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '';
    select.appendChild(placeholder);

    _popularOM(select);

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  /** Repopula todos os selects de OM quando o cache da API é atualizado. */
  function atualizarOM() {
    document.querySelectorAll('select[data-select-kind="om"]').forEach(_popularOM);
  }

  // ── Conexão Condição ↔ Amparo Legal ──────────────────────────────────────

  function _conectarAmparoAoGrauParentesco(selectGrau, inputAmparo) {
    if (!selectGrau || !inputAmparo) return;

    function handler() {
      const opt = this.options[this.selectedIndex];
      inputAmparo.value = opt?.dataset.amparo ?? ''; // S6582: optional chain | S7761: .dataset
      inputAmparo.dispatchEvent(new Event('input', { bubbles: true }));
    }

    if (selectGrau._amparoHandler) {
      selectGrau.removeEventListener('change', selectGrau._amparoHandler);
    }
    selectGrau._amparoHandler = handler;
    selectGrau.addEventListener('change', handler);
  }

  // ── Cofre Público: bloco dinâmico ──────────────────────────────────────────────

  /**
   * Constrói e retorna a estrutura HTML de um bloco individual de Cofre Público.
   */
  function _criarBlocoCofrePublico(uid, idx, seqUid, onRemover) {
    const blocoId = 'req-cofre-bloco-' + uid + '-' + seqUid;
    const bloco = document.createElement('div');
    bloco.className = 'req-cofre-bloco';
    bloco.id = blocoId;

    // S7761: .dataset em vez de setAttribute('data-*') | 'idx' é o parâmetro correto (não 'num')
    bloco.dataset.cofreIdx = String(idx);

    // Cabeçalho estrutural do bloco dinâmico
    const cabecalho = document.createElement('div');
    cabecalho.className = 'req-cofre-cabecalho';

    const titulo = document.createElement('span');
    titulo.className = 'req-cofre-titulo';
    titulo.textContent = 'Cofre Público #' + idx;

    // Botão para exclusão do bloco atual
    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'req-cofre-btn-remover';
    btnRemover.setAttribute('aria-label', 'Remover Cofre Público #' + idx);
    // S6819: zero innerHTML — ícone via nó DOM
    const icRemover = document.createElement('span');
    icRemover.className = 'fas fa-minus';
    icRemover.setAttribute('aria-hidden', 'true');
    btnRemover.appendChild(icRemover);
    btnRemover.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onRemover === 'function') onRemover(blocoId);
    });

    cabecalho.appendChild(titulo);
    cabecalho.appendChild(btnRemover);

    // Grade 6 colunas: Órgão=4 | Remuneração=1 | Mês/Ano=1
    const campos = document.createElement('div');
    campos.className = CSS.GRID_6 + ' req-cofre-campos';

    const idOrgao = _uid('cof', uid, 'orgaoRem-' + seqUid);
    const idBruta = _uid('cof', uid, 'remBruta-' + seqUid);
    const idMesRef = _uid('cof', uid, 'mesRef-' + seqUid);

    campos.appendChild(
      _criarCampoTexto(
        idOrgao,
        'Órgão de Remessa',
        { maxlength: 80, 'data-uppercase': '' },
        ['span-4'] // ocupa 4 das 6 colunas
      )
    );
    campos.appendChild(
      _criarCampoTexto(
        idBruta,
        'Remuneração Bruta',
        { 'data-monetario': '' }
        // ocupa 1 coluna (padrão)
      )
    );
    // Campo Mês de Referência com máscara MÊS/AAAA
    campos.appendChild(
      _criarCampoTexto(idMesRef, 'Mês/Ano de Referência', {
        maxlength: 14,
        placeholder: 'JANEIRO/2026',
        'data-mes-ano': '',
        'data-uppercase': '',
      })
      // ocupa 1 coluna (padrão)
    );

    bloco.appendChild(cabecalho);
    bloco.appendChild(campos);
    return bloco;
  }

  /**
   * Corrige sequencialmente os números de exibição e rótulos ARIA após uma remoção.
   */
  function _renumerarCofres(containerBlocos) {
    containerBlocos.querySelectorAll('.req-cofre-bloco').forEach((bloco, i) => {
      const num = i + 1;
      const t = bloco.querySelector('.req-cofre-titulo');
      if (t) t.textContent = 'Cofre Público #' + num;
      bloco.dataset.cofreIdx = String(num); // S7761: .dataset em vez de setAttribute('data-*')
      const btn = bloco.querySelector('.req-cofre-btn-remover');
      if (btn) btn.setAttribute('aria-label', 'Remover Cofre Público #' + num);
    });
  }

  /**
   * Oculta visualmente o botão de remoção se houver apenas um bloco ativo em tela.
   */
  function _atualizarBotoesRemoverCofre(containerBlocos) {
    const blocos = containerBlocos.querySelectorAll('.req-cofre-bloco');
    const unico = blocos.length <= 1;
    blocos.forEach((b) => {
      const btn = b.querySelector('.req-cofre-btn-remover');
      if (btn) {
        btn.classList.toggle('req-cofre-btn--oculto', unico);
        btn.setAttribute('aria-hidden', String(unico));
      }
    });
  }

  /**
   * Inicializa o container mestre de gerenciamento dos blocos replicáveis de Cofre Público.
   */
  function _criarContainerCofres(uid) {
    const wrapper = document.createElement('div');
    wrapper.className = 'req-cofre-wrapper';
    wrapper.id = 'req-cofre-wrapper-' + uid;

    const containerBlocos = document.createElement('div');
    containerBlocos.className = 'req-cofre-container';
    containerBlocos.id = 'req-cofre-container-' + uid;

    let _seq = 0;

    function _adicionarBloco() {
      _seq += 1;
      const seqAtual = _seq;
      const idx = containerBlocos.querySelectorAll('.req-cofre-bloco').length + 1;
      const bloco = _criarBlocoCofrePublico(uid, idx, seqAtual, (blocoId) => {
        const el = document.getElementById(blocoId);
        if (el?.parentNode) {
          el.remove(); // S7762: childNode.remove() em vez de parentNode.removeChild()
          _renumerarCofres(containerBlocos);
          _atualizarBotoesRemoverCofre(containerBlocos);
        }
      });
      containerBlocos.appendChild(bloco);
      _atualizarBotoesRemoverCofre(containerBlocos);

      setTimeout(() => {
        globalThis.Mascaras?.inicializarTodasMascaras?.();
      }, 50);
    }

    // Instancia o primeiro bloco obrigatório por padrão
    _adicionarBloco();

    // Cria a barra inferior de ações de inclusão
    const barraAcoesCofre = document.createElement('div');
    barraAcoesCofre.className = 'req-cofre-barra-acoes';

    const btnAdd = document.createElement('button');
    btnAdd.type = 'button';
    btnAdd.className = 'req-cofre-btn-adicionar';
    btnAdd.setAttribute('aria-label', 'Adicionar Cofre Público');
    // S6819: zero innerHTML — ícone e rótulo como nós DOM separados
    const icAdd = document.createElement('span');
    icAdd.className = 'fas fa-plus';
    icAdd.setAttribute('aria-hidden', 'true');
    const lblAdd = document.createElement('span');
    lblAdd.textContent = 'Adicionar Cofre Público';
    btnAdd.appendChild(icAdd);
    btnAdd.appendChild(lblAdd);
    btnAdd.addEventListener('click', (e) => {
      e.stopPropagation();
      _adicionarBloco();
    });

    barraAcoesCofre.appendChild(btnAdd);
    wrapper.appendChild(containerBlocos);
    wrapper.appendChild(barraAcoesCofre);
    return wrapper;
  }

  // ── Cota Incorporada: bloco dinâmico (mesmo padrão do Cofre Público) ────────

  /**
   * Constrói um bloco individual de "Cota Incorporada", visualmente igual ao
   * bloco de Cofre Público (reutiliza as classes .req-cofre-*), com os campos:
   * nomeCi, cpfCi, grauParentescoCi (API grauParentesco) e cotaParteCi (% 2 casas).
   * IDs com prefixo 'ci' e sufixo de sequência → únicos por bloco (Fortify CWE-116).
   */
  function _criarBlocoCotaIncorporada(uid, idx, seqUid, onRemover) {
    const blocoId = 'req-cota-bloco-' + uid + '-' + seqUid;
    const bloco = document.createElement('div');
    bloco.className = 'req-cofre-bloco';
    bloco.id = blocoId;
    bloco.dataset.cotaIdx = String(idx);

    const cabecalho = document.createElement('div');
    cabecalho.className = 'req-cofre-cabecalho';

    const titulo = document.createElement('span');
    titulo.className = 'req-cofre-titulo';
    titulo.textContent = 'Cota Incorporada #' + idx;

    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'req-cofre-btn-remover';
    btnRemover.setAttribute('aria-label', 'Remover Cota Incorporada #' + idx);
    const icRemover = document.createElement('span');
    icRemover.className = 'fas fa-minus';
    icRemover.setAttribute('aria-hidden', 'true');
    btnRemover.appendChild(icRemover);
    btnRemover.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onRemover === 'function') onRemover(blocoId);
    });

    cabecalho.appendChild(titulo);
    cabecalho.appendChild(btnRemover);

    // Grade: Nome=2 | CPF=1 | Grau de Parentesco=2 | Cota-Parte=1  (total 6 colunas)
    const campos = document.createElement('div');
    campos.className = CSS.GRID_6 + ' req-cofre-campos';

    campos.appendChild(
      _criarCampoTexto(
        _uid('ci', uid, 'nomeCi-' + seqUid),
        'Nome Completo',
        { maxlength: 100, 'data-uppercase': '', spellcheck: false },
        ['span-2']
      )
    );
    campos.appendChild(_criarCampoTexto(_uid('ci', uid, 'cpfCi-' + seqUid), 'CPF', { maxlength: 14, 'data-cpf': '' }));
    campos.appendChild(
      _criarSelectGrauParentesco(_uid('ci', uid, 'grauParentescoCi-' + seqUid), 'Grau de Parentesco', [CSS.SPAN_2])
    );
    campos.appendChild(
      _criarCampoTexto(_uid('ci', uid, 'cotaParteCi-' + seqUid), 'Cota-Parte (%)', { 'data-percentual': '' })
    );

    bloco.appendChild(cabecalho);
    bloco.appendChild(campos);
    return bloco;
  }

  /** Renumera os blocos de Cota Incorporada após uma remoção. */
  function _renumerarCotaIncorporada(containerBlocos) {
    containerBlocos.querySelectorAll('.req-cofre-bloco').forEach((bloco, i) => {
      const num = i + 1;
      const t = bloco.querySelector('.req-cofre-titulo');
      if (t) t.textContent = 'Cota Incorporada #' + num;
      bloco.dataset.cotaIdx = String(num);
      const btn = bloco.querySelector('.req-cofre-btn-remover');
      if (btn) btn.setAttribute('aria-label', 'Remover Cota Incorporada #' + num);
    });
  }

  /** Oculta o botão de remover quando há apenas um bloco de Cota Incorporada. */
  function _atualizarBotoesRemoverCotaIncorporada(containerBlocos) {
    const blocos = containerBlocos.querySelectorAll('.req-cofre-bloco');
    const unico = blocos.length <= 1;
    blocos.forEach((b) => {
      const btn = b.querySelector('.req-cofre-btn-remover');
      if (btn) {
        btn.classList.toggle('req-cofre-btn--oculto', unico);
        btn.setAttribute('aria-hidden', String(unico));
      }
    });
  }

  /**
   * Container mestre da Seção "Cota Incorporada" — replicável via botão
   * "+ Adicionar Cota Incorporada", exatamente como os Cofres Públicos.
   */
  function _criarContainerCotaIncorporada(uid) {
    const wrapper = document.createElement('div');
    wrapper.className = 'req-cofre-wrapper';
    wrapper.id = 'req-cota-wrapper-' + uid;

    const containerBlocos = document.createElement('div');
    containerBlocos.className = 'req-cofre-container';
    containerBlocos.id = 'req-cota-container-' + uid;

    let _seq = 0;

    function _adicionarBloco() {
      _seq += 1;
      const seqAtual = _seq;
      const idx = containerBlocos.querySelectorAll('.req-cofre-bloco').length + 1;
      const bloco = _criarBlocoCotaIncorporada(uid, idx, seqAtual, (blocoId) => {
        const el = document.getElementById(blocoId);
        if (el?.parentNode) {
          el.remove();
          _renumerarCotaIncorporada(containerBlocos);
          _atualizarBotoesRemoverCotaIncorporada(containerBlocos);
        }
      });
      containerBlocos.appendChild(bloco);
      _atualizarBotoesRemoverCotaIncorporada(containerBlocos);

      setTimeout(() => {
        globalThis.Mascaras?.inicializarTodasMascaras?.();
        atualizarGrauParentesco(); // popula o select de grau do bloco recém-criado
      }, 50);
    }

    // Primeiro bloco obrigatório por padrão
    _adicionarBloco();

    const barraAcoes = document.createElement('div');
    barraAcoes.className = 'req-cofre-barra-acoes';

    const btnAdd = document.createElement('button');
    btnAdd.type = 'button';
    btnAdd.className = 'req-cofre-btn-adicionar';
    btnAdd.setAttribute('aria-label', 'Adicionar Cota Incorporada');
    const icAdd = document.createElement('span');
    icAdd.className = 'fas fa-plus';
    icAdd.setAttribute('aria-hidden', 'true');
    const lblAdd = document.createElement('span');
    lblAdd.textContent = 'Adicionar Cota Incorporada';
    btnAdd.appendChild(icAdd);
    btnAdd.appendChild(lblAdd);
    btnAdd.addEventListener('click', (e) => {
      e.stopPropagation();
      _adicionarBloco();
    });

    barraAcoes.appendChild(btnAdd);
    wrapper.appendChild(containerBlocos);
    wrapper.appendChild(barraAcoes);
    return wrapper;
  }

  // ── Formulários ───────────────────────────────────────────────────────────

  function _construirFormRequerente(grid, uid) {
    const u = (c) => _uid('req', uid, c);

    const idGrauParentesco = u('grauParentescoReq');
    const idAmparo = u('amparoLegal');
    const idOM = u('omReq');

    // 1. SEÇÃO: Informações do Processo
    grid.appendChild(_criarSubtitulo('fa-id-card', 'Informações do Processo'));

    grid.appendChild(
      _criarLinha(CSS.GRID_6, [
        _criarSelectTiposProcessos(u('tiposProcessos'), 'Tipo de Processo', [CSS.SPAN_2]),
        // SVP Regional alimentado pela API REGIOES (coluna G = sigla). O {nomeRegiao}
        // do documento vem da coluna H (descricaoParecer) da região selecionada.
        _criarSelectSVPR(u('svpr'), 'SVP Regional', [CSS.SPAN_2]),
        _criarCampoTexto(u('nup'), 'NUP', { maxlength: 20, 'data-nup': '' }),
        // DIC: texto livre, até 22 caracteres (ex.: AA-DIC-2026/00246-V01)
        _criarCampoTexto(u('dic'), 'DIC', { maxlength: 22, placeholder: 'AA-DIC-2026/00246-V01' }),
      ]) // CORREÇÃO: Fechamento correto da primeira linha de campos
    );

    // 2. SEÇÃO: Identificação do Requerente
    grid.appendChild(_criarSubtitulo('fa-id-card', 'Identificação'));

    // PRIMEIRA LINHA: Totaliza 6 colunas (Nome=2, CPF=1, Identidade=1, Órgão=1, Prec/CP=1)
    grid.appendChild(
      _criarLinha(CSS.GRID_6, [
        // Nome Completo (Ocupa 2 espaços)
        _criarCampoTexto(
          u('nomeReq'),
          'Nome Completo',
          {
            required: true,
            maxlength: 100,
            'data-uppercase': '',
            spellcheck: false,
          },
          [CSS.SPAN_2]
        ),
        // CPF (Ocupa 1 espaço)
        _criarCampoTexto(u('cpfReq'), 'CPF', {
          required: true,
          maxlength: 14,
          'data-cpf': '',
        }),
        // Identidade (Ocupa 1 espaço)
        _criarCampoTexto(u('idtReq'), 'Identidade', {
          required: true,
          maxlength: 13,
        }),
        // Órgão Expedidor (Ocupa 1 espaço)
        _criarCampoTexto(u('orgaoExpReq'), 'Órgão Expedidor', {
          required: true,
          maxlength: 20,
          'data-uppercase': '',
        }),
        // Prec/CP (Ocupa 1 espaço)
        _criarCampoTexto(u('precReq'), 'Prec/CP', {
          maxlength: 9,
          'data-prec': '',
        }),
      ])
    );

    // Instancia os dois selects dinâmicos primeiro
    const campoGrauParentesco = _criarSelectGrauParentesco(idGrauParentesco, 'Grau de Parentesco');
    const campoOM = _criarSelectOM(idOM, 'OM de Vinculação');

    // SOLUÇÃO VISUAL: Injeta a classe diretamente no wrapper para forçar a expansão no Grid
    campoGrauParentesco.classList.add(CSS.SPAN_3);
    campoOM.classList.add(CSS.SPAN_1);

    // TERCEIRA LINHA UNIFICADA: Totaliza 7 colunas (1 + 1 + 1 + 2 + 2) preenchendo 100% da tela
    grid.appendChild(
      _criarLinha(CSS.GRID_7, [
        // Estado Civil (1 coluna)
        _criarSelectEstadoCivil(u('estadoCivil'), 'Estado Civil'),

        // Naturalidade (1 coluna) — texto com formatação livre (sem capitalize)
        _criarCampoTexto(u('naturalidade'), 'Naturalidade', {
          maxlength: 60,
        }),

        // Data de Nascimento (1 coluna)
        _criarCampoTexto(u('nascimento'), 'Data de Nascimento', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),

        // Elementos com tamanho span-2 injetados manualmente
        campoGrauParentesco,
        campoOM,
      ])
    );

    // ── 4. SEÇÃO: Cofres Públicos ─────────────────────────────────────────────
    grid.appendChild(_criarSubtitulo('fa-id-card', 'Cofres Públicos'));

    // Instancia o componente Select para a pergunta de Cofre Público
    const selectCofreWrapper = criarSelect(
      u('cofrePublico'),
      'Cofre Público?',
      [
        { value: 'sim', label: 'Sim' },
        { value: 'nao', label: 'Não' },
      ],
      { required: true }
    );

    // Injeta o select dentro de uma linha estruturada em 3 colunas (GRID_3)
    grid.appendChild(_criarLinha(CSS.GRID_3, [selectCofreWrapper]));

    // Cria o container dependente que abrigará os campos específicos de cofres
    const containerCofres = _criarContainerCofres(uid);
    containerCofres.classList.add(CSS.HIDDEN);
    containerCofres.setAttribute('aria-hidden', 'true'); // Acessibilidade (WCAG 2.1)
    grid.appendChild(containerCofres);

    // Gerenciador de eventos: Controla a exibição condicional do container de cofres
    selectCofreWrapper.querySelector('select')?.addEventListener('change', function () {
      const isSim = this.value === 'sim';

      // Controla a visibilidade visual e semântica do container secundário
      containerCofres.classList.toggle(CSS.HIDDEN, !isSim);
      containerCofres.setAttribute('aria-hidden', String(!isSim));

      // SonarQube/Fortify: Higieniza e limpa inputs ocultados para evitar envios de dados fantasmas
      if (!isSim) {
        containerCofres.querySelectorAll('input, select').forEach((campo) => {
          campo.value = '';
          // Dispara evento de alteração caso o campo dependa de máscaras ou revalidações
          campo.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    });

    // ── 5. SEÇÃO: Cota Incorporada ─────────────────────────────────────────────
    grid.appendChild(_criarSubtitulo('fa-id-card', 'Cota Incorporada'));

    // Instancia o componente Select para a pergunta de Cota Incorporada
    const selectCotaWrapper = criarSelect(
      u('cotaIncorporada'),
      'Cota Incorporada?',
      [
        { value: 'sim', label: 'Sim' },
        { value: 'nao', label: 'Não' },
      ],
      { required: true }
    );

    // GRID_3 para igualar a largura do select "Cofre Público?" (também GRID_3)
    grid.appendChild(_criarLinha(CSS.GRID_3, [selectCotaWrapper]));

    // Cria o container dependente que abrigará os campos específicos de cota
    const containerCota = _criarContainerCotaIncorporada(uid);
    containerCota.classList.add(CSS.HIDDEN);
    containerCota.setAttribute('aria-hidden', 'true'); // Acessibilidade (WCAG 2.1)
    grid.appendChild(containerCota);

    // Gerenciador de eventos: Controla a exibição condicional do container de cota incorporada
    // Com os campos nome + cpf + grau de parentesco + cota-parte (%)
    selectCotaWrapper.querySelector('select')?.addEventListener('change', function () {
      const isSim = this.value === 'sim';

      // Controla a visibilidade visual e semântica do container secundário
      containerCota.classList.toggle(CSS.HIDDEN, !isSim);
      containerCota.setAttribute('aria-hidden', String(!isSim));

      // SonarQube/Fortify: Higieniza e limpa inputs ocultados para evitar envios de dados fantasmas
      if (!isSim) {
        containerCota.querySelectorAll('input, select').forEach((campo) => {
          campo.value = '';
          // Dispara evento de alteração caso o campo dependa de máscaras ou revalidações
          campo.dispatchEvent(new Event('change', { bubbles: true }));
        });
      }
    });

    grid.appendChild(_criarSubtitulo('fa-file-invoice-dollar', 'Informações do Benefício'));

    const wrapperDataLimite = _criarCampoTexto(u('dataLimite'), 'Data Limite do Benefício', {
      maxlength: 15,
      placeholder: 'DD/MM/AAAA',
      'data-padrao': '',
    });
    wrapperDataLimite.classList.add(CSS.HIDDEN);
    wrapperDataLimite.setAttribute('aria-hidden', 'true');

    const selectIndWrapper = criarSelect(
      u('indeterminada'),
      'Pensão Indeterminada?',
      [
        { value: 'sim', label: 'Sim' },
        { value: 'nao', label: 'Não' },
      ],
      { required: true }
    );

    grid.appendChild(
      _criarLinha(CSS.GRID_4, [
        _criarCampoTexto(u('cotaParte'), 'Cota-Parte (%)', {
          'data-percentual': '',
        }),
        _criarCampoTexto(u('dataInicio'), 'Data Início Pensão', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        selectIndWrapper,
        wrapperDataLimite,
      ])
    );

    selectIndWrapper.querySelector('select').addEventListener('change', function () {
      const ind = this.value === 'sim';
      wrapperDataLimite.classList.toggle(CSS.HIDDEN, ind);
      wrapperDataLimite.setAttribute('aria-hidden', String(ind));
      if (ind) {
        const inp = wrapperDataLimite.querySelector('input');
        if (inp) inp.value = '';
      }
    });

    grid.appendChild(_criarSubtitulo('fa-university', 'Dados Bancários'));
    grid.appendChild(
      _criarLinha(CSS.GRID_3, [
        _criarSelectTiposBancos(u('bancosReq'), 'Banco'),
        _criarCampoTexto(u('agenciaReq'), 'Agência', { maxlength: 10 }),
        _criarCampoTexto(u('contaReq'), 'Conta', { 'data-conta': '' }),
      ])
    );

    grid.appendChild(_criarSubtitulo('fa-chart-line', 'Contribuições'));
    grid.appendChild(
      _criarLinha(CSS.GRID_4, [
        criarSelect(
          u('contrib105'),
          'Contribuição 10,5%',
          [
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ],
          { required: true }
        ),
        criarSelect(
          u('contrib15'),
          'Contribuição 1,5%',
          [
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ],
          { required: true }
        ),
        criarSelect(
          u('contrib3'),
          'Contribuição 3%',
          [
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ],
          { required: true }
        ),
        criarSelect(
          u('fusex'),
          'FUSEX',
          [
            { value: 'sim', label: 'Sim' },
            { value: 'nao', label: 'Não' },
          ],
          { required: true }
        ),
      ])
    );

    grid.appendChild(_criarSubtitulo('fa-comment-alt', 'Observações'));

    const wrapperAmparo = _criarCampoTexto(idAmparo, 'Amparo Legal', { maxlength: 300, readonly: true }, [CSS.SPAN_2]);
    grid.appendChild(_criarLinha(CSS.GRID_2, [wrapperAmparo]));
    grid.appendChild(
      _criarLinha(CSS.GRID_2, [_criarCampoTextarea(u('obs'), 'Observação', { maxlength: 1000, rows: 4 }, [CSS.SPAN_2])])
    );

    setTimeout(() => {
      const selectGrauParentesco = document.getElementById(idGrauParentesco);
      const inputAmparo = wrapperAmparo.querySelector('input');
      _conectarAmparoAoGrauParentesco(selectGrauParentesco, inputAmparo);
    }, 0);
  }

  function _construirFormPerdaDireito(grid, uid) {
    const u = (c) => _uid('pd', uid, c);
    grid.appendChild(_criarSubtitulo('fa-user-clock', 'Dados da Pensionista (Perda do Direito)'));

    // 1ª linha (6 colunas): Nome=2, CPF=1, Identidade=1, Prec/CP=1, A Contar De=1
    grid.appendChild(
      _criarLinha(CSS.GRID_6, [
        _criarCampoTexto(
          u('nomePd'),
          'Nome Completo',
          { required: true, maxlength: 100, 'data-uppercase': '', spellcheck: false },
          [CSS.SPAN_2]
        ),
        _criarCampoTexto(u('cpfPd'), 'CPF', { required: true, maxlength: 14, 'data-cpf': '' }),
        _criarCampoTexto(u('identidadePd'), 'Identidade', {
          required: true,
          maxlength: 13,
        }),
        _criarCampoTexto(u('precPd'), 'Prec/CP', { required: true, maxlength: 9, 'data-prec': '' }),
        _criarCampoTexto(u('aContarDePd'), 'A Contar de (Data)', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
      ])
    );

    // 2ª linha (3 colunas): Grau de Parentesco=1, Motivo=2
    grid.appendChild(
      _criarLinha(CSS.GRID_4, [
        _criarSelectGrauParentesco(u('grauParentescoPd'), 'Grau de Parentesco', [CSS.SPAN_2]),
        criarSelect(
          u('motivoPd'),
          'Motivo',
          [
            { value: 'Óbito', label: 'Óbito' },
            { value: 'Renúncia', label: 'Renúncia' },
            { value: 'Por ter atingido a idade-limite', label: 'Por ter atingido a idade-limite' },
            { value: 'Por ter cessado a invalidez', label: 'Por ter cessado a invalidez' },
            { value: 'Por destituição do poder familiar', label: 'Por destituição do poder familiar' },
            {
              value: 'Em razão de condenação por morte do instituidor',
              label: 'Em razão de condenação por morte do instituidor',
            },
            {
              value: 'Em razão da anulação do vínculo matrimonial',
              label: 'Em razão da anulação do vínculo matrimonial',
            },
            { value: 'Por decisão judicial', label: 'Por decisão judicial' },
          ],
          { required: true },
          [CSS.SPAN_2]
        ),
      ])
    );

    // 3ª linha: Tipo de Documento (texto, 200 caracteres), largura total
    grid.appendChild(
      _criarLinha(CSS.GRID_2, [
        _criarCampoTexto(u('tipoDocPd'), 'Tipo de Documento', { maxlength: 200}, [CSS.SPAN_2]),
      ])
    );
  }

  function _construirFormCotaReserva(grid, uid) {
    const u = (c) => _uid('cr', uid, c);
    grid.appendChild(_criarSubtitulo('fa-piggy-bank', 'Dados da Cota Reserva'));
    grid.appendChild(
      _criarLinha('form-grid-8', [
        _criarCampoTexto(
          u('nomeCr'),
          'Nome Completo',
          {
            required: true,
            maxlength: 100,
            'data-uppercase': '',
            spellcheck: false,
          },
          ['span-3']
        ),
        _criarSelectGrauParentesco(u('grauParentescoCr'), 'Grau de Parentesco', [CSS.SPAN_3]),
        _criarCampoTexto(u('cotaReservada'), 'Cota Reservada (%)', { required: true, 'data-percentual': '' }, [
          'span-1',
        ]),
        _criarCampoTexto(
          u('prazo'),
          'Prazo',
          { required: true, maxlength: 15, placeholder: 'DD/MM/AAAA', 'data-padrao': '' },
          ['span-1']
        ),
      ])
    );
  }

  // ── Captura e restauração de snapshot ─────────────────────────────────────

  /**
   * Lê TODOS os campos do formulário do tipo indicado e retorna um snapshot.
   * Usa scan genérico do DOM dentro de #req-form-grid-<tipo> para capturar
   * qualquer campo (incluindo cofres dinâmicos e cota incorporada).
   * Retorna { campos: {id: value}, nome, cpf, grau }
   */
  function _capturarSnapshotCompleto(tipo) {
    const formGrid = document.getElementById('req-form-grid-' + tipo);
    const campos = {};
    if (formGrid) {
      formGrid.querySelectorAll('input, select, textarea').forEach((el) => {
        if (el.id) campos[el.id] = el.value;
      });
    }

    const cfg = SNAPSHOT_CFG[tipo];
    const uid = FORM_UIDS[tipo];
    const g = (c) => _uid(cfg.pref, uid, c);

    const nomeEl = document.getElementById(g(cfg.nomeCampo));
    const cpfEl = cfg.cpfCampo ? document.getElementById(g(cfg.cpfCampo)) : null;
    let grauTexto = '';
    if (cfg.grauCampo) {
      const grauEl = document.getElementById(g(cfg.grauCampo));
      // S6582: optional chaining elimina guarda dupla grauEl && grauEl.tagName
      if (grauEl?.tagName === 'SELECT' && grauEl.selectedIndex > 0) {
        grauTexto = grauEl.options[grauEl.selectedIndex].textContent || '';
      } else {
        grauTexto = grauEl?.value || '';
      }
    }

    return {
      campos,
      nome: nomeEl ? nomeEl.value || '' : '',
      cpf: cpfEl ? cpfEl.value || '' : '',
      grau: grauTexto,
    };
  }

  /**
   * Preenche o formulário do tipo indicado com os valores do snapshot salvo.
   * Dispara events de input e change para atualizar máscaras e dependências.
   */
  function _preencherFormulario(tipo, snapshot) {
    if (!snapshot?.campos) return; // S6582: optional chaining substitui guarda dupla
    const campos = snapshot.campos;
    // Primeiro passa: define valores
    Object.keys(campos).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = campos[id];
    });
    // Segundo passa: dispara eventos (mascara, dependências condicionais)
    Object.keys(campos).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /**
   * Limpa todos os campos do formulário do tipo indicado.
   * Garante que selects retornem ao índice 0 e inputs/textareas fiquem vazios.
   */
  function _limparFormulario(tipo) {
    const formGrid = document.getElementById('req-form-grid-' + tipo);
    if (!formGrid) return;
    formGrid.querySelectorAll('input, textarea').forEach((el) => {
      el.value = '';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    formGrid.querySelectorAll('select').forEach((el) => {
      el.selectedIndex = 0;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    // Oculta campos condicionais que possam ter ficado visíveis
    const uid = FORM_UIDS[tipo];
    const containerCofres = document.getElementById('req-cofre-wrapper-' + uid);
    if (containerCofres) {
      containerCofres.classList.add(CSS.HIDDEN);
      containerCofres.setAttribute('aria-hidden', 'true');
    }
    const containerCota = document.getElementById('req-cota-wrapper-' + uid);
    if (containerCota) {
      containerCota.classList.add(CSS.HIDDEN);
      containerCota.setAttribute('aria-hidden', 'true');
    }
    const dataLimiteId = _uid('req', uid, 'dataLimite');
    const dataLimiteEl = document.getElementById(dataLimiteId);
    if (dataLimiteEl) {
      dataLimiteEl.closest('.campo-flutuante')?.classList.add(CSS.HIDDEN); // S6582: optional chain
    }
  }

  /**
   * Atualiza o cabeçalho do botão Salvar para indicar modo de edição.
   * @param {string} tipo
   * @param {boolean} emEdicao
   */
  /** S6819: zero innerHTML — monta o conteúdo do botão via nós DOM seguros. */
  function _setBtnConteudo(btn, iconeCls, rotulo) {
    while (btn.firstChild) btn.firstChild.remove(); // S7762
    const ic = document.createElement('span');
    ic.className = iconeCls;
    ic.setAttribute('aria-hidden', 'true');
    btn.appendChild(ic);
    btn.appendChild(document.createTextNode(' ' + rotulo));
  }

  function _marcarModoEdicao(tipo, emEdicao) {
    const btn = document.getElementById('btnSalvarRequerentes_' + tipo);
    if (!btn) return;
    if (emEdicao) {
      _setBtnConteudo(btn, 'fas fa-pencil-alt', 'Atualizar');
      btn.classList.add('btn-salvar-requerentes--editando');
    } else {
      _setBtnConteudo(btn, 'fas fa-save', 'Salvar');
      btn.classList.remove('btn-salvar-requerentes--editando');
    }
  }

  // ── Ativar card ───────────────────────────────────────────────────────────

  function ativarCard(tipo) {
    if (!Object.hasOwn(FILTRO_CARD_MAP, tipo)) {
      console.warn('[UIRequerentes] Tipo desconhecido: "' + tipo + '"');
      return;
    }
    _tipoAtivo = tipo;

    Object.keys(FILTRO_CARD_MAP).forEach((t) => {
      const c = document.getElementById(FILTRO_CARD_MAP[t].cardId);
      if (c) {
        c.classList.add('req-card--oculto');
        c.classList.remove('req-card--ativo');
      }
    });

    const alvo = document.getElementById(FILTRO_CARD_MAP[tipo].cardId);
    if (alvo) {
      alvo.classList.remove('req-card--oculto');
      alvo.classList.add('req-card--ativo');
      setTimeout(() => alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  }

  // ── Tabela resumo das entradas salvas ─────────────────────────────────────

  /**
   * Navega até o formulário, repopula com os dados salvos para edição e
   * ativa o modo de edição no botão Salvar.
   */
  function _editarEntrada(tipo, uid) {
    const entrada = _entradas[tipo].find((e) => e.uid === uid);
    if (!entrada) return;

    _preencherFormulario(tipo, entrada);
    _editandoUid[tipo] = uid;
    _marcarModoEdicao(tipo, true);

    const cardEl = document.getElementById(CARD_IDS[tipo]);
    if (cardEl) {
      setTimeout(() => cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }

    // SOLUÇÃO: Substituído window por globalThis + Uso de Optional Chaining (?.)
    globalThis.Notificacao?.mostrar?.(
      'Dados carregados para edição. Faça as alterações e clique em Atualizar.',
      'info'
    );
  }

  /**
   * Remove uma entrada do resumo salvo e atualiza a tabela e o localStorage.
   */
  function _excluirEntrada(tipo, uid) {
    _entradas[tipo] = _entradas[tipo].filter((e) => e.uid !== uid);
    _renderizarTabelaResumo(tipo);
    salvarLocal();

    // SOLUÇÃO: Substituído window por globalThis + Uso de Optional Chaining (?.)
    globalThis.Notificacao?.mostrar?.('Entrada removida do resumo.', 'aviso');
  }

  /**
   * Reconstrói a tabela resumo de entradas salvas para o tipo informado.
   * Colunas: Nº | Nome | CPF | Grau de Parentesco | Ações.
   * SonarQube S6819: zero innerHTML com dados do usuário.
   * WCAG 2.1 AA: th scope, aria-label nos botões, aria-live no wrapper.
   */
  function _renderizarTabelaResumo(tipo) {
    const wrapper = document.getElementById('req-tabela-resumo-' + tipo);
    if (!wrapper) return;

    while (wrapper.firstChild) wrapper.firstChild.remove(); // S7762

    const entradas = _entradas[tipo];
    if (!entradas.length) return;

    const tituloEl = document.createElement('p');
    tituloEl.className = 'req-tabela-resumo-titulo';
    const iconeTitulo = document.createElement('span');
    iconeTitulo.className = 'fas fa-table';
    iconeTitulo.setAttribute('aria-hidden', 'true');
    tituloEl.appendChild(iconeTitulo);
    tituloEl.appendChild(document.createTextNode(' Resumo — ' + TIPO_LABELS[tipo]));
    wrapper.appendChild(tituloEl);

    const scrollDiv = document.createElement('div');
    scrollDiv.className = 'req-tabela-resumo-scroll';

    const table = document.createElement('table');
    table.className = 'req-tabela-resumo';
    table.setAttribute('aria-label', 'Beneficiários salvos — ' + TIPO_LABELS[tipo]);
    table.setAttribute('role', 'table');

    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');
    ['Nº', 'Nome', 'CPF', 'Grau de Parentesco', 'Ações'].forEach((col) => {
      const th = document.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = col;
      trHead.appendChild(th);
    });
    thead.appendChild(trHead);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    entradas.forEach((entrada, idx) => {
      const tr = document.createElement('tr');

      const tdSeq = document.createElement('td');
      tdSeq.className = 'req-tabela-seq';
      tdSeq.textContent = String(idx + 1);

      const tdNome = document.createElement('td');
      tdNome.className = 'req-tabela-nome';
      tdNome.textContent = entrada.nome || '—';

      const tdCpf = document.createElement('td');
      tdCpf.className = 'req-tabela-cpf';
      tdCpf.textContent = entrada.cpf || '—';

      const tdGrau = document.createElement('td');
      tdGrau.textContent = entrada.grau || '—';

      const tdAcoes = document.createElement('td');
      tdAcoes.className = 'req-tabela-acoes';

      const btnEditar = document.createElement('button');
      btnEditar.type = 'button';
      btnEditar.className = 'req-btn-editar-entrada';
      btnEditar.setAttribute('aria-label', 'Editar dados de ' + (entrada.nome || 'beneficiário'));
      btnEditar.setAttribute('title', 'Editar');
      const iconeEditar = document.createElement('span');
      iconeEditar.className = 'fas fa-pencil-alt';
      iconeEditar.setAttribute('aria-hidden', 'true');
      btnEditar.appendChild(iconeEditar);
      btnEditar.appendChild(document.createTextNode(' Editar'));
      btnEditar.addEventListener('click', () => _editarEntrada(tipo, entrada.uid));

      const btnExcluir = document.createElement('button');
      btnExcluir.type = 'button';
      btnExcluir.className = 'req-btn-excluir-entrada';
      btnExcluir.setAttribute('aria-label', 'Excluir dados de ' + (entrada.nome || 'beneficiário'));
      btnExcluir.setAttribute('title', 'Excluir');
      const iconeExcluir = document.createElement('span');
      iconeExcluir.className = 'fas fa-trash-alt';
      iconeExcluir.setAttribute('aria-hidden', 'true');
      btnExcluir.appendChild(iconeExcluir);
      btnExcluir.appendChild(document.createTextNode(' Excluir'));
      btnExcluir.addEventListener('click', () => _excluirEntrada(tipo, entrada.uid));

      tdAcoes.appendChild(btnEditar);
      tdAcoes.appendChild(btnExcluir);

      tr.appendChild(tdSeq);
      tr.appendChild(tdNome);
      tr.appendChild(tdCpf);
      tr.appendChild(tdGrau);
      tr.appendChild(tdAcoes);
      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    scrollDiv.appendChild(table);
    wrapper.appendChild(scrollDiv);
  }

  // ── Shell (estrutura da aba) ──────────────────────────────────────────────

  function _renderizarShell() {
    const container = document.getElementById('cadastroRequerentesAba');
    if (!container || container.querySelector('#requerentesGridShell')) return;

    // ── Linha superior: busca + filtros + botões de documento ──────────────
    const filtrosContainer = document.createElement('div');
    filtrosContainer.id = 'filtrosContainerRequerentes';
    filtrosContainer.className = 'filtros-container-requerentes';

    // S6819: zero innerHTML — nós DOM criados individualmente
    const sw = document.createElement('div');
    sw.className = 'search-wrapper-requerentes';
    const searchIcon = document.createElement('span');
    searchIcon.className = 'fas fa-search search-icon-requerentes';
    searchIcon.setAttribute('aria-hidden', 'true');
    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'searchInputRequerentes';
    searchInput.className = 'search-box-requerentes';
    searchInput.placeholder = 'Pesquisar na tabela...';
    searchInput.setAttribute('aria-label', 'Pesquisar nos dados salvos');
    searchInput.autocomplete = 'off';
    sw.appendChild(searchIcon);
    sw.appendChild(searchInput);

    // Linha de filtros + botões de documento juntos
    const filtroEDocRow = document.createElement('div');
    filtroEDocRow.className = 'filtros-e-docs-row';

    const fb = document.createElement('div');
    fb.id = 'filtrosBtnsRequerentes';
    fb.className = 'filtros-btns-requerentes';
    fb.setAttribute('role', 'group');
    fb.setAttribute('aria-label', 'Filtros de tipo de beneficiário');

    // S2004: handler extraído para evitar aninhamento > 4 níveis
    // (IIFE → _renderizarShell → forEach → addEventListener → forEach interno)
    function _handleFiltroBtnClick(btnClicado, tipo) {
      document.querySelectorAll('.filter-btn-requerentes').forEach((b) => {
        b.classList.toggle('active', b === btnClicado);
        b.setAttribute('aria-pressed', String(b === btnClicado));
      });
      ativarCard(tipo);
    }

    [
      { tipo: 'requerente', icone: 'fa-user-plus', label: 'Requerentes', active: true },
      { tipo: 'perdaDireito', icone: 'fa-user-clock', label: 'Perda do Direito', active: false },
      { tipo: 'cotaReserva', icone: 'fa-piggy-bank', label: 'Cota Reserva', active: false },
    ].forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn-requerentes' + (item.active ? ' active' : '');
      btn.dataset.filter = item.tipo; // S7761
      btn.setAttribute('aria-pressed', String(item.active));
      // S6819: zero innerHTML — ícone e rótulo como nós separados
      const icBtn = document.createElement('span');
      icBtn.className = 'fas ' + item.icone;
      icBtn.setAttribute('aria-hidden', 'true');
      btn.appendChild(icBtn);
      btn.appendChild(document.createTextNode(' ' + item.label));
      btn.addEventListener('click', () => _handleFiltroBtnClick(btn, item.tipo));
      fb.appendChild(btn);
    });

    // Separador visual entre filtros e botões de documento
    const sep = document.createElement('span');
    sep.className = 'filtros-docs-separador';
    sep.setAttribute('aria-hidden', 'true');

    // Grupo de botões de documento
    const docGrupo = document.createElement('div');
    docGrupo.className = 'req-docs-grupo';
    docGrupo.setAttribute('role', 'group');
    docGrupo.setAttribute('aria-label', 'Gerar documentos');

    // S4165/Fortify: globalThis em vez de window (compatível com Workers e SSR)
    // Optional chaining (?.) elimina verificações redundantes de null
    const docsBtns = [
      {
        id: 'btnBaixarParecer',
        cls: 'req-doc-btn req-doc-btn--parecer',
        icone: 'fa-file-word',
        label: 'Parecer',
        ariaLabel: 'Gerar Parecer em Word',
        // Parecer/Nota BI exportam as informações cadastradas (Instituidor + Requerentes).
        fn: () => globalThis.DocumentGenerator?.exportarParaWord?.('modelo_parecer_sigpem', coletarPayloadDocumento()),
      },
      {
        id: 'btnBaixarNotaBI',
        cls: 'req-doc-btn req-doc-btn--notabi',
        icone: 'fa-file-word',
        label: 'Nota BI',
        ariaLabel: 'Gerar Nota BI em Word',
        fn: () => globalThis.DocumentGenerator?.exportarParaWord?.('modelo_nota_sigpem', coletarPayloadDocumento()),
      },
      {
        id: 'btnBaixarTPM',
        cls: 'req-doc-btn req-doc-btn--tpm',
        icone: 'fa-file-invoice',
        label: 'TPM',
        ariaLabel: 'Baixar Tabela de Pagamento Mensal',
        // TPM/AATPM são por requerente: o usuário escolhe qual entrada salva exportar.
        fn: () => _abrirSeletorRequerente('modelo_tpm_sigpem', 'TPM'),
      },
      {
        id: 'btnBaixarAATPM',
        cls: 'req-doc-btn req-doc-btn--aatpm',
        icone: 'fa-file-export',
        label: 'AATPM',
        ariaLabel: 'Baixar Ato de Autorização de Transferência de PM',
        fn: () => _abrirSeletorRequerente('modelo_aatpm_sigpem', 'AATPM'),
      },
    ];

    docsBtns.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = d.id;
      btn.className = d.cls;
      btn.setAttribute('aria-label', d.ariaLabel);
      btn.setAttribute('title', d.ariaLabel);
      const ic = document.createElement('span');
      ic.className = 'fas ' + d.icone;
      ic.setAttribute('aria-hidden', 'true');
      const lbl = document.createElement('span');
      lbl.className = 'req-doc-btn-label';
      lbl.textContent = d.label;
      btn.appendChild(ic);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        if (typeof d.fn === 'function') d.fn();
        else globalThis.Notificacao?.mostrar?.('Função não disponível.', 'aviso');
      });
      docGrupo.appendChild(btn);
    });

    filtroEDocRow.appendChild(fb);
    filtroEDocRow.appendChild(sep);
    filtroEDocRow.appendChild(docGrupo);

    filtrosContainer.appendChild(sw);
    filtrosContainer.appendChild(filtroEDocRow);

    // ── Grid de cards ──────────────────────────────────────────────────────
    const grid = document.createElement('div');
    grid.id = 'requerentesGridShell';
    grid.className = 'funcionalidades-grid-requerentes';

    [
      {
        tipo: 'requerente',
        id: CARD_IDS.requerente,
        icone: 'fa-user-plus',
        titulo: 'Requerentes',
        desc: 'Preencha os dados e clique em Salvar para registrar o beneficiário.',
        ativo: true,
      },
      {
        tipo: 'perdaDireito',
        id: CARD_IDS.perdaDireito,
        icone: 'fa-user-clock',
        titulo: 'Perda Direito',
        desc: 'Registre os dados de pensionista que estava no gozo do benefício (Perda do Direito)',
        ativo: false,
      },
      {
        tipo: 'cotaReserva',
        id: CARD_IDS.cotaReserva,
        icone: 'fa-piggy-bank',
        titulo: 'Cota Reserva',
        desc: 'Registre as cotas reservadas a beneficiários.',
        ativo: false,
      },
    ].forEach((item) => {
      const card = document.createElement('div');
      card.id = item.id;
      card.className =
        'card-funcionalidade-requerentes req-card' + (item.ativo ? ' req-card--ativo' : ' req-card--oculto');
      card.dataset.tipo = item.tipo; // S7761: .dataset em vez de setAttribute('data-*')
      card.setAttribute('role', 'region');
      card.setAttribute('aria-label', item.titulo);

      // ── Cabeçalho azul ────────────────────────────────────────────────
      const cardHeader = document.createElement('div');
      cardHeader.className = 'card-header-requerentes';

      const headerEsquerda = document.createElement('div');
      headerEsquerda.className = 'card-header-esquerda-requerentes';

      // S6819: zero innerHTML — ícone do card via nó DOM
      const iconeDiv = document.createElement('div');
      iconeDiv.className = 'card-icone-requerentes';
      const iconeCard = document.createElement('span');
      iconeCard.className = 'fas ' + item.icone;
      iconeCard.setAttribute('aria-hidden', 'true');
      iconeDiv.appendChild(iconeCard);

      const tituloHeader = document.createElement('span');
      tituloHeader.className = 'card-header-titulo-requerentes';
      tituloHeader.textContent = item.titulo;

      headerEsquerda.appendChild(iconeDiv);
      headerEsquerda.appendChild(tituloHeader);

      const btnSalvar = document.createElement('button');
      btnSalvar.type = 'button';
      btnSalvar.id = 'btnSalvarRequerentes_' + item.tipo;
      btnSalvar.className = 'btn-salvar-requerentes';
      btnSalvar.setAttribute('aria-label', 'Salvar dados de ' + item.titulo + ' por 24 horas');
      btnSalvar.setAttribute('title', 'Salvar dados localmente por 24h');
      // S6819: zero innerHTML — usa helper DOM seguro
      _setBtnConteudo(btnSalvar, 'fas fa-save', 'Salvar');
      btnSalvar.addEventListener('click', () => salvarLocalComFeedback(item.tipo));

      cardHeader.appendChild(headerEsquerda);
      cardHeader.appendChild(btnSalvar);

      // ── Descrição ─────────────────────────────────────────────────────
      const descEl = document.createElement('p');
      descEl.className = 'card-desc-requerentes';
      descEl.textContent = item.desc;

      // ── Corpo: formulário único ───────────────────────────────────────
      const cardBody = document.createElement('div');
      cardBody.className = 'card-body-requerentes';

      const formGrid = document.createElement('div');
      formGrid.id = 'req-form-grid-' + item.tipo;
      formGrid.className = CSS.CAMPOS_GRID;

      try {
        const uid = FORM_UIDS[item.tipo];
        if (item.tipo === 'requerente') _construirFormRequerente(formGrid, uid);
        else if (item.tipo === 'perdaDireito') _construirFormPerdaDireito(formGrid, uid);
        else if (item.tipo === 'cotaReserva') _construirFormCotaReserva(formGrid, uid);
      } catch (err) {
        console.error("[UIRequerentes] Erro ao construir form '" + item.tipo + "':", err);
      }

      cardBody.appendChild(formGrid);

      // ── Container da tabela resumo ────────────────────────────────────
      const tabelaWrapper = document.createElement('div');
      tabelaWrapper.id = 'req-tabela-resumo-' + item.tipo;
      tabelaWrapper.className = 'req-tabela-resumo-wrapper';
      tabelaWrapper.setAttribute('aria-live', 'polite');
      tabelaWrapper.setAttribute('aria-label', 'Resumo dos dados salvos — ' + item.titulo);

      card.appendChild(cardHeader);
      card.appendChild(descEl);
      card.appendChild(cardBody);
      card.appendChild(tabelaWrapper);
      grid.appendChild(card);
    });

    const ref = container.querySelector('hr.divisor-aba') || container.querySelector('.botoes-navegacao') || null;
    if (ref) {
      ref.before(grid); // S7768: ref.before() em vez de container.insertBefore()
      grid.before(filtrosContainer); // S7768
    } else {
      container.appendChild(filtrosContainer);
      container.appendChild(grid);
    }

    const si = document.getElementById('searchInputRequerentes');
    if (si) si.addEventListener('input', (e) => _aplicarBuscaTabela(e.target.value));

    // Inicializa máscaras e selects dinâmicos após renderização
    setTimeout(() => {
      globalThis.Mascaras?.inicializarTodasMascaras?.(); // S4165: globalThis em vez de window
      atualizarGrauParentesco();
      atualizarEstadoCivil();
      atualizarOM();
      atualizarTiposProcessos();
      atualizarTiposBancos();
      atualizarSVPR();
    }, 100);
  }

  // ── Busca na tabela resumo ────────────────────────────────────────────────

  /**
   * Filtra linhas visíveis da tabela resumo do tipo ativo pelo termo buscado.
   */
  function _aplicarBuscaTabela(termo) {
    const termoLower = termo.trim().toLowerCase();
    const wrapper = document.getElementById('req-tabela-resumo-' + _tipoAtivo);
    if (!wrapper) return;
    wrapper.querySelectorAll('tbody tr').forEach((tr) => {
      if (!termoLower) {
        tr.classList.remove('req-tabela-row--oculta');
        return;
      }
      const texto = (tr.textContent || '').toLowerCase();
      tr.classList.toggle('req-tabela-row--oculta', !texto.includes(termoLower));
    });
  }

  // ── Persistência ──────────────────────────────────────────────────────────

  const _TTL_MS = 24 * 60 * 60 * 1000;

  function salvarLocal() {
    try {
      const payload = {
        data: {
          tipoAtivo: _tipoAtivo,
          entradas: _entradas,
          seqEntradas: _seqEntradas,
        },
        expiry: Date.now() + _TTL_MS,
      };
      localStorage.setItem('sigpem_requerentes_v3', JSON.stringify(payload));
    } catch (e) {
      console.warn('[UIRequerentes] Falha ao salvar:', e);
    }
  }

  /**
   * Salva snapshot completo do formulário, atualiza a tabela e fornece
   * feedback visual no botão. Se houver uid em edição, atualiza a entrada
   * existente; caso contrário, cria nova entrada.
   * @param {string} tipo
   */
  function salvarLocalComFeedback(tipo) {
    if (!Object.hasOwn(_entradas, tipo)) return;

    const snap = _capturarSnapshotCompleto(tipo);
    const uidEdicao = _editandoUid[tipo];

    // S7735: condição positiva primeiro — null = nova entrada, não-null = edição
    if (uidEdicao === null) {
      // Nova entrada: uid baseado em timestamp para unicidade
      const novoUid = Date.now();
      _seqEntradas[tipo] += 1;
      _entradas[tipo].push({ uid: novoUid, seq: _seqEntradas[tipo], ...snap }); // S6661: spread
    } else {
      // Modo edição: atualiza entrada existente mesclando o snapshot
      const idx = _entradas[tipo].findIndex((e) => e.uid === uidEdicao);
      if (idx >= 0) {
        _entradas[tipo][idx] = { ..._entradas[tipo][idx], ...snap }; // S6661: spread
      }
      _editandoUid[tipo] = null;
      _marcarModoEdicao(tipo, false);
    }

    _renderizarTabelaResumo(tipo);
    _limparFormulario(tipo);
    salvarLocal();

    // Feedback visual no botão — S6819: zero innerHTML, zero captura de innerHTML
    const btn = document.getElementById('btnSalvarRequerentes_' + tipo);
    if (btn) {
      _setBtnConteudo(btn, 'fas fa-check', 'Salvo!');
      btn.classList.add('btn-salvar-requerentes--salvo');
      btn.disabled = true;
      setTimeout(() => {
        // Restaura via DOM seguro, nunca via innerHTML capturado
        _setBtnConteudo(btn, 'fas fa-save', 'Salvar');
        btn.classList.remove('btn-salvar-requerentes--salvo');
        btn.disabled = false;
      }, 2000);
    }

    globalThis.Notificacao?.mostrar?.('Dados salvos. Formulário limpo para próxima entrada.', 'sucesso');
  }

  function restaurarLocal() {
    try {
      const salvo = localStorage.getItem('sigpem_requerentes_v3');
      if (!salvo) return;
      const parsed = JSON.parse(salvo);
      if (!parsed || typeof parsed !== 'object') return;

      // S7735: condição positiva primeiro — sem TTL = formato legado
      let dados;
      if (parsed.expiry === undefined) {
        dados = parsed;
      } else {
        if (Date.now() > parsed.expiry) {
          localStorage.removeItem('sigpem_requerentes_v3');
          console.info('[UIRequerentes] Dados expirados (>24h). Sessão limpa.');
          return;
        }
        dados = parsed.data;
      }

      if (!dados || typeof dados !== 'object') return;

      Object.keys(_entradas).forEach((tipo) => {
        if (dados.entradas && Object.hasOwn(dados.entradas, tipo) && Array.isArray(dados.entradas[tipo])) {
          _entradas[tipo] = dados.entradas[tipo];
        }
        if (
          dados.seqEntradas &&
          Object.hasOwn(dados.seqEntradas, tipo) &&
          typeof dados.seqEntradas[tipo] === 'number'
        ) {
          _seqEntradas[tipo] = dados.seqEntradas[tipo];
        }
        setTimeout(() => _renderizarTabelaResumo(tipo), 0);
      });

      if (dados.tipoAtivo) ativarCard(dados.tipoAtivo);
    } catch (e) {
      console.warn('[UIRequerentes] Falha ao restaurar:', e);
    }
  }

  // ── Payload para exportação de documentos ────────────────────────────────

  /**
   * Compila os dados de todos os módulos (Instituidor + Requerentes + Cálculo)
   * em um payload plano pronto para ser consumido pelo DocumentGenerator.
   *
   * O payload segue a convenção de tags do docxtemplater:
   *   - Campos escalares: {nomeCampo}
   *   - Arrays de requerentes: {#requerentes}…{/requerentes}
   *
   * @returns {Object} Payload mesclado de todos os módulos.
   */
  /**
   * Normaliza um valor para o documento Word.
   *   - Preserva EXATAMENTE o que o usuário escreveu (acentos, ç, maiúsculas).
   *   - Campos vazios (ou só espaços) viram "Não se aplica".
   */
  function _na(valor) {
    const s = valor === null || valor === undefined ? '' : String(valor);
    return s.trim() === '' ? 'Não se aplica' : s;
  }

  // ── Mapeamento Estado interno → tags dos modelos .docx ─────────────────────
  //
  // Os modelos Word usam nomes de tag próprios (ex.: {nomeMil}, {cpfMil}) que
  // diferem das chaves de estado do Instituidor (nomeInst, cpfInst). Este mapa
  // tag-do-modelo → chave-do-estado garante que os documentos sejam preenchidos.
  const _MAPA_TAGS_INST = {
    // Identificação
    nomeMil: 'nomeInst',
    pgRealMil: 'pgRealInst',
    condicaoMil: 'condicaoInst',
    cpfMil: 'cpfInst',
    idtInst: 'identidadeInst',
    precMil: 'precInst',
    dtPraca: 'dataPracaInst',
    svpInst: 'svpInst',
    cursoMil: 'cursoInst',
    armaMil: 'armaInst',
    'Natureza da cessação do direito': 'cessacaoInst',
    // Óbito
    dtObitoMil: 'obitoInst',
    dtLavMil: 'lavraturaInst',
    livroObitoInst: 'livroInst',
    folhaObitoInst: 'folhaInst',
    termoObitoInst: 'termoInst',
    numCertObitoMil: 'certidaoInst',
    orgRegObtMil: 'registroObitoInst',
    // Tempos de serviço
    tempEfetivoSv: 'efetivoServicoInst',
    tempSvPublico: 'servicoPublicoInst',
    tempAcademico: 'academicoInst',
    tempLENaoGozada: 'leInst',
    tempFENaoGozada: 'feriasInst',
    tempAlunoOFR: 'alunoInst',
    tempGuarnicaoEsp: 'guarnicaoInst',
    tempSvPrivado: 'privadoInst',
    tempNaoComputado: 'naoComputadoInst',
    tempPGH: 'pghInst',
    tempSvInatividade: 'inatividadeInst',
    tempoFinsAdcTS: 'tempoServicoInst',
    // Reserva remunerada
    atoReserva: 'portariaReservaInst',
    dtReserva: 'dataPortariaReservaInst',
    tipoReserva: 'motivoReservaInst',
    douReserva: 'douReservaInst',
    dtDOUReserva: 'dataDouReservaInst',
    pgProvReserva: 'pgProventosReservaInst',
    // Reforma
    atoReforma: 'portariaReformaInst',
    dtReforma: 'dataReformaInst',
    douReforma: 'douReformaInst',
    dtDOUReforma: 'dataDouReformaInst',
    postoReforma: 'pgReformaInst',
    motivoReforma: 'motivoReformaInst',
    // RBGHI
    atoRBGHI: 'portariaRbghiInst',
    dtRBGHI: 'dataPortariaRbghiInst',
    douRBGHI: 'douRbghiInst',
    dtDouRBGHI: 'dataDouRbghiInst',
    postoRBGHI: 'postoRbghiInst',
  };

  // Rótulos dos SVP Regionais (tag {nomeSVPR}) — espelha as opções do formulário.
  const _SVPR_LABELS = {
    svp1: '1ª RM', svp2: '2ª RM', svp3: '3ª RM', svp4: '4ª RM',
    svp5: '5ª RM', svp6: '6ª RM', svp7: '7ª RM', svp8: '8ª RM',
    svp9: '9ª RM', svp10: '10ª RM', svp11: '11ª RM', svp12: '12ª RM',
    ad1: 'CMDO AD/1', aman: 'AMAN',
  };

  // ── Helpers de extração de campos do Requerente ────────────────────────────

  /** Lê um campo do snapshot de um requerente pelo id de DOM (req-req-1001-<campo>). */
  function _campoReqRaw(entrada, campo) {
    const id = _uid('req', FORM_UIDS.requerente, campo);
    return entrada?.campos?.[id] ?? entrada?.campos?.[campo] ?? '';
  }

  /** Resolve o texto do Grau de Parentesco a partir do cod salvo (via cache da API). */
  function _resolverGrau(entrada) {
    if (entrada?.grau) return entrada.grau;
    const cod = _campoReqRaw(entrada, 'grauParentescoReq');
    if (!cod) return '';
    const lista = _cacheAPI('grauParentesco');
    const achado = lista.find((c) => String(c.cod ?? c.codigo) === String(cod));
    return achado?.descricao || cod;
  }

  /** Resolve um campo escalar do beneficiário para o texto legível exibido. */
  function _resolverCampoReq(base, valor) {
    if (base.startsWith('grauParentesco')) return _descPorCod('grauParentesco', valor);
    if (base.startsWith('estadoCivil')) return _descPorCod('estadoCivil', valor);
    if (base.startsWith('bancos')) return _descPorCod('tiposBancos', valor);
    if (base === 'tiposProcessos') return _descPorCod('tiposProcessos', valor);
    if (base === 'svpr') return _SVPR_LABELS[valor] || valor;
    // Selects Sim/Não (cofrePublico, indeterminada, contrib*, fusex…): value → rótulo
    if (valor === 'sim') return 'Sim';
    if (valor === 'nao') return 'Não';
    return valor;
  }

  /**
   * Expõe TODOS os campos escalares do formulário do beneficiário como tags
   * homônimas (ex.: {naturalidade}, {nascimento}, {orgaoExpReq}, {precReq},
   * {cofrePublico}, {indeterminada}, {dataInicio}, {contrib105}…). Exclui os
   * blocos repetíveis (prefixos 'cof'/'ci'), que já vão em arrays aninhados.
   * Selects codificados são resolvidos para texto; vazios → "Não se aplica".
   */
  function _camposEscalares(entrada) {
    const campos = entrada?.campos || {};
    const out = {};
    const re = /^req-(?:req|pd|cr)-\d+-([A-Za-z0-9]+)$/;
    Object.keys(campos).forEach((id) => {
      const m = re.exec(id);
      if (!m) return;
      const base = m[1];
      out[base] = _na(_resolverCampoReq(base, campos[id]));
    });
    return out;
  }

  /** Resolve a descrição de um item de lista da API pelo cod salvo (vazio → ''). */
  function _descPorCod(chave, cod) {
    const c = String(cod ?? '').trim();
    if (!c) return '';
    const achado = _cacheAPI(chave).find((it) => String(it.cod ?? it.codigo) === c);
    return achado?.descricao || c;
  }

  /**
   * Extrai blocos repetíveis (Cofre Público, Cota Incorporada) do mapa plano de
   * campos do snapshot, agrupando pelos IDs dinâmicos que terminam em "-<seq>"
   * (ex.: req-cof-1001-orgaoRem-1, ...-2). Retorna um array ordenado e renumerado,
   * contendo apenas os blocos com ao menos um campo preenchido — pronto para os
   * loops aninhados do docxtemplater ({#cofres}…{/cofres}).
   *
   * @param {Object} campos       mapa {id: value} do snapshot do beneficiário
   * @param {string} pref         prefixo do bloco no padrão _uid (ex.: 'cof', 'ci')
   * @param {Object} mapa         { tagSaida: 'campoBase' } — campoBase sem o '-<seq>'
   * @param {Object} [resolvers]  { tagSaida: (valorBruto) => valorResolvido }
   */
  function _coletarBlocos(campos, pref, mapa, resolvers) {
    const re = new RegExp('^req-' + pref + '-\\d+-([A-Za-z]+)-(\\d+)$');
    const grupos = {};
    Object.keys(campos || {}).forEach((id) => {
      const m = re.exec(id);
      if (!m) return;
      const base = m[1];
      const seq = m[2];
      if (!grupos[seq]) grupos[seq] = {};
      grupos[seq][base] = campos[id];
    });
    return Object.keys(grupos)
      .sort((a, b) => Number(a) - Number(b))
      .map((seq) => grupos[seq])
      .filter((bruto) => Object.values(mapa).some((base) => String(bruto[base] ?? '').trim() !== ''))
      .map((bruto, i) => {
        const out = { seq: i + 1 };
        Object.keys(mapa).forEach((tag) => {
          const valBruto = bruto[mapa[tag]] ?? '';
          const val = resolvers && resolvers[tag] ? resolvers[tag](valBruto) : valBruto;
          out[tag] = _na(val);
        });
        return out;
      });
  }

  /** Dados bancários (bloco único) do beneficiário, com o banco resolvido pelo cod. */
  function _coletarDadosBancarios(campos) {
    const get = (suf) => {
      const id = Object.keys(campos || {}).find((k) => k.endsWith('-' + suf));
      return id ? campos[id] : '';
    };
    const bancoCod = String(get('bancosReq') ?? '').trim();
    return {
      banco: _na(_descPorCod('tiposBancos', bancoCod)),
      bancoCod: _na(bancoCod),
      agencia: _na(get('agenciaReq')),
      conta: _na(get('contaReq')),
    };
  }

  /** Normaliza uma entrada de beneficiário em objeto plano para os arrays do modelo. */
  function _normalizarEntrada(entrada) {
    const campos = entrada?.campos || {};
    const nome = _na(entrada.nome ?? _campoReqRaw(entrada, 'nomeReq'));
    const cpf = _na(entrada.cpf ?? _campoReqRaw(entrada, 'cpfReq'));
    const grau = _na(_resolverGrau(entrada));
    const dic = _na(_campoReqRaw(entrada, 'dic'));
    const nup = _campoReqRaw(entrada, 'nup');
    const svpr = _campoReqRaw(entrada, 'svpr');
    return {
      // ── Genérico: TODO campo escalar do formulário vira tag homônima ─────────
      // (vem primeiro; os campos curados/arrays abaixo têm prioridade em colisões)
      ..._camposEscalares(entrada),

      seq: entrada.seq ?? '',
      nome,
      cpf,
      grau,
      amparoLegal: _na(_campoReqRaw(entrada, 'amparoLegal')),

      // ── Aliases: mesmos nomes de tag do topo, agora válidos DENTRO de {#requerentes} ──
      nomeReq: nome,
      cpfReq: cpf,
      grauParentescoReq: grau,
      nomeRequerente: nome,
      cpfRequerente: cpf,
      grauParentescoRequerente: grau,
      dic,
      numeroDIC: dic,
      numeroNUP: _na(nup),
      // SVP Regional: {svpr}/{nomeSVPR} = sigla (col. G da REGIOES); {svprCod} = valor cru
      svpr: _na(_SVPR_LABELS[svpr] || svpr),
      nomeSVPR: _na(_SVPR_LABELS[svpr] || svpr),
      svprCod: _na(svpr),
      // Nome da Região (coluna H da REGIOES) correspondente à sigla SVPR
      nomeRegiao: _na(_nomeRegiaoPorSigla(svpr)),
      tiposProcessos: _na(_descPorCod('tiposProcessos', _campoReqRaw(entrada, 'tiposProcessos'))),

      // ── Dados repetíveis aninhados (loops do docxtemplater) ──────────────────
      // Cofres Públicos: {#cofres}{orgaoRem} {remBruta} {mesRef}{/cofres}
      cofres: _coletarBlocos(campos, 'cof', {
        orgaoRem: 'orgaoRem',
        remBruta: 'remBruta',
        mesRef: 'mesRef',
      }),
      // Cota Incorporada: {#cotaIncorporada}{nome} {cpf} {grau} {cotaParte}{/cotaIncorporada}
      cotaIncorporada: _coletarBlocos(
        campos,
        'ci',
        { nome: 'nomeCi', cpf: 'cpfCi', grau: 'grauParentescoCi', cotaParte: 'cotaParteCi' },
        { grau: (cod) => _descPorCod('grauParentesco', cod) }
      ),
      // Dados Bancários (bloco único): {#dadosBancarios}{banco} {agencia} {conta}{/dadosBancarios}
      dadosBancarios: _coletarDadosBancarios(campos),
    };
  }

  // Selects do Instituidor alimentados pela API → chave da lista p/ resolver descrição.
  // (Postos e OM já guardam texto legível na sigla; não precisam de resolução.)
  const _INST_SELECT_CHAVE = {
    condicaoInst: 'condicoesMil',
    armaInst: 'armas',
    contribuicaoInst: 'contribuicaoPensao',
    motivoReformaInst: 'tipReforma',
  };

  // Selects estáticos do Instituidor cujo valor ≠ rótulo (value → texto exibido).
  const _INST_LABELS = {
    motivoReservaInst: { 'a pedido': 'A Pedido', 'ex-ofício': 'Ex-ofício' },
    acordao631Inst: { aplicou631: 'Foi', 'não-aplicou631': 'Não foi' },
    acordao2225Inst: { aplicou2225: 'Foi', 'não-aplicou2225': 'Não foi' },
  };

  /** Resolve o valor de um campo do Instituidor para o texto legível exibido. */
  function _resolverValorInst(chave, valor) {
    const listaAPI = _INST_SELECT_CHAVE[chave];
    if (listaAPI) return _descPorCod(listaAPI, valor);
    const labels = _INST_LABELS[chave];
    if (labels && labels[valor] !== undefined) return labels[valor];
    return valor;
  }

  /**
   * Tags do Instituidor. Expõe TODA chave do estado com o próprio nome
   * (ex.: {nomeInst}, {efetivoServicoInst}, {acordao631Inst}) e também os
   * apelidos esperados pelos modelos .docx (_MAPA_TAGS_INST, ex.: {nomeMil}).
   * Selects codificados são resolvidos para texto; campos vazios → "Não se aplica".
   */
  function _payloadInstituidorTags() {
    const est = globalThis.UIInstituidor?.obterEstado?.() ?? {};
    const out = {};
    // 1) Cada chave do estado vira uma tag homônima
    Object.keys(est).forEach((chave) => {
      out[chave] = _na(_resolverValorInst(chave, est[chave]));
    });
    // 2) Apelidos de modelo (tag-do-modelo → chave-do-estado)
    Object.keys(_MAPA_TAGS_INST).forEach((tag) => {
      const chave = _MAPA_TAGS_INST[tag];
      out[tag] = _na(_resolverValorInst(chave, est[chave]));
    });
    return out;
  }

  /**
   * Tags do Requerente selecionado para os modelos por requerente (TPM/AATPM) e
   * para preencher as seções {#nomeRequerente}…{/nomeRequerente} dos modelos.
   * Strings não vazias fazem as seções renderizarem uma vez com o requerente.
   */
  function _payloadRequerenteTags(entrada) {
    if (!entrada) return {};
    const nome = _na(entrada.nome ?? _campoReqRaw(entrada, 'nomeReq'));
    const cpf = _na(entrada.cpf ?? _campoReqRaw(entrada, 'cpfReq'));
    const grau = _na(_resolverGrau(entrada));
    const svpr = _campoReqRaw(entrada, 'svpr');
    const nup = _campoReqRaw(entrada, 'nup');
    return {
      nomeRequerente: nome,
      cpfRequerente: cpf,
      grauParentescoRequerente: grau,
      nomeReq: nome,
      cpfReq: cpf,
      grauParentescoReq: grau,
      amparoLegal: _na(_campoReqRaw(entrada, 'amparoLegal')),
      dic: _na(_campoReqRaw(entrada, 'dic')),
      numeroDIC: _na(_campoReqRaw(entrada, 'dic')),
      numeroNUP: _na(nup),
      // SVP Regional: {svpr}/{nomeSVPR} = sigla (col. G da REGIOES); {svprCod} = valor cru
      svpr: _na(_SVPR_LABELS[svpr] || svpr),
      nomeSVPR: _na(_SVPR_LABELS[svpr] || svpr),
      svprCod: _na(svpr),
      // Nome da Região (coluna H da REGIOES) correspondente à sigla SVPR selecionada
      nomeRegiao: _na(_nomeRegiaoPorSigla(svpr)),
      // tiposProcessos resolvido para o texto (ex.: "Habilitação à Pensão Militar Inicial")
      tiposProcessos: _na(_descPorCod('tiposProcessos', _campoReqRaw(entrada, 'tiposProcessos'))),
      // nup "cru" (sem sentinela) para compor o nome do arquivo de download
      nup: nup || '',
    };
  }

  /** NUP principal do documento: do 1º requerente, com fallback ao Instituidor/Cálculo. */
  function _nupPrincipal(estadoInst, estadoCalc) {
    const nupReq = _entradas.requerente[0] ? _campoReqRaw(_entradas.requerente[0], 'nup') : '';
    return nupReq || estadoInst?.nup || estadoCalc?.nup || '';
  }

  function coletarPayloadDocumento() {
    const requerentes = _entradas.requerente.map(_normalizarEntrada);
    const perdaDireito = _entradas.perdaDireito.map(_normalizarEntrada);
    const cotaReserva = _entradas.cotaReserva.map(_normalizarEntrada);

    // ── Dados de Cálculo ────────────────────────────────────────────────────
    const estadoCalc = globalThis.UICalculo?.obterEstado?.() ?? {};
    const estadoInst = globalThis.UIInstituidor?.obterEstado?.() ?? {};

    // ── Metadados do documento ──────────────────────────────────────────────
    const agora = new Date();
    const dataGeracao = [
      String(agora.getDate()).padStart(2, '0'),
      String(agora.getMonth() + 1).padStart(2, '0'),
      agora.getFullYear(),
    ].join('/');

    return {
      dataGeracao,

      // Instituidor — tags mapeadas para os nomes esperados pelos modelos
      ..._payloadInstituidorTags(),

      // Primeiro requerente preenche as seções {#nomeRequerente} dos modelos
      // gerais (Parecer/Nota BI). TPM/AATPM sobrescrevem com o requerente escolhido.
      ..._payloadRequerenteTags(_entradas.requerente[0]),
      nup: _na(_nupPrincipal(estadoInst, estadoCalc)),

      // Cálculo (campos escalares)
      totalPensao: _na(estadoCalc.totalPensao),
      mesRefCalculo: _na(estadoCalc.mesRef ?? estadoCalc.mesRefCalculo),
      percentualSoldo: _na(estadoCalc.percentualSoldo),

      // Listas de beneficiários (arrays docxtemplater)
      requerentes,
      perdaDireito,
      cotaReserva,

      // Dados repetíveis do 1º requerente também no nível raiz, para loops simples
      // no Parecer sem entrar em {#requerentes} (ex.: {#cofres}…{/cofres}).
      cofres: requerentes[0]?.cofres ?? [],
      cotaIncorporada: requerentes[0]?.cotaIncorporada ?? [],
      dadosBancarios: requerentes[0]?.dadosBancarios ?? {},

      // Totais
      totalRequerentes: requerentes.length,
      totalBeneficiarios: requerentes.length + perdaDireito.length + cotaReserva.length,
    };
  }

  /**
   * Payload focado em UM requerente (TPM/AATPM): parte do payload completo e
   * sobrescreve as tags do requerente com a entrada escolhida pelo usuário.
   */
  function coletarPayloadRequerente(entrada) {
    return {
      ...coletarPayloadDocumento(),
      ..._payloadRequerenteTags(entrada),
    };
  }

  // ── Seletor de requerente para documentos por beneficiário (TPM/AATPM) ─────

  /**
   * Abre o fluxo de exportação por requerente: valida a existência de entradas,
   * exporta direto se houver apenas uma, ou abre o modal de seleção.
   * @param {string} template  Nome do modelo .docx (sem extensão).
   * @param {string} label     Rótulo do documento para mensagens (ex.: 'TPM').
   */
  function _abrirSeletorRequerente(template, label) {
    const lista = _entradas.requerente;
    if (!lista.length) {
      globalThis.Notificacao?.mostrar?.(
        'Cadastre e salve ao menos um Requerente antes de gerar o ' + label + '.',
        'aviso'
      );
      return;
    }
    const exportar = (entrada) =>
      globalThis.DocumentGenerator?.exportarParaWord?.(template, coletarPayloadRequerente(entrada));

    if (lista.length === 1) {
      exportar(lista[0]);
      return;
    }
    _montarModalSelecao(lista, label, exportar);
  }

  /**
   * Monta um modal acessível (sem innerHTML — Fortify CWE-79/116) para o usuário
   * escolher qual requerente salvo será exportado.
   */
  function _montarModalSelecao(lista, label, onEscolher) {
    const overlay = document.createElement('div');
    overlay.className = 'req-doc-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Selecionar requerente para ' + label);

    const dialog = document.createElement('div');
    dialog.className = 'req-doc-modal';

    const titulo = document.createElement('h3');
    titulo.className = 'req-doc-modal-titulo';
    const icTit = document.createElement('span');
    icTit.className = 'fas fa-file-export';
    icTit.setAttribute('aria-hidden', 'true');
    titulo.appendChild(icTit);
    titulo.appendChild(document.createTextNode(' Gerar ' + label + ' — selecione o requerente'));

    const sub = document.createElement('p');
    sub.className = 'req-doc-modal-sub';
    sub.textContent = 'Escolha qual beneficiário salvo será exportado para o documento.';

    const listaEl = document.createElement('div');
    listaEl.className = 'req-doc-modal-lista';

    function fechar() {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
    }
    function onKey(e) {
      if (e.key === 'Escape') fechar();
    }

    lista.forEach((entrada, i) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'req-doc-modal-item';

      const nome = document.createElement('span');
      nome.className = 'req-doc-modal-item-nome';
      nome.textContent = String(i + 1) + '. ' + (entrada.nome || 'Requerente sem nome');
      item.appendChild(nome);

      if (entrada.cpf) {
        const meta = document.createElement('span');
        meta.className = 'req-doc-modal-item-meta';
        meta.textContent = 'CPF: ' + entrada.cpf;
        item.appendChild(meta);
      }

      item.addEventListener('click', () => {
        fechar();
        onEscolher(entrada);
      });
      listaEl.appendChild(item);
    });

    const acoes = document.createElement('div');
    acoes.className = 'req-doc-modal-acoes';
    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'req-doc-modal-cancelar';
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', fechar);
    acoes.appendChild(btnCancelar);

    dialog.appendChild(titulo);
    dialog.appendChild(sub);
    dialog.appendChild(listaEl);
    dialog.appendChild(acoes);
    overlay.appendChild(dialog);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fechar();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);

    setTimeout(() => listaEl.querySelector('button')?.focus(), 0);
  }

  // ── API legada ────────────────────────────────────────────────────────────

  function adicionar(tipo) {
    const mapa = {
      requerente: 'requerente',
      cota_reserva: 'cotaReserva',
      pensionista_falecida: 'perdaDireito',
    };
    const interno = mapa[tipo];
    if (!interno) {
      console.warn('[UIRequerentes] tipo legado desconhecido: "' + tipo + '"');
      return;
    }
    ativarCard(interno);
  }

  /**
   * API pública para gerar documentos — permite que outras abas (ex.: Cálculo)
   * reutilizem os mesmos botões Parecer/Nota BI/TPM/AATPM.
   * @param {'parecer'|'notabi'|'tpm'|'aatpm'} tipo
   */
  /**
   * Obtém o número do Parecer ({numparecer}): reaproveita se já gerado para o
   * mesmo SVPR|NUP|TIPO; senão gera + grava na planilha via ParecerNumero.
   */
  async function _obterNumeroParecer(payload) {
    const naoAplica = (v) => !v || v === 'Não se aplica';
    const svpr = naoAplica(payload.svprCod) ? '' : payload.svprCod;
    const nup = naoAplica(payload.nup) ? (naoAplica(payload.numeroNUP) ? '' : payload.numeroNUP) : payload.nup;
    const tipo = naoAplica(payload.tiposProcessos) ? '' : payload.tiposProcessos;

    if (!svpr) {
      globalThis.Notificacao?.mostrar?.(
        'Selecione a SVP Regional do requerente para gerar o número do Parecer.',
        'aviso',
        5000,
      );
      return '';
    }
    if (!globalThis.ParecerNumero) return '';

    let chave = '';
    try { chave = 'sigpem_numparecer_' + btoa(unescape(encodeURIComponent(svpr + '|' + nup + '|' + tipo))); } catch (e) { chave = ''; }
    try { if (chave) { const c = localStorage.getItem(chave); if (c) return c; } } catch (e) { /* ignora */ }

    try {
      const r = await globalThis.ParecerNumero.gerar({ svpr, nup, tipo });
      if (r.persistido && chave) { try { localStorage.setItem(chave, r.numero); } catch (e) { /* ignora */ } }
      else if (!r.persistido) {
        globalThis.Notificacao?.mostrar?.(
          'Número gerado localmente. Configure o Apps Script (CONFIG.PARECER.ENDPOINT) para gravar na planilha.',
          'aviso',
          6000,
        );
      }
      return r.numero;
    } catch (e) {
      globalThis.Notificacao?.mostrar?.('Não foi possível gerar o número do Parecer: ' + e.message, 'erro', 6000);
      return '';
    }
  }

  /**
   * API pública para gerar documentos — permite que outras abas (ex.: Cálculo)
   * reutilizem os mesmos botões Parecer/Nota BI/TPM/AATPM.
   * @param {'parecer'|'notabi'|'tpm'|'aatpm'} tipo
   */
  async function gerarDocumento(tipo) {
    const dg = globalThis.DocumentGenerator;
    switch (tipo) {
      case 'parecer': {
        const payload = coletarPayloadDocumento();
        payload.numparecer = await _obterNumeroParecer(payload);
        dg?.exportarParaWord?.('modelo_parecer_sigpem', payload);
        break;
      }
      case 'notabi':
        dg?.exportarParaWord?.('modelo_nota_sigpem', coletarPayloadDocumento());
        break;
      case 'tpm':
        _abrirSeletorRequerente('modelo_tpm_sigpem', 'TPM');
        break;
      case 'aatpm':
        _abrirSeletorRequerente('modelo_aatpm_sigpem', 'AATPM');
        break;
      default:
        globalThis.Notificacao?.mostrar?.('Documento desconhecido: ' + tipo, 'aviso');
    }
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  function init() {
    _renderizarShell();
  }

  return {
    init,
    adicionar,
    ativarCard,
    salvarLocal,
    salvarLocalComFeedback,
    restaurarLocal,
    atualizarGrauParentesco,
    atualizarEstadoCivil,
    atualizarOM,
    atualizarTiposProcessos,
    atualizarTiposBancos,
    atualizarSVPR,
    coletarPayloadDocumento,
    coletarPayloadRequerente,
    gerarDocumento,
  };
})();

// S4165: exporta via globalThis — funciona em browser, Worker e SSR
if (typeof globalThis !== 'undefined') {
  globalThis.UIRequerentes = UIRequerentes;
}
