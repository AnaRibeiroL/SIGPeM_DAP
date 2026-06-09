// ============================================================================
// ── JAVA SCRIPT: MODULO - UI INSTITUIDOR
//    Gerenciamento dinâmico do Instituidor
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const UIInstituidor = (function () {
  'use strict'; // SOLUÇÃO: String pura sem parênteses ativa o Modo Estrito corretamente

  // ── Constantes CSS ───────────────────────────────────────────────────────
  const CSS = {
    CAMPO: 'campo-flutuante',
    CAMPOS_GRID: 'campos-grid',
    SUBTITULO: 'subtitulo-secao-form',
    GRID_2: 'form-grid-2',
    GRID_2_3: 'form-grid-2-3',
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

  // ── IDs dos contêineres de formulário (alinhados ao HTML estático) ──────────
  const FORM_IDS = {
    instituidor: 'cadastroInstituidorForm',
    temposServico: 'TemposServicoForm',
    reserva: 'ReservaRemuneradaForm',
    reforma: 'ReformaForm',
    rbghi: 'RBGHIForm',
  };

  /**
   * Mapa filtro → card/formulário. As chaves são exatamente os `data-filter`
   * dos botões de filtro no HTML (e o valor passado por EventManager.ativarCard).
   */
  const FILTRO_CARD_MAP = {
    infPessoaisInstituidor: { cardId: 'cardInstituidor1', formId: FORM_IDS.instituidor },
    temposServico: { cardId: 'cardInstituidor2', formId: FORM_IDS.temposServico },
    reservaRemunerada: { cardId: 'cardInstituidor3', formId: FORM_IDS.reserva },
    dadosReforma: { cardId: 'cardInstituidor4', formId: FORM_IDS.reforma },
    dadosRBGHI: { cardId: 'cardInstituidor5', formId: FORM_IDS.rbghi },
  };

  // ── Estado interno do formulário ─────────────────────────────────────────
  const _estado = {
    // Card 1 — Informações Pessoais Instituidor
    nomeInst: '',
    pgRealInst: '',
    condicaoInst: '',
    cpfInst: '',
    identidadeInst: '',
    precInst: '',
    dataPracaInst: '',
    svpInst: '',
    cursoInst: '',
    armaInst: '',
    contribuicaoInst: '',
    cessacaoInst: '',
    obsCessacaoInst: '',
    obitoInst: '',
    lavraturaInst: '',
    livroInst: '',
    folhaInst: '',
    termoInst: '',
    certidaoInst: '',
    registroObitoInst: '',
    // Card 2 — Tempos de Serviço
    efetivoServicoInst: '',
    servicoPublicoInst: '',
    academicoInst: '',
    leInst: '',
    feriasInst: '',
    alunoInst: '',
    guarnicaoInst: '',
    privadoInst: '',
    naoComputadoInst: '',
    pghInst: '',
    inatividadeInst: '',
    tempoServicoInst: '',
    pgProventosInst: '',
    cotaSaldoInst: '',
    dataComputadoInst: '',
    numFichaInst: '',
    dataFichaInst: '',
    // Card 3 — Reserva Remunerada
    portariaReservaInst: '',
    dataPortariaReservaInst: '',
    motivoReservaInst: '',
    douReservaInst: '',
    dataDouReservaInst: '',
    pgProventosReservaInst: '',
    acordao631Inst: '',
    // Card 4 — Reforma
    portariaReformaInst: '',
    dataReformaInst: '',
    douReformaInst: '',
    dataDouReformaInst: '',
    pgReformaInst: '',
    motivoReformaInst: '',
    // Card 5 — RBGHI
    portariaRbghiInst: '',
    dataPortariaRbghiInst: '',
    douRbghiInst: '',
    dataDouRbghiInst: '',
    postoRbghiInst: '',
    acordao2225Inst: '',
  };

  // ── Helpers gerais ────────────────────────────────────────────────────────

  // Construtor de campo de texto simples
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
    input.addEventListener('input', (e) => _atualizarEstado(id, e.target.value));
    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;
    wrapper.appendChild(input);
    wrapper.appendChild(labelEl);
    // Texto de apoio abaixo do campo (ex.: amparo legal)
    if (attrs.hint) {
      const hint = document.createElement('small');
      hint.className = 'campo-hint';
      hint.textContent = attrs.hint;
      wrapper.appendChild(hint);
    }
    return wrapper;
  }

  // Construtor de campo de texto multilinha (textarea)
  function _criarCampoTextarea(id, label, attrs, extraClasses) {
    attrs = attrs || {};
    extraClasses = extraClasses || [];
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, 'campo-textarea'].concat(extraClasses).join(' ');
    const ta = document.createElement('textarea');
    ta.id = id;
    ta.name = id;
    ta.placeholder = attrs.placeholder || ' ';
    ta.rows = attrs.rows || 3;
    if (attrs.maxlength) ta.maxLength = attrs.maxlength;
    if (attrs.required) ta.required = true;
    ta.addEventListener('input', (e) => _atualizarEstado(id, e.target.value));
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

  // ── Construtor de subtítulo de seção de formulário ───────────────────────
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

  /**
   * Cria um <div class="campo-flutuante"> com <select> e <label>.*/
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
    const valorSalvo = _estado[id] || '';
    opcoes.forEach(({ value, label: optLabel }) => {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = optLabel;
      if (value && value === valorSalvo) opt.selected = true;
      select.appendChild(opt);
    });

    if (!valorSalvo) {
      select.selectedIndex = 0;
    }

    select.addEventListener('change', (e) => _atualizarEstado(id, e.target.value));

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
  function _resolverOpcoes(cacheKey, fallbackFn, mapFn) {
    const lista = globalThis.CacheDados?.[cacheKey];
    if (lista?.length > 0) return lista.map(mapFn);
    const fb = globalThis.APIManager?.Fallbacks;
    if (typeof fb?.[fallbackFn] === 'function') return fb[fallbackFn]();
    return [];
  }

  function _criarSelectPostoGraduacao(id, label, extraClasses = []) {
    const opcoes = _resolverOpcoes('postos', 'postosParaSelect', (p) => ({ value: p.sigla, label: p.sigla }));
    return criarSelect(id, label, opcoes, { required: true }, extraClasses);
  }

  function _criarSelectArmaServico(id, label, extraClasses = []) {
    const opcoes = _resolverOpcoes('armas', 'armasParaSelect', (a) => ({
      value: a.cod || a.descricao,
      label: a.descricao,
    }));
    return criarSelect(id, label, opcoes, { required: true }, extraClasses);
  }

  function _criarSelectCondicaoMilitar(id, label, extraClasses = []) {
    const opcoes = _resolverOpcoes('condicoesMil', 'condicoesMilParaSelect', (c) => ({
      value: c.cod || c.descricao,
      label: c.descricao,
    }));
    return criarSelect(id, label, opcoes, { required: true }, extraClasses);
  }

  function _criarSelectMotivoReforma(id, label, extraClasses = []) {
    const opcoes = _resolverOpcoes('tipReforma', 'tipReformaParaSelect', (t) => ({
      value: t.cod || t.descricao,
      label: t.descricao,
    }));
    return criarSelect(id, label, opcoes, { required: true }, extraClasses);
  }

  function _criarSelectContribuicaoPensao(id, label, extraClasses = []) {
    const opcoes = _resolverOpcoes('contribuicaoPensao', 'contribuicaoPensaoParaSelect', (c) => ({
      value: c.cod || c.descricao,
      label: c.descricao,
    }));
    return criarSelect(id, label, opcoes, { required: true }, extraClasses);
  }

  /** Fonte de dados de OM: cache da API (CacheDados/APIManager) ou fallback offline. */
  function _obterDadosOrgaos() {
    const c1 = globalThis.CacheDados?.orgaos;
    if (Array.isArray(c1) && c1.length) return c1;
    const c2 = globalThis.APIManager?.cache?.orgaos;
    if (Array.isArray(c2) && c2.length) return c2;
    const fb = globalThis.APIManager?.Fallbacks?.orgaos;
    if (typeof fb === 'function') return fb() || [];
    return [];
  }

  /** (Re)popula um select de OM preservando o valor já selecionado. */
  function _popularSelectOM(select) {
    const valorAtual = select.value || _estado[select.id] || '';
    while (select.options.length > 0) select.remove(0);
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '';
    select.appendChild(ph);
    _obterDadosOrgaos().forEach((om) => {
      const opt = document.createElement('option');
      opt.value = om.sigla;
      opt.textContent = om.sigla;
      opt.title = om.descricao || '';
      select.appendChild(opt);
    });
    select.selectedIndex = 0;
    if (valorAtual) {
      const existe = Array.from(select.options).some((o) => !o.disabled && o.value === valorAtual);
      if (existe) select.value = valorAtual;
    }
  }

  /**
   * Select de OM — construção manual para suportar tooltip (title) por opção.
   * Alimenta-se da api-manager (cache) com fallback offline.
   */
  function _criarSelectOM(id, label, extraClasses = []) {
    const wrapper = document.createElement('div');
    wrapper.className = [CSS.CAMPO, ...extraClasses].join(' ');

    const select = document.createElement('select');
    select.id = id;
    select.name = id;
    select.required = true;
    select.autocomplete = 'off';
    select.dataset.selectKind = 'om'; // marcador para atualizarSelectsAPI()

    _popularSelectOM(select);

    select.addEventListener('change', (e) => _atualizarEstado(id, e.target.value));

    const labelEl = document.createElement('label');
    labelEl.htmlFor = id;
    labelEl.textContent = label;

    wrapper.appendChild(select);
    wrapper.appendChild(labelEl);
    return wrapper;
  }

  /**
   * Repopula os selects alimentados pela API (OM de Vinculação) a partir do
   * cache/fallback. Chamado após a renderização e quando a API termina de
   * carregar (notificação do APIManager) — garante alimentação consistente.
   */
  function atualizarSelectsAPI() {
    document.querySelectorAll('select[data-select-kind="om"]').forEach(_popularSelectOM);
  }

  // ── Formulários ───────────────────────────────────────────────────────────

  function _construirFormInstituidor(grid) {
    // Linha 1 — Nome + Posto/Graduação Real + Situação + CPF + Identidade
    grid.appendChild(
      _criarLinha(CSS.GRID_8, [
        _criarCampoTexto(
          'nomeInst',
          'Nome Instituidor',
          { required: true, maxlength: 100, 'data-uppercase': '', spellcheck: false },
          [CSS.SPAN_3]
        ),
        _criarSelectPostoGraduacao('pgRealInst', 'Posto/Graduação Real'),
        _criarSelectCondicaoMilitar('condicaoInst', 'Situação do Militar', [CSS.SPAN_2]),
        _criarCampoTexto('cpfInst', 'CPF', { required: true, maxlength: 14, 'data-cpf': '' }),
        _criarCampoTexto('identidadeInst', 'Identidade', {
          required: true,
          maxlength: 13,
          'data-identidade': '',
        }),
      ])
    );

    // Linha 2 —  precInst + dataPracaInst + armaInst + cursoInst
    grid.appendChild(
      _criarLinha(CSS.GRID_7, [
        _criarCampoTexto('precInst', 'Prec-CP', { required: true, maxlength: 9, 'data-prec': '' }),
        _criarCampoTexto('dataPracaInst', 'Data de Praça', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarSelectArmaServico('armaInst', 'Arma', [CSS.SPAN_3]),
        _criarCampoTexto(
          'cursoInst',
          'Nome do Curso de Maior Percentual',
          {
            required: true,
            maxlength: 100,
            'data-uppercase': '',
          },
          [CSS.SPAN_2]
        ),
      ])
    );

    // Se "Falecido": exibe o grupo "Informações do Óbito"; caso contrário,
    // oculta o óbito e exibe o campo de Observação (ver _atualizarCessacaoInst).
    const cessacaoWrapper = criarSelect(
      'cessacaoInst',
      'Natureza da cessação do direito (Instituidor)',
      [
        { value: 'Falecido', label: 'Falecido' },
        { value: 'Demitido', label: 'Demitido' },
        { value: 'Licenciado', label: 'Licenciado' },
        { value: 'Extraviado', label: 'Extraviado' },
        { value: 'Desaparecido', label: 'Desaparecido' },
        { value: 'Morte Presumida', label: 'Morte Presumida' },
      ],
      { required: true }
    );
    cessacaoWrapper.querySelector('select')?.addEventListener('change', _atualizarCessacaoInst);

    // Linha 3 —  Contribuição Pensão + OM de Vinculação + Natureza da cessação
    grid.appendChild(
      _criarLinha(CSS.GRID_3, [
        _criarSelectContribuicaoPensao('contribuicaoInst', 'Contribuição para a Pensão Militar'),
        _criarSelectOM('svpInst', 'OM de Vinculação'),
        cessacaoWrapper,
      ])
    );

    // ── Grupo "Informações do Óbito" (visível apenas se "Falecido") ──────────
    const subObito = _criarSubtitulo('fa-archive', 'Informações do Óbito');
    subObito.classList.add('inst-grupo-obito');
    grid.appendChild(subObito);

    // Linha 6 — DtObito + DtLavratura + Livro + Folha + Termo
    const linhaObito1 = _criarLinha(CSS.GRID_5, [
      _criarCampoTexto('obitoInst', 'Data Falecimento', {
        required: true,
        maxlength: 15,
        placeholder: 'DD/MM/AAAA',
        'data-padrao': '',
      }),
      _criarCampoTexto('lavraturaInst', 'Data Lavratura', {
        required: true,
        maxlength: 15,
        placeholder: 'DD/MM/AAAA',
        'data-padrao': '',
      }),
      _criarCampoTexto('livroInst', 'Livro (se aplicável)', { maxlength: 10 }),
      _criarCampoTexto('folhaInst', 'Folha (se aplicável)', { maxlength: 10 }),
      _criarCampoTexto('termoInst', 'Termo (se aplicável)', { maxlength: 10 }),
    ]);
    linhaObito1.classList.add('inst-grupo-obito');
    grid.appendChild(linhaObito1);

    // Linha 7 — Certidão + Órgão Registro
    const linhaObito2 = _criarLinha(CSS.GRID_2_3, [
      _criarCampoTexto('certidaoInst', 'Certidão de Óbito Nº', {
        required: true,
        maxlength: 40,
        placeholder: '000000 00 00 0000 0 00000 000 0000000-00',
        'data-certidao-obito': '',
      }),
      _criarCampoTexto('registroObitoInst', 'Órgão de Registro do Óbito', {
        required: true,
        maxlength: 100,
        'data-capitalize': '',
        spellcheck: false,
      }),
    ]);
    linhaObito2.classList.add('inst-grupo-obito');
    grid.appendChild(linhaObito2);

    // ── Observação (visível quando a cessação NÃO for "Falecido") ───────────
    const linhaObs = _criarLinha(CSS.GRID_2, [
      _criarCampoTextarea('obsCessacaoInst', 'Observação', { maxlength: 300, rows: 3 }, [CSS.SPAN_2]),
    ]);
    linhaObs.classList.add('inst-grupo-observacao', CSS.HIDDEN);
    grid.appendChild(linhaObs);
  }

  /**
   * Mostra/oculta o grupo "Informações do Óbito" e o campo "Observação"
   * conforme o valor de "Natureza da cessação do direito".
   *   - "Falecido"  → exibe óbito, oculta observação
   *   - outro valor → oculta óbito, exibe observação
   *   - vazio        → oculta ambos
   */
  function _atualizarCessacaoInst() {
    const sel = document.getElementById('cessacaoInst');
    if (!sel) return;
    const valor = sel.value || '';
    const ehFalecido = valor === 'Falecido';
    const mostrarObs = !!valor && !ehFalecido;

    document.querySelectorAll('.inst-grupo-obito').forEach((el) => el.classList.toggle(CSS.HIDDEN, !ehFalecido));
    document.querySelectorAll('.inst-grupo-observacao').forEach((el) => el.classList.toggle(CSS.HIDDEN, !mostrarObs));
  }

  function _construirFormTemposServico(grid) {
    grid.appendChild(
      _criarSubtitulo('fa-balance-scale', 'Tempo de Serviço', '(Acréscimos do Art. 137, § 1° e 2°, da Lei n° 6.880/80)')
    );

    // Linha 1 — Efetivo de Serviço + Serviço Público + Acadêmico + LE + Férias + Aluno OFR + Guarnição + Serviço Privado
    grid.appendChild(
      _criarLinha(CSS.GRID_7, [
        _criarCampoTexto('efetivoServicoInst', 'Efetivo Serviço', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 136',
        }),
        _criarCampoTexto('servicoPublicoInst', 'Serviço Público', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Port. 466-CmtEx, 13 SET 2001',
        }),
        _criarCampoTexto('academicoInst', 'Acadêmico', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 137, Inciso II',
        }),
        _criarCampoTexto('leInst', 'LE não gozadas', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 137, Inciso IV',
        }),
        _criarCampoTexto('feriasInst', 'Férias não Gozadas', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art 137, Inciso V',
        }),
        _criarCampoTexto('alunoInst', 'Aluno de OFR', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 137, Inciso III',
        }),
        _criarCampoTexto('guarnicaoInst', 'Guarnição Especial', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 137, Inciso VI',
        }),
      ])
    );

    // Linha 2 — Não computado + P/G Proventos + Fins de Inatividade + Fins de Adicional de TS
    grid.appendChild(
      _criarLinha(CSS.GRID_7, [
        _criarCampoTexto('privadoInst', 'Serviço Privado', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Parecer 005/FA52 EMFA 93',
        }),
        _criarCampoTexto('naoComputadoInst', 'Não computado', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art. 137, § 4°',
        }),
        _criarCampoTexto('pghInst', 'Proventos Grau Hierárquico', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Tempo: Proventos Grau Hierárquico',
        }),
        _criarCampoTexto('inatividadeInst', 'Fins de inatividade', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art 137',
        }),
        _criarCampoTexto('tempoServicoInst', 'Fins de Adicional de TS', {
          required: true,
          maxlength: 20,
          'data-tempo': '',
          hint: 'Lei n° 6.880/80 - Art 137',
        }),
        // Cota do Soldo removida; P/G dos Proventos ocupa o espaço restante (span-2).
        _criarSelectPostoGraduacao('pgProventosInst', 'Posto/Graduação dos Proventos', [CSS.SPAN_2]),
      ])
    );

    // Linha 3 — Ficha de Controle ou Documento de Referência (ex.: Ficha Amarela)
    grid.appendChild(
      _criarSubtitulo(
        'fa-clipboard-list',
        'Ficha de Controle ou Documento de Referência',
        '(Ficha Amarela, se for o caso)'
      )
    );

    grid.appendChild(
      _criarLinha(CSS.GRID_4, [
        _criarCampoTexto('dataComputadoInst', 'Tempo Computado Até (Data)', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
          hint: 'Data do Cálculo e Efetivação',
        }),
        _criarCampoTexto('numFichaInst', 'Número da Ficha de Controle', { maxlength: 20 }, [CSS.SPAN_2]),
        _criarCampoTexto('dataFichaInst', 'Data da Ficha de Controle', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
      ])
    );
  }

  // Reserva Remunerada - Formulário
  function _construirFormReserva(grid) {
    // Campo "Acórdão 631/2020" removido; os 6 campos restantes preenchem a linha (GRID_6).
    grid.appendChild(
      _criarLinha(CSS.GRID_6, [
        _criarCampoTexto('portariaReservaInst', 'Portaria Nº', { required: true }),
        _criarCampoTexto('dataPortariaReservaInst', 'Data da Portaria', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        criarSelect(
          'motivoReservaInst',
          'Motivo da Reserva',
          [
            { value: 'a pedido', label: 'A Pedido' },
            { value: 'ex-ofício', label: 'Ex-ofício' },
          ],
          { required: true }
        ),
        _criarCampoTexto('douReservaInst', 'DOU Nº', { required: true }),
        _criarCampoTexto('dataDouReservaInst', 'Data do DOU', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarSelectPostoGraduacao('pgProventosReservaInst', 'Posto/Graduação dos Proventos'),
      ])
    );
  }

  // Reforma - Formulário
  function _construirFormReforma(grid) {
    grid.appendChild(
      _criarLinha(CSS.GRID_8, [
        _criarCampoTexto('portariaReformaInst', 'Portaria Nº', { required: true }),
        _criarCampoTexto('dataReformaInst', 'Data da Reforma', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarCampoTexto('douReformaInst', 'DOU Nº', { required: true }),
        _criarCampoTexto('dataDouReformaInst', 'Data DOU', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarSelectPostoGraduacao('pgReformaInst', 'Posto/Graduação da Reforma'),
        _criarSelectMotivoReforma('motivoReformaInst', 'Motivo da Reforma', [CSS.SPAN_3]),
      ])
    );
  }

  // RBGHI - Formulário
  function _construirFormRBGHI(grid) {
    // Campo "Acórdão 2.225/2019" removido; os 5 campos restantes preenchem a linha (GRID_5).
    grid.appendChild(
      _criarLinha(CSS.GRID_5, [
        _criarCampoTexto('portariaRbghiInst', 'Portaria Nº', { required: true }),
        _criarCampoTexto('dataPortariaRbghiInst', 'Data da Portaria', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarCampoTexto('douRbghiInst', 'DOU Nº', { required: true }),
        _criarCampoTexto('dataDouRbghiInst', 'Data DOU', {
          required: true,
          maxlength: 15,
          placeholder: 'DD/MM/AAAA',
          'data-padrao': '',
        }),
        _criarSelectPostoGraduacao('postoRbghiInst', 'Posto/Graduação da RBGHI'),
      ])
    );

    grid.appendChild(
      _criarLinha(CSS.GRID_3, [

      ])
    );
  }

  // ── Mapeamento de campos por card ─────────────────────────────────────────
  // Campos exibidos no resumo (label amigável → chave de _estado)

  const _CAMPOS_RESUMO = {
    1: [
      { campo: 'nomeInst', label: 'Instituidor' },
      { campo: 'pgRealInst', label: 'P/G Real' },
      { campo: 'cpfInst', label: 'CPF' },
      { campo: 'svpInst', label: 'Órgão' },
    ],
    2: [
      { campo: 'efetivoServicoInst', label: 'Efetivo de Serviço' },
      { campo: 'tempoServicoInst', label: 'Fins do Adc TS' },
      { campo: 'dataComputadoInst', label: 'Data de Comp. do TS' },
      { campo: 'pgProventosInst', label: 'P/G Proventos' },
    ],
    3: [
      { campo: 'portariaReservaInst', label: 'Portaria Nº' },
      { campo: 'dataPortariaReservaInst', label: 'Data da Portaria' },
      { campo: 'pgProventosReservaInst', label: 'P/G Proventos' },
      { campo: 'motivoReservaInst', label: 'Motivo' },
    ],
    4: [
      { campo: 'portariaReformaInst', label: 'Portaria Nº' },
      { campo: 'dataReformaInst', label: 'Data da Reforma' },
      { campo: 'pgReformaInst', label: 'P/G da Reforma' },
      { campo: 'motivoReformaInst', label: 'Motivo' },
    ],
    5: [
      { campo: 'portariaRbghiInst', label: 'Portaria Nº' },
      { campo: 'dataPortariaRbghiInst', label: 'Data da Portaria' },
      { campo: 'postoRbghiInst', label: 'P/G da RBGHI' },
    ],
  };

  // Todos os campos que pertencem a cada card (usados na limpeza seletiva)
  const _CARD_CAMPOS = {
    1: [
      'nomeInst',
      'pgRealInst',
      'condicaoInst',
      'cpfInst',
      'identidadeInst',
      'precInst',
      'dataPracaInst',
      'svpInst',
      'cursoInst',
      'armaInst',
      'contribuicaoInst',
      'cessacaoInst',
      'obsCessacaoInst',
      'obitoInst',
      'lavraturaInst',
      'livroInst',
      'folhaInst',
      'termoInst',
      'certidaoInst',
      'registroObitoInst',
    ],
    2: [
      'efetivoServicoInst',
      'servicoPublicoInst',
      'academicoInst',
      'leInst',
      'feriasInst',
      'alunoInst',
      'guarnicaoInst',
      'privadoInst',
      'naoComputadoInst',
      'pghInst',
      'inatividadeInst',
      'tempoServicoInst',
      'pgProventosInst',
      'cotaSaldoInst',
      'dataComputadoInst',
      'numFichaInst',
      'dataFichaInst',
    ],
    3: [
      'portariaReservaInst',
      'dataPortariaReservaInst',
      'motivoReservaInst',
      'douReservaInst',
      'dataDouReservaInst',
      'pgProventosReservaInst',
      'acordao631Inst',
    ],
    4: [
      'portariaReformaInst',
      'dataReformaInst',
      'douReformaInst',
      'dataDouReformaInst',
      'pgReformaInst',
      'motivoReformaInst',
    ],
    5: [
      'portariaRbghiInst',
      'dataPortariaRbghiInst',
      'douRbghiInst',
      'dataDouRbghiInst',
      'postoRbghiInst',
      'acordao2225Inst',
    ],
  };

  // Mapeamento numCard → identificadores de filtro e formulário
  const _CARD_MAP_NUM = {
    1: { filtro: 'infPessoaisInstituidor', formId: FORM_IDS.instituidor },
    2: { filtro: 'temposServico', formId: FORM_IDS.temposServico },
    3: { filtro: 'reservaRemunerada', formId: FORM_IDS.reserva },
    4: { filtro: 'dadosReforma', formId: FORM_IDS.reforma },
    5: { filtro: 'dadosRBGHI', formId: FORM_IDS.rbghi },
  };

  // ── Helpers de DOM ─────────────────────────────────────────────────────────

  /** Atualiza o conteúdo de um botão via DOM (S6819: zero innerHTML). */
  function _setBtnConteudo(btn, iconClass, texto) {
    while (btn.firstChild) btn.firstChild.remove();
    const ic = document.createElement('span');
    ic.className = iconClass;
    ic.setAttribute('aria-hidden', 'true');
    btn.appendChild(ic);
    btn.appendChild(document.createTextNode(' ' + texto));
  }

  // ── Resumo por card ────────────────────────────────────────────────────────

  /**
   * Garante que o wrapper de resumo exista no DOM, criando-o se necessário.
   * Ele é inserido logo após o card-footer-instituidor do card correspondente.
   */
  function _garantirResumoWrapper(numCard) {
    const wrapperId = 'inst-tabela-resumo-' + numCard;
    if (document.getElementById(wrapperId)) return;

    const mapa = _CARD_MAP_NUM[numCard];
    if (!mapa) return;

    const formEl = document.getElementById(mapa.formId);
    const cardFooter = formEl ? formEl.parentElement : null;
    if (!cardFooter) return;

    const wrapper = document.createElement('div');
    wrapper.id = wrapperId;
    wrapper.className = 'inst-tabela-resumo-wrapper';
    wrapper.setAttribute('aria-live', 'polite');
    wrapper.setAttribute('aria-label', 'Resumo dos dados salvos');

    // Insere imediatamente após o card-footer-instituidor
    cardFooter.after(wrapper);
  }

  /**
   * Reconstrói a tabela de resumo para o card indicado.
   * Exibe apenas os campos do _CAMPOS_RESUMO que possuem valor em _estado.
   */
  function _renderizarResumoCard(numCard) {
    const wrapper = document.getElementById('inst-tabela-resumo-' + numCard);
    if (!wrapper) return;

    while (wrapper.firstChild) wrapper.firstChild.remove(); // S7762

    const campos = _CAMPOS_RESUMO[numCard] || [];
    const camposComValor = campos.filter(({ campo }) => {
      const v = _estado[campo];
      return v !== null && v !== undefined && v !== '';
    });

    if (!camposComValor.length) return;

    // ── Título do resumo (sem barra de ações; Editar/Excluir vão na tabela) ──
    const tituloEl = document.createElement('p');
    tituloEl.className = 'inst-tabela-resumo-titulo';
    const icTitulo = document.createElement('span');
    icTitulo.className = 'fas fa-table';
    icTitulo.setAttribute('aria-hidden', 'true');
    tituloEl.appendChild(icTitulo);
    tituloEl.appendChild(document.createTextNode(' Dados Salvos'));
    wrapper.appendChild(tituloEl);

    // ── Tabela ────────────────────────────────────────────────────────────
    const scrollDiv = document.createElement('div');
    scrollDiv.className = 'inst-tabela-resumo-scroll';

    const table = document.createElement('table');
    table.className = 'inst-tabela-resumo';
    table.setAttribute('role', 'table');
    table.setAttribute('aria-label', 'Resumo dos dados salvos');

    // Cabeçalho — rótulos dos campos + coluna "Ações" à direita (padrão ui-requerentes)
    const thead = document.createElement('thead');
    const trHead = document.createElement('tr');
    camposComValor.forEach(({ label }) => {
      const th = document.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = label;
      trHead.appendChild(th);
    });
    const thAcoes = document.createElement('th');
    thAcoes.setAttribute('scope', 'col');
    thAcoes.textContent = 'Ações';
    trHead.appendChild(thAcoes);
    thead.appendChild(trHead);
    table.appendChild(thead);

    // Corpo — uma linha com os valores + célula de ações (Editar/Excluir) no canto direito
    const tbody = document.createElement('tbody');
    const trValores = document.createElement('tr');
    camposComValor.forEach(({ campo }) => {
      const tdValor = document.createElement('td');
      tdValor.className = 'inst-tabela-valor';
      tdValor.textContent = _estado[campo];
      trValores.appendChild(tdValor);
    });

    const tdAcoes = document.createElement('td');
    tdAcoes.className = 'inst-tabela-acoes';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.className = 'inst-btn-editar-entrada';
    btnEditar.setAttribute('aria-label', 'Editar dados do card');
    btnEditar.setAttribute('title', 'Editar dados');
    const icEditar = document.createElement('span');
    icEditar.className = 'fas fa-pencil-alt';
    icEditar.setAttribute('aria-hidden', 'true');
    btnEditar.appendChild(icEditar);
    btnEditar.appendChild(document.createTextNode(' Editar'));
    btnEditar.addEventListener('click', () => _editarCard(numCard));

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = 'inst-btn-excluir-entrada';
    btnExcluir.setAttribute('aria-label', 'Excluir dados salvos do card');
    btnExcluir.setAttribute('title', 'Excluir dados');
    const icExcluir = document.createElement('span');
    icExcluir.className = 'fas fa-trash-alt';
    icExcluir.setAttribute('aria-hidden', 'true');
    btnExcluir.appendChild(icExcluir);
    btnExcluir.appendChild(document.createTextNode(' Excluir'));
    btnExcluir.addEventListener('click', () => _excluirCard(numCard));

    tdAcoes.appendChild(btnEditar);
    tdAcoes.appendChild(btnExcluir);
    trValores.appendChild(tdAcoes);

    tbody.appendChild(trValores);
    table.appendChild(tbody);

    scrollDiv.appendChild(table);
    wrapper.appendChild(scrollDiv);
  }

  /**
   * Editar: navega para o card e informa o usuário para alterar e salvar.
   */
  function _editarCard(numCard) {
    const mapa = _CARD_MAP_NUM[numCard];
    if (!mapa) return;
    ativarCard(mapa.filtro);
    globalThis.Notificacao?.mostrar?.(
      'Edite os campos desejados e clique em Salvar novamente para atualizar o resumo.',
      'info'
    );
  }

  /**
   * Excluir: confirma, limpa os campos do card no estado e no DOM, remove resumo.
   */
  function _excluirCard(numCard) {
    if (!confirm('Tem certeza que deseja excluir os dados salvos deste card?')) return;

    const campos = _CARD_CAMPOS[numCard] || [];
    campos.forEach((chave) => {
      _estado[chave] = '';
    });

    // Limpa o DOM
    const mapa = _CARD_MAP_NUM[numCard];
    const formEl = mapa ? document.getElementById(mapa.formId) : null;
    if (formEl) {
      formEl.querySelectorAll('input, select, textarea').forEach((campo) => {
        if (campo.tagName === 'SELECT') campo.selectedIndex = 0;
        else campo.value = '';
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    // Remove o resumo
    const wrapper = document.getElementById('inst-tabela-resumo-' + numCard);
    if (wrapper) while (wrapper.firstChild) wrapper.firstChild.remove();

    // Restaura o botão Salvar para estado padrão
    const btn = document.getElementById(`btnSalvarInstituidor${numCard}`);
    if (btn) {
      _setBtnConteudo(btn, 'fas fa-save', 'Salvar');
      btn.classList.remove('btn-salvar-instituidor--salvo');
      btn.disabled = false;
    }

    salvarLocal();
    globalThis.Notificacao?.mostrar?.('Dados do card excluídos com sucesso.', 'aviso');
  }

  // ── Renderização principal ────────────────────────────────────────────────

  function _renderizarFormulario(formId, builderFn) {
    const formEl = document.getElementById(formId);
    if (!formEl) {
      console.warn(`[UIInstituidor] Elemento #${formId} não encontrado.`);
      return;
    }

    // Idempotente — não re-renderiza se já populado
    if (formEl.querySelector(`.${CSS.CAMPOS_GRID}`)) return;

    const grid = document.createElement('div');
    grid.className = CSS.CAMPOS_GRID;
    builderFn(grid);
    formEl.appendChild(grid);

    // Inicializa máscaras após inserção no DOM
    setTimeout(() => {
      if (globalThis.Mascaras && typeof globalThis.Mascaras.inicializarTodasMascaras === 'function') {
        globalThis.Mascaras.inicializarTodasMascaras();
      }
    }, 50);
  }

  function renderizarTudo() {
    _renderizarFormulario(FORM_IDS.instituidor, _construirFormInstituidor);
    _renderizarFormulario(FORM_IDS.temposServico, _construirFormTemposServico);
    _renderizarFormulario(FORM_IDS.reserva, _construirFormReserva);
    _renderizarFormulario(FORM_IDS.reforma, _construirFormReforma);
    _renderizarFormulario(FORM_IDS.rbghi, _construirFormRBGHI);

    // Injeta os wrappers de resumo logo após cada card-footer
    [1, 2, 3, 4, 5].forEach((n) => _garantirResumoWrapper(n));
  }

  // ── Estado e persistência ─────────────────────────────────────────────────

  function _atualizarEstado(campo, valor) {
    _estado[campo] = valor;
    salvarLocal();
  }

  /**
   * Sincroniza o _estado com os valores realmente presentes no DOM para os
   * campos de um card.
   *
   * Motivo: o listener de `input` que alimenta o _estado é registrado na
   * criação do campo, ANTES das máscaras (uppercase/CPF/data/etc.). Como os
   * ouvintes de `input` disparam na ordem de registro, o _estado capturava o
   * valor BRUTO (pré-máscara) — ex.: "...LIMa" — enquanto o campo já exibia o
   * valor formatado ("...LIMA"). Ao salvar, relemos o valor formatado do DOM
   * para que o resumo "Dados Salvos" reflita exatamente o que foi digitado,
   * preservando caracteres e máscaras de formatação.
   */
  function _sincronizarEstadoCard(numCard) {
    const campos = _CARD_CAMPOS[numCard] || [];
    campos.forEach((id) => {
      const el = document.getElementById(id);
      if (el) _estado[id] = el.value;
    });
  }

  // TTL de 24 horas em milissegundos
  const _TTL_MS = 24 * 60 * 60 * 1000;

  function salvarLocal() {
    try {
      const payload = {
        data: _estado,
        expiry: Date.now() + _TTL_MS,
      };
      localStorage.setItem('sigpem_instituidor', JSON.stringify(payload));
    } catch (e) {
      console.warn('[UIInstituidor] Falha ao salvar no localStorage:', e);
    }
  }

  /**
   * Salva com feedback visual no botão, renderiza o resumo do card e notifica.
   * @param {number} numCard - Número do card (1–5)
   */
  function salvarLocalComFeedback(numCard) {
    // Relê os valores formatados (pós-máscara) direto do DOM antes de persistir,
    // garantindo que o resumo "Dados Salvos" não altere caracteres nem máscaras.
    _sincronizarEstadoCard(numCard);
    salvarLocal();

    // Garante que o wrapper de resumo existe (pode ter sido injetado antes do init)
    _garantirResumoWrapper(numCard);
    _renderizarResumoCard(numCard);

    const btn = document.getElementById(`btnSalvarInstituidor${numCard}`);
    if (btn) {
      // S6819: zero innerHTML — usa helper DOM seguro
      _setBtnConteudo(btn, 'fas fa-check', 'Salvo!');
      btn.classList.add('btn-salvar-instituidor--salvo');
      btn.disabled = true;
      setTimeout(() => {
        _setBtnConteudo(btn, 'fas fa-save', 'Salvar');
        btn.classList.remove('btn-salvar-instituidor--salvo');
        btn.disabled = false;
      }, 2000);
    }

    globalThis.Notificacao?.mostrar?.('Dados salvos localmente por 24 horas.', 'sucesso');
  }

  /**
   * Restaura o estado salvo no localStorage e preenche os campos no DOM.
   *
   * SEGURANÇA (Fortify CWE-502 / CWE-20):
   *   - JSON.parse protegido por try/catch (Fortify CWE-390).
   *   - Apenas chaves da whitelist (_estado) são aceitas (CWE-502).
   *   - Para <select>: só restaura se o valor corresponde a uma opção real
   *     e não-disabled no DOM atual — evita selecionar o placeholder ou
   *     opções que não existem mais após atualização da API (CWE-20).
   *   - Para <input>/<textarea>: atribui diretamente (valor é livre-formato).
   */
  function restaurarLocal() {
    try {
      const salvo = localStorage.getItem('sigpem_instituidor');
      if (!salvo) return;

      const parsed = JSON.parse(salvo);
      if (typeof parsed !== 'object' || parsed === null) return;

      // S7735: condição positiva — caminho TTL primeiro
      if ('expiry' in parsed) {
        // Payload com TTL: verifica expiração
        if (Date.now() > parsed.expiry) {
          localStorage.removeItem('sigpem_instituidor');
          console.info('[UIInstituidor] Dados expirados (>24h). Sessão limpa.');
          return;
        }
        // Payload novo com TTL: extrai só os dados
        const dadosSalvos = parsed.data;
        if (typeof dadosSalvos !== 'object' || dadosSalvos === null) return;

        // S6653: Object.hasOwn > Object.prototype.hasOwnProperty.call
        Object.keys(_estado).forEach((chave) => {
          if (Object.hasOwn(dadosSalvos, chave)) _estado[chave] = dadosSalvos[chave];
        });
      } else {
        // Compatibilidade com formato antigo (sem TTL)
        Object.keys(_estado).forEach((chave) => {
          if (Object.hasOwn(parsed, chave)) _estado[chave] = parsed[chave];
        });
      }

      // Preenche os campos no DOM
      // ============================================================================
      // CORREÇÃO: restaurarLocal — condição de restauração de <select>
      // Fortify CWE-20: condição anterior aceitava string vazia como valor salvo
      //   legítimo mas o optionExists bloqueava a seleção do placeholder (value="").
      //   Agora o placeholder (value="") é uma opção real não-disabled, então
      //   a lógica funciona corretamente sem alteração estrutural.
      //
      // CORRIGIDO TAMBÉM: `if (!valor) return` impedia restauração de value="0"
      //   (cod válido em condicoesMil, tipReforma, contribuicaoPensao).
      //   Substituído por verificação explícita de null/undefined/string-vazia-de-estado.
      // ============================================================================

      Object.keys(_estado).forEach((id) => {
        const valor = _estado[id];

        // CORRIGIDO: `if (!valor) return` convertia o cod "0" (falsy) em skip,
        //   perdendo a seleção de opções válidas cujo value é "0".
        //   Fortify CWE-20: validação de entrada deve ser explícita.
        if (valor === null || valor === undefined || valor === '') return;

        const el = document.getElementById(id);
        if (!el) return;

        if (el.tagName === 'SELECT') {
          const optionExists = Array.from(el.options).some((opt) => !opt.disabled && opt.value === valor);
          if (optionExists) {
            el.value = valor;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          el.value = valor;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      // Renderiza os resumos de todos os cards que possuem dados restaurados
      setTimeout(() => {
        [1, 2, 3, 4, 5].forEach((n) => {
          _garantirResumoWrapper(n);
          _renderizarResumoCard(n);
        });
      }, 150);
    } catch (e) {
      console.warn('[UIInstituidor] Falha ao restaurar do localStorage:', e);
    }
  }

  function limpar() {
    Object.keys(_estado).forEach((chave) => (_estado[chave] = ''));

    const abaEl = document.getElementById('cadastroInstituidorAba');
    if (abaEl) {
      abaEl.querySelectorAll('input, select, textarea').forEach((campo) => {
        // S1121: sem atribuição inline em ternário
        if (campo.tagName === 'SELECT') campo.selectedIndex = 0;
        else campo.value = '';
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    salvarLocal();

    if (globalThis.Notificacao) {
      globalThis.Notificacao.mostrar('Dados do Instituidor limpos com sucesso.', 'sucesso');
    }
  }

  function obterEstado() {
    return { ..._estado }; // S6661: spread em vez de Object.assign
  }

  function ativarCard(filtro) {
    salvarLocal();

    const mapa = FILTRO_CARD_MAP[filtro];
    if (!mapa) {
      console.warn(`[UIInstituidor] Filtro desconhecido: "${filtro}"`);
      return;
    }

    // Oculta todos os cards e seus formulários
    Object.values(FILTRO_CARD_MAP).forEach(({ cardId, formId }) => {
      const card = document.getElementById(cardId);
      const form = document.getElementById(formId);
      if (card) {
        card.classList.add('req-card--oculto');
        card.classList.remove('req-card--ativo');
        card.dataset.expanded = 'false'; // S7761
      }
      if (form) {
        form.classList.add('hidden');
        form.classList.remove('visivel');
      }
    });

    // Exibe o card alvo
    const cardAlvo = document.getElementById(mapa.cardId);
    const formAlvo = document.getElementById(mapa.formId);

    if (cardAlvo) {
      cardAlvo.classList.remove('req-card--oculto');
      cardAlvo.classList.add('req-card--ativo');
      cardAlvo.dataset.expanded = 'true'; // S7761
    }
    if (formAlvo) {
      formAlvo.classList.remove('hidden');
      formAlvo.classList.add('visivel');
    }

    setTimeout(() => {
      if (cardAlvo) cardAlvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  function _aplicarEstadoInicialCards() {
    ativarCard('infPessoaisInstituidor');
  }

  // ── Inicialização ─────────────────────────────────────────────────────────

  function _vincularBotoesSalvar() {
    [1, 2, 3, 4, 5].forEach((n) => {
      const btn = document.getElementById(`btnSalvarInstituidor${n}`);
      if (btn) {
        btn.addEventListener('click', () => salvarLocalComFeedback(n));
      }
    });
  }

  // Injeta os botões Parecer/Nota BI/TPM/AATPM na linha de filtros, reutilizando
  // as classes e os handlers do ui-requerentes (visual idêntico).
  function _injetarBotoesDocumento() {
    const fb = document.getElementById('filtrosBtnsInstituidor');
    if (!fb || document.getElementById('inst-docs-grupo')) return;
    const container = fb.parentElement;
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'filtros-e-docs-row';
    container.insertBefore(row, fb);
    row.appendChild(fb);

    const sep = document.createElement('span');
    sep.className = 'filtros-docs-separador';
    sep.setAttribute('aria-hidden', 'true');
    row.appendChild(sep);

    const grupo = document.createElement('div');
    grupo.id = 'inst-docs-grupo';
    grupo.className = 'req-docs-grupo';
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', 'Gerar documentos');

    const docs = [
      { tipo: 'parecer', icone: 'fa-file-word', label: 'Parecer', aria: 'Gerar Parecer em Word' },
      { tipo: 'notabi', icone: 'fa-file-word', label: 'Nota BI', aria: 'Gerar Nota BI em Word' },
      { tipo: 'tpm', icone: 'fa-file-invoice', label: 'TPM', aria: 'Baixar Tabela de Pagamento Mensal' },
      { tipo: 'aatpm', icone: 'fa-file-export', label: 'AATPM', aria: 'Baixar Ato de Autorização de Transferência de PM' },
    ];
    docs.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'req-doc-btn req-doc-btn--' + d.tipo;
      btn.setAttribute('aria-label', d.aria);
      btn.title = d.aria;
      const ic = document.createElement('span');
      ic.className = 'fas ' + d.icone;
      ic.setAttribute('aria-hidden', 'true');
      const lbl = document.createElement('span');
      lbl.className = 'req-doc-btn-label';
      lbl.textContent = d.label;
      btn.appendChild(ic);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        if (globalThis.UIRequerentes?.gerarDocumento) {
          globalThis.UIRequerentes.gerarDocumento(d.tipo);
        } else {
          globalThis.Notificacao?.mostrar?.(
            'Cadastre os requerentes antes de gerar documentos.',
            'aviso',
          );
        }
      });
      grupo.appendChild(btn);
    });
    row.appendChild(grupo);
  }

  function init() {
    renderizarTudo();
    restaurarLocal();
    _atualizarCessacaoInst(); // estado inicial do grupo Óbito / Observação
    _aplicarEstadoInicialCards();
    _vincularBotoesSalvar();
    _injetarBotoesDocumento(); // botões Parecer/Nota BI/TPM/AATPM
    // Garante o preenchimento dos selects de API (OM) após o ciclo de render.
    // Dois disparos cobrem o caso de o APIManager ainda não estar pronto no tick 0.
    setTimeout(atualizarSelectsAPI, 0);
    setTimeout(atualizarSelectsAPI, 400);
  }

  // ── API pública ───────────────────────────────────────────────────────────
  return {
    init,
    renderizarTudo,
    salvarLocal,
    salvarLocalComFeedback,
    restaurarLocal,
    limpar,
    obterEstado,
    ativarCard,
    atualizarSelectsAPI,
  };
})();

// S4165: globalThis — compatível com browser, Worker e SSR
if (typeof globalThis !== 'undefined') {
  globalThis.UIInstituidor = UIInstituidor;
}
