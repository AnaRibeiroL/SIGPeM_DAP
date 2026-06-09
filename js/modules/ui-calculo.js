// ============================================================================
// ── JAVA SCRIPT: MODULO - UI CALCULO E DISTRIBUIÇÃO DA PENSÃO
//    Gerenciamento dinâmico do Cálculo
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const UICalculo = (function () {
  "use strict";

  // ── Constantes CSS ──────────────────────────────────────────────────────
  const CSS = {
    CAMPO: "campo-flutuante",
    CAMPOS_GRID: "campos-grid",
    SUBTITULO: "subtitulo-secao-form",
    GRID_2: "form-grid-2",
    GRID_3: "form-grid-3",
    GRID_4: "form-grid-4",
    GRID_6: "form-grid-6",
    SPAN_FULL: "span-full",
    HIDDEN: "hidden",
    VISIVEL: "visivel",
    CARD_ATIVO: "card-calculo--ativo",
    CARD_OCULTO: "card-calculo--oculto",
  };

  const FORM_IDS = {
    infFuncionais: "informacoesFuncionaisForm",
    calculoPensao: "calculoPensaoForm",
    distribuicaoPensao: "distribuicaoPensaoForm",
  };
  const CARD_IDS = {
    infFuncionais: "cardCalculo1",
    calculoPensao: "cardCalculo2",
    distribuicaoPensao: "cardCalculo3",
  };
  const BTN_IDS = {
    infFuncionais: "toggleInformacoesFuncionaisBtn",
    calculoPensao: "toggleCalculoPensaoBtn",
    distribuicaoPensao: "toggleDistribuicaoPensaoBtn",
  };
  const ICON_IDS = {
    infFuncionais: "toggleInformacoesFuncionaisIcon",
    calculoPensao: "toggleCalculoPensaoIcon",
    distribuicaoPensao: "toggleDistribuicaoPensaoIcon",
  };

  const FILTRO_CARD_MAP = {
    infFuncionais: {
      cardId: CARD_IDS.infFuncionais,
      formId: FORM_IDS.infFuncionais,
      builderFn: null,
    },
    calculoPensao: {
      cardId: CARD_IDS.calculoPensao,
      formId: FORM_IDS.calculoPensao,
      builderFn: null,
    },
    distribuicaoPensao: {
      cardId: CARD_IDS.distribuicaoPensao,
      formId: FORM_IDS.distribuicaoPensao,
      builderFn: null,
    },
  };

  // ── Estado interno ──────────────────────────────────────────────────────
  // AJUSTE 1: Estado completo com TODOS os campos de TODOS os cards
  let _estado = {
    // Card 1
    pgRealCalculo: "",
    postoCalculoProventos: "",
    acordao631: "",
    postoCalculoRBGHI: "",
    acordao2225: "",
    contribuicaoPensaoMil: "",
    postoCalculoPensaoMil: "",
    // Card 2
    postoCalculoPensaoMilCard2: "",
    anoSoldo: "",
    percentualSoldo: "",
    soldoProporcionalCalc: "",
    adicionalTempo: "",
    valorAdcTpSvCalc: "",
    percAdcCompDispMilCalc: "",
    valorAdcCompDispMilCalc: "",
    tipoAdcHabilitacao: "",
    anoHabilitacao: "",
    percAdcHab: "",
    valorAdcHabCalc: "",
    percAdcMilCalc: "",
    valorAdcMilCalc: "",
    percAdcPermanenciaCal: "",
    valorAdcPermanenciaCal: "",
    adcCOrganica: "",
    pgAdcCOrganica: "",
    percAdcCOrganicao: "",
    valorAdcCOrgCalc: "",
    // Card 3
    exEsposaHabilitada: "",
    percentualExEsposa: "",
    cotaIncorporadaExEsposa: "",
    viuvaHabilitada: "",
    cotaIncorporadaViuva: "",
    filhosHabilitaveis: "",
    qtdFilhos: "",
  };

  const _formConstruido = {
    infFuncionais: false,
    calculoPensao: false,
    distribuicaoPensao: false,
  };
  let _filtroAtivo = "infFuncionais";

  // ── Formatação ─────────────────────────────────────────────────────────
  function _parseMoeda(str) {
    if (!str || typeof str !== "string") return 0;
    const n = Number.parseFloat(
      str
        .replaceAll("R$ ", "")
        .replaceAll("R$", "")
        .replaceAll(".", "")
        .replace(",", "."),
    );
    return Number.isNaN(n) ? 0 : n;
  }
  function _fmtMoeda(v) {
    if (Number.isNaN(v) || v == null) return "R$ 0,00";
    return (
      "R$ " +
      v
        .toFixed(2)
        .replace(".", ",")
        .replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    );
  }
  function _fmtPerc(v, dec) {
    const casas = typeof dec === "number" ? dec : 2;
    if (Number.isNaN(v) || v == null) return "0," + "0".repeat(casas) + "%";
    return v.toFixed(casas).replace(".", ",") + "%";
  }
  function _parsePerc(str) {
    if (!str || typeof str !== "string") return 0;
    const n = Number.parseFloat(str.replaceAll("%", "").replace(",", "."));
    return Number.isNaN(n) ? 0 : n;
  }

  // ── Cache de postos ────────────────────────────────────────────────────
  // Usa a fonte única _resolverCache (CacheDados → APIManager.cache → Fallbacks).
  // Sem o fallback, com o cache da API vazio, _posto()/_soldoAnual() retornavam 0
  // e TODOS os cálculos zeravam, embora os selects exibissem opções (que já têm
  // fallback próprio). Alinhado ao padrão do ui-requerentes/ui-instituidor.
  function _postos() {
    return _resolverCache("postos");
  }
  function _posto(sigla) {
    return _postos().find((p) => p.sigla === sigla) || null;
  }
  function _soldoAnual(p, ano) {
    if (!p) return 0;
    let campo = null;
    if (ano === "ano-2024" || ano === "2024") campo = p.soldo2024;
    else if (ano === "ano-2025" || ano === "2025") campo = p.soldo2025;
    else if (ano === "ano-2026" || ano === "2026") campo = p.soldo2026;
    return campo ? _parseMoeda(campo) : 0;
  }
  function _percRaw(p, campo) {
    if (!p) return 0;
    const raw = p[campo];
    if (typeof raw === "number") return raw;
    if (typeof raw === "string") {
      const n = Number.parseFloat(raw.replace("%", "").replace(",", "."));
      return Number.isNaN(n) ? 0 : n;
    }
    return 0;
  }

  // ── Posto da Pensão ────────────────────────────────────────────────────
  function _resolverBase(A, B, C) {
    if (C) {
      if (_estado.acordao2225 === "aplicou") {
        return _estado.acordao631 === "aplicou" ? A : B;
      }
      return C;
    }
    return _estado.acordao631 === "aplicou" ? A : B;
  }

  function _postoPensao() {
    const A = _estado.pgRealCalculo;
    const B = _estado.postoCalculoProventos;
    const C = _estado.postoCalculoRBGHI;
    if (!A) return "Preencha o Posto/Grad. Real";
    if (!B) return "Preencha o Posto/Grad. dos Proventos";
    const base = _resolverBase(A, B, C);
    const contrib = _estado.contribuicaoPensaoMil;
    if (!contrib || contrib === "mesmo-posto") return base;
    const p = _posto(base);
    if (!p) return base;
    if (contrib === "um-posto-acima") return p.umPostoAcima || base;
    if (contrib === "dois-postos-acima") return p.doisPostosAcima || base;
    return base;
  }

  // ── Cálculos ───────────────────────────────────────────────────────────
  function _soldoProp() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return 0;
    const perc = _parsePerc(_estado.percentualSoldo) / 100;
    if (perc <= 0 || perc > 1) return 0;
    const ano = _estado.anoSoldo;
    if (!ano) return 0;
    const p = _posto(pp);
    return p ? _soldoAnual(p, ano) * perc : 0;
  }

  // ADC Comp Disp Mil
  function _percCdm() {
    return _percRaw(_posto(_estado.pgRealCalculo), "adcDispMil");
  }
  function _valCdm() {
    const perc = _percCdm();
    if (!perc) return 0;
    const p = _posto(_estado.pgRealCalculo);
    return p && _estado.anoSoldo
      ? _soldoAnual(p, _estado.anoSoldo) * (perc / 100)
      : 0;
  }

  // ADC TP SV: inteiro, máx 80%, sobre soldoProporcional
  function _valTs() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return 0;
    let perc = _parsePerc(_estado.adicionalTempo) / 100;
    if (perc <= 0) return 0;
    if (perc > 0.8) perc = 0.8;
    return _soldoProp() * perc;
  }

  // ADC Habilitação
  function _percHab() {
    const dados = _resolverCache("adcHabilitacao");
    const cod = _estado.tipoAdcHabilitacao;
    const ano = _estado.anoHabilitacao;
    if (!cod || !ano) return 0;
    const item = dados.find((d) => String(d.cod) === String(cod));
    if (!item) return 0;
    const map = {
      "ano-2019": "percentual2019",
      2019: "percentual2019",
      "ano-2020": "percentual2020",
      2020: "percentual2020",
      "ano-2021": "percentual2021",
      2021: "percentual2021",
      "ano-2022": "percentual2022",
      2022: "percentual2022",
      "ano-2023": "percentual2023",
      2023: "percentual2023",
    };
    return _parsePerc(item[map[ano] || "percentual2023"] || "0%");
  }
  function _valHab() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return 0;
    const perc = _percHab() / 100;
    return perc > 0 ? _soldoProp() * perc : 0;
  }

  // ADC Militar
  function _percMil() {
    return _percRaw(_posto(_estado.pgRealCalculo), "adcMil");
  }
  function _valMil() {
    const p = _percMil();
    return p > 0 ? _soldoProp() * (p / 100) : 0;
  }

  // ADC Permanência
  function _valPerm() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return 0;
    const raw = _estado.percAdcPermanenciaCal;
    if (!raw) return 0;
    const perc = Number.parseFloat(String(raw).replaceAll("%", "").replace(",", ".")) / 100;
    return perc > 0 ? _soldoProp() * perc : 0;
  }

  // ADC Comp Orgânica
  function _valOrg() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return 0;
    const percN = Number.parseFloat(_estado.percAdcCOrganicao || "0");
    if (percN <= 0) return 0;
    // AJUSTE 3: pgAdcCOrganica usa mesma fonte que pgRealCalculo
    const sigla = _estado.pgAdcCOrganica,
      ano = _estado.anoSoldo;
    if (!sigla || !ano) return 0;
    const p = _posto(sigla);
    return p ? _soldoAnual(p, ano) * (percN / 100) : 0;
  }

  // Total bruto
  function _totalBruto() {
    return (
      _soldoProp() +
      Math.max(_valTs(), _valCdm()) +
      _valHab() +
      _valMil() +
      _valPerm() +
      _valOrg()
    );
  }

  // ── Distribuição — sub-funções extraídas para reduzir Complexidade Cognitiva ──
  function _calcPercViuva(viH, fiH, exH, pEx) {
    if (!viH) return 0;
    if (!fiH && exH) return 100 - pEx;
    if (!exH && fiH) return 50;
    if (!exH && !fiH) return 100;
    return (100 - pEx) / 2;
  }

  function _calcPercPorFilho(fiH, exH, viH, pEx, qtdFi) {
    if (!fiH || qtdFi <= 0) return 0;
    if (!exH && !viH) return 100 / qtdFi;
    if (exH && !viH) return (100 - pEx) / qtdFi;
    if (exH && viH) return (100 - pEx) / 2 / qtdFi;
    return 50 / qtdFi;
  }

  function _distribuicao() {
    const total = _totalBruto();
    const exH = _estado.exEsposaHabilitada === "sim";
    const viH = _estado.viuvaHabilitada === "sim";
    const fiH = _estado.filhosHabilitaveis === "sim";

    const pEx    = exH ? _parsePerc(_estado.percentualExEsposa || "0") : 0;
    const cotEx  = exH ? Number.parseInt(_estado.cotaIncorporadaExEsposa || "0", 10) : 0;
    const cotVi  = viH ? Number.parseInt(_estado.cotaIncorporadaViuva || "0", 10) : 0;
    const qtdFi  = fiH ? Math.max(Number.parseInt(_estado.qtdFilhos || "0", 10), 0) : 0;

    const pExFinal    = exH ? pEx : 0;
    const pViFinal    = _calcPercViuva(viH, fiH, exH, pEx);
    const pFiPorFilho = _calcPercPorFilho(fiH, exH, viH, pEx, qtdFi);

    const cotAdcEx = exH ? cotEx * pFiPorFilho : 0;
    const cotAdcVi = viH ? cotVi * pFiPorFilho : 0;

    const somaEx = pExFinal + cotAdcEx;
    const somaVi = pViFinal + cotAdcVi;
    const somaFi = (fiH && qtdFi > 0) ? Math.max(qtdFi - cotEx - cotVi, 0) * pFiPorFilho : 0;

    const totalPerc = somaEx + somaVi + somaFi;
    const valEx     = (somaEx / 100) * total;
    const valVi     = (somaVi / 100) * total;
    const valFi     = (somaFi / 100) * total;
    const totalV    = valEx + valVi + valFi;

    return {
      exEsposa: { hab: exH, percBase: pExFinal, cotaAdc: cotAdcEx, soma: somaEx, valor: valEx },
      viuva:    { hab: viH, percBase: pViFinal, cotaAdc: cotAdcVi, soma: somaVi, valor: valVi },
      filhos:   { hab: fiH, qtd: qtdFi, percFilho: pFiPorFilho, soma: somaFi, valor: valFi },
      totalPerc, total, totalValor: totalV,
      excede100: totalPerc > 100.005,
      excedeTotal: totalV > total + 0.01,
    };
  }

  // ── Helpers DOM ────────────────────────────────────────────────────────
  function _wrapper(extraClasses) {
    const d = document.createElement("div");
    d.className = [CSS.CAMPO].concat(extraClasses || []).join(" ");
    return d;
  }
  function _label(id, text) {
    const l = document.createElement("label");
    l.htmlFor = id;
    l.textContent = text;
    return l;
  }
  function _hint(text) {
    const s = document.createElement("small");
    s.className = "campo-hint";
    s.textContent = text;
    return s;
  }

  function _criarInput(id, label, attrs, extraClasses) {
    attrs = attrs || {};
    const w = _wrapper(extraClasses);
    const inp = document.createElement("input");
    inp.type = attrs.type || "text";
    inp.id = id;
    inp.name = id;
    inp.placeholder = attrs.placeholder || " ";
    inp.autocomplete = "off";
    if (attrs.maxlength) inp.maxLength = attrs.maxlength;
    if (attrs.required) inp.required = true;
    if (attrs.readonly) {
      inp.readOnly = true;
      inp.setAttribute("aria-readonly", "true");
      inp.tabIndex = -1;
    }
    if (_estado[id]) inp.value = _estado[id];
    if (!attrs.readonly)
      inp.addEventListener("input", (e) => _setState(id, e.target.value));
    w.appendChild(inp);
    w.appendChild(_label(id, label));
    if (attrs.hint) w.appendChild(_hint(attrs.hint));
    return w;
  }

  function _criarSelect(id, label, opcoes, attrs, extraClasses) {
    attrs = attrs || {};
    const w = _wrapper(extraClasses);
    const sel = document.createElement("select");
    sel.id = id;
    sel.name = id;
    sel.autocomplete = "off";
    if (attrs.required) sel.required = true;
    const ph = document.createElement("option");
    ph.value = "";
    ph.textContent = "";
    sel.appendChild(ph);
    const salvo = _estado[id] || "";
    (opcoes || []).forEach(({ value, label: lbl }) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = lbl;
      if (value && value === salvo) opt.selected = true;
      sel.appendChild(opt);
    });
    if (!salvo) sel.selectedIndex = 0;
    sel.addEventListener("change", (e) => _setState(id, e.target.value));
    w.appendChild(sel);
    w.appendChild(_label(id, label));
    if (attrs.hint) w.appendChild(_hint(attrs.hint));
    return w;
  }

  function _row(cls, children) {
    const d = document.createElement("div");
    d.className = cls;
    (children || []).forEach((c) => {
      if (c) d.appendChild(c);
    });
    return d;
  }
  function _h4(icon, text) {
    const h = document.createElement("h4");
    h.className = CSS.SUBTITULO;
    const sp = document.createElement("span");
    sp.className = "fas " + icon;
    sp.setAttribute("aria-hidden", "true");
    h.appendChild(sp);
    const t = document.createElement("span");
    t.textContent = " " + text;
    h.appendChild(t);
    return h;
  }
  function _numerics(from, to) {
    const o = [];
    for (let i = from; i <= to; i++)
      o.push({ value: String(i), label: String(i) });
    return o;
  }

  // AJUSTE 3 v2: _selectPosto usa a mesma lógica de APIManager.UI.renderPostos:
  //   postos ordenados com separador de categoria POSTOS / GRADUAÇÕES.
  //   Isso garante que pgAdcCOrganica (e todos os selects de posto) se alimentem
  //   da mesma fonte e com o mesmo agrupamento visual que os demais campos do sistema.
  function _selectPosto(id, lbl, extra) {
    const w = _wrapper(extra || []);
    const sel = document.createElement("select");
    sel.id = id;
    sel.name = id;
    sel.autocomplete = "off";
    sel.required = true;

    const ph = document.createElement("option");
    ph.value = "";
    ph.textContent = "";
    sel.appendChild(ph);

    const salvo = _estado[id] || "";

    // S1481/S1854: GRAD_CONST removido — nunca utilizado (ordenação usa só POSTOS_CONST)
    const POSTOS_CONST = "POSTOS";

    const postosRaw = _postos().length
      ? _postos()
      : (globalThis.APIManager?.Fallbacks?.postos?.() ?? []);

    const dados = [...postosRaw].sort((a, b) => {
      if (a.categoria === POSTOS_CONST && b.categoria !== POSTOS_CONST) return -1;
      if (a.categoria !== POSTOS_CONST && b.categoria === POSTOS_CONST) return 1;
      return a.sigla.localeCompare(b.sigla);
    });

    let lastCategory = "";
    dados.forEach((item) => {
      if (item.categoria !== lastCategory) {
        if (lastCategory !== "") {
          const sep = document.createElement("option");
          sep.disabled = true;
          sep.textContent = "─────────────────────";
          sel.appendChild(sep);
        }
        const catHeader = document.createElement("option");
        catHeader.disabled = true;
        catHeader.style.fontWeight = "bold";
        catHeader.textContent = "▼ " + item.categoria;
        sel.appendChild(catHeader);
        lastCategory = item.categoria;
      }
      const opt = document.createElement("option");
      opt.value = item.sigla;
      opt.textContent = item.sigla;
      if (item.sigla && item.sigla === salvo) opt.selected = true;
      sel.appendChild(opt);
    });

    if (!salvo) sel.selectedIndex = 0;
    sel.addEventListener("change", (e) => _setState(id, e.target.value));

    w.appendChild(sel);
    w.appendChild(_label(id, lbl));
    return w;
  }

  // ── Máscara percentual com 2 casas decimais e limite 100,00% ───────────
  function _mascaraPerc2dec(input, maxVal) {
    const limite = typeof maxVal === "number" ? maxVal : 100;
    input.addEventListener("input", function () {
      const val = this.value.replace(/[^\d]/g, "");
      if (!val) { this.value = ""; return; }
      let num = Number.parseFloat(val) / 100;
      if (Number.isNaN(num)) { this.value = ""; return; }
      if (num > limite) num = limite;
      this.value = num.toFixed(2).replace(".", ",") + "%";
      const pos = this.value.length - 1;
      // S2486: sem try/catch vazio — verificação de suporte antes da chamada
      if (typeof this.setSelectionRange === "function") this.setSelectionRange(pos, pos);
      _setState(this.id, this.value);
    });
  }

  // Máscara percentual inteiro (sem decimais), com limite máx
  // S7760: default parameter em vez de reassignment
  function _mascaraPercInt(input, max = 100) {
    const limite = max;
    input.addEventListener("input", function () {
      const val = this.value.replace(/[^\d]/g, "");
      if (!val) { this.value = ""; return; }
      let n = Number.parseInt(val, 10);
      if (Number.isNaN(n)) { this.value = ""; return; }
      if (n > limite) n = limite;
      this.value = n + "%";
      // S2486: verificação de suporte em vez de try/catch
      if (typeof this.setSelectionRange === "function") {
        this.setSelectionRange(this.value.length - 1, this.value.length - 1);
      }
      _setState(this.id, this.value);
    });
  }

  // ── Opções de selects dinâmicos ───────────────────────────────────────
  // Fonte única: CacheDados → APIManager.cache → APIManager.Fallbacks.
  // O fallback é essencial: o formulário é construído antes de a API resolver,
  // então sem ele os cálculos dependentes de postos/adcHabilitacao etc. zeram.
  function _resolverCache(chave) {
    const c1 = globalThis.CacheDados?.[chave];
    if (Array.isArray(c1) && c1.length) return c1;
    const c2 = globalThis.APIManager?.cache?.[chave];
    if (Array.isArray(c2) && c2.length) return c2;
    const fb = globalThis.APIManager?.Fallbacks?.[chave];
    if (typeof fb === "function") {
      const arr = fb();
      if (Array.isArray(arr) && arr.length) return arr;
    }
    return [];
  }

  function _opcoesHab() {
    const d = _resolverCache("adcHabilitacao");
    if (d.length) return d.map((i) => ({ value: i.cod, label: i.descricao }));
    return [
      { value: "000", label: "Sem Curso" },
      { value: "901", label: "Altos Estudos — Cat. I" },
      { value: "902", label: "Altos Estudos — Cat. II" },
      { value: "903", label: "Aperfeiçoamento" },
      { value: "904", label: "Especialização" },
      { value: "905", label: "Formação" },
    ];
  }

  function _opcoesPerm() {
    const d = _resolverCache("adcPermanencia");
    if (d.length) {
      return d.map((i) => {
        const raw = i.percetual || "0%";
        const num = Number.parseInt(String(raw).replaceAll("%", "").replace(",", "."), 10);
        const formatted = (Number.isNaN(num) ? 0 : num) + "%";
        return { value: formatted, label: formatted };
      });
    }
    return ["0%", "5%", "10%", "15%", "20%", "25%"].map((v) => ({ value: v, label: v }));
  }

  function _opcoesOrg() {
    const d = _resolverCache("adcCOrganica");
    if (d.length) return d.map((i) => ({ value: i.cod, label: i.descricao }));
    return [
      { value: "0", label: "Sem Atividade de Compensação Orgânica" },
      { value: "1", label: "Raios-X" },
      { value: "2", label: "Paraquedismo" },
      { value: "3", label: "Tripulante Orgânico (Voo em aeronave militar)" },
      { value: "4", label: "Imersão a bordo de submarino" },
      { value: "5", label: "Mergulho com escafandro" },
      { value: "6", label: "Controle de Trafego Aéreo" },
      { value: "7", label: "Horas de Voo" },
      { value: "8", label: "Paraquedismo (Lei nº 1316/69)" },
    ];
  }
  function _opcoesPercOrg() {
    const o = [{ value: "0", label: "0%" }];
    for (let i = 1; i <= 20; i++) o.push({ value: String(i), label: i + "%" });
    return o;
  }

  // ── Construtores de formulário ─────────────────────────────────────────

  function _buildCard1(grid) {
    grid.appendChild(_h4("fa-user-tie", "Posto / Graduação e Acórdãos"));
    grid.appendChild(
      _row(CSS.GRID_6, [
        _selectPosto("pgRealCalculo", "Posto/Grad. Real"),
        _selectPosto("postoCalculoProventos", "Posto/Grad. Proventos"),
        _criarSelect(
          "acordao631",
          "Acórdão nº 631/2020",
          [
            { value: "nao-possui-pps", label: "Não possui PPS" },
            { value: "aplicou", label: "Aplicado" },
            { value: "nao-aplicou", label: "Não aplicado" },
          ],
          { required: true },
          [],
        ),
        _criarSelect(
          "contribuicaoPensaoMil",
          "Contribuição Pensão Mil",
          [
            { value: "mesmo-posto", label: "mesmo Posto" },
            { value: "um-posto-acima", label: "um Posto Acima" },
            { value: "dois-postos-acima", label: "dois Postos Acima" },
          ],
          { required: true },
          [],
        ),
        _selectPosto("postoCalculoRBGHI", "Posto/Grad. RBGHI"),
        _criarSelect(
          "acordao2225",
          "Acórdão nº 2.225/2019",
          [
            { value: "aplicou", label: "Aplicado" },
            { value: "nao-aplicou", label: "Não aplicado" },
          ],
          { required: true },
          [],
        ),
      ]),
    );
    grid.appendChild(
      _h4("fa-medal", "Posto/Graduação da Pensão Militar (automatizado)"),
    );
    grid.appendChild(
      _row(CSS.GRID_2, [
        _criarInput(
          "postoCalculoPensaoMil",
          "Posto/Grad. da Pensão Militar",
          { readonly: true, hint: "Calculado automaticamente." },
          [CSS.SPAN_FULL],
        ),
      ]),
    );
  }

  function _buildCard2(grid) {
    // Linha 1 — Parâmetros
    grid.appendChild(_h4("fa-calculator", "Parâmetros do Cálculo da Pensão"));
    grid.appendChild(
      _row(CSS.GRID_4, [
        _criarInput("postoCalculoPensaoMilCard2", "Posto/Grad. da Pensão", {
          readonly: true,
          hint: "Replicado do Passo 1.",
        }),
        _criarSelect(
          "anoSoldo",
          "Ano de Referência do Soldo",
          [
            { value: "ano-2024", label: "2024" },
            { value: "ano-2025", label: "2025" },
            { value: "ano-2026", label: "2026" },
          ],
          { required: true },
          [],
        ),
        // AJUSTE 4: limite máximo 100,00% para percentualSoldo
        _criarInput("percentualSoldo", "Proporcional Soldo (%)", {
          maxlength: 10,
          placeholder: "100,00%",
          hint: "Ex: 100,00% (máx 100,00%)",
        }),
        _criarInput("soldoProporcionalCalc", "Soldo Proporcional (R$)", {
          readonly: true,
          hint: "Calculado automaticamente.",
        }),
      ]),
    );

    // Linha 2 — ADC TS e CDM
    grid.appendChild(_h4("fa-percentage", "Adicionais Tempo de Serviço e Comp. Disponibilidade Militar"));
    const notaEl = document.createElement("p");
    notaEl.style.cssText =
      "margin:0 0 8px;font-size:0.75rem;color:var(--color-text-secondary);font-style:italic;";
    notaEl.textContent =
      "⚠ O adicional de MAIOR valor entre ADC TS e ADC CDM é somado ao total (★).";
    grid.appendChild(notaEl);
    grid.appendChild(
      _row(CSS.GRID_4, [
        _criarInput("adicionalTempo", "(%) Adc Tempo de Serviço", {
          maxlength: 4,
          placeholder: "40%",
          hint: "Inteiro, máx 80%.",
        }),
        _criarInput("valorAdcTpSvCalc", "(R$) Adc Tempo de Serviço", {
          readonly: true,
          hint: "Calculado automaticamente.",
        }),
        _criarInput("percAdcCompDispMilCalc", "(%) Adc Comp Disp Mil", {
          readonly: true,
          hint: "Col. J — preenchido pelo posto real.",
        }),
        _criarInput("valorAdcCompDispMilCalc", "(R$) Adc Comp Disp Mil", {
          readonly: true,
          hint: "Calculado automaticamente.",
        }),
      ]),
    );

    // Linha 3 — ADC Habilitação
    grid.appendChild(_h4("fa-graduation-cap", "Adicional de Habilitação"));
    grid.appendChild(
      _row(CSS.GRID_4, [
        _criarSelect(
          "tipoAdcHabilitacao",
          "Categoria do Curso",
          _opcoesHab(),
          { required: false },
          [],
        ),
        _criarSelect(
          "anoHabilitacao",
          "Ano Ref. Adc Hab",
          [
            { value: "ano-2019", label: "2019" },
            { value: "ano-2020", label: "2020" },
            { value: "ano-2021", label: "2021" },
            { value: "ano-2022", label: "2022" },
            { value: "ano-2023", label: "2023" },
          ],
          { required: false },
          [],
        ),
        _criarInput("percAdcHab", "(%) Adc Habilitação", {
          readonly: true,
          hint: "Preenchido automaticamente.",
        }),
        _criarInput("valorAdcHabCalc", "(R$) Adc Habilitação", {
          readonly: true,
          hint: "% Hab × Soldo Proporcional.",
        }),
      ]),
    );

    // Linha 4 — ADC Militar e Permanência
    grid.appendChild(_h4("fa-medal", "Adicionais Militar e Permanência"));
    grid.appendChild(
      _row(CSS.GRID_4, [
        _criarInput("percAdcMilCalc", "(%) Adc Militar", {
          readonly: true,
          hint: "Col. K — preenchido pelo posto real.",
        }),
        _criarInput("valorAdcMilCalc", "(R$) Adc Militar", {
          readonly: true,
          hint: "% Mil × Soldo Proporcional.",
        }),
        // AJUSTE 2: percAdcPermanenciaCal como inteiro (valor numérico, label com %)
        _criarSelect(
          "percAdcPermanenciaCal",
          "(%) Adc de Permanência",
          _opcoesPerm(),
          {
            required: false,
            hint: "Selecione o percentual.",
          },
          [],
        ),
        _criarInput("valorAdcPermanenciaCal", "(R$) Adc Permanência", {
          readonly: true,
          hint: "% Perm × Soldo Proporcional.",
        }),
      ]),
    );

    // Linha 5 — ADC Compensação Orgânica
    grid.appendChild(_h4("fa-cogs", "Adicional Compensação Orgânica"));
    grid.appendChild(
      _row(CSS.GRID_4, [
        _criarSelect(
          "adcCOrganica",
          "Tipo Atividade Comp Orgânica",
          _opcoesOrg(),
          { required: false },
          [],
        ),
        // AJUSTE 3: pgAdcCOrganica usa mesma fonte de postos que pgRealCalculo
        _selectPosto("pgAdcCOrganica", "Posto/Grad. Adc Comp Orgânica"),
        _criarSelect(
          "percAdcCOrganicao",
          "(%) Adc Comp Orgânica",
          _opcoesPercOrg(),
          { required: false },
          [],
        ),
        _criarInput("valorAdcCOrgCalc", "(R$) Comp Orgânica", {
          readonly: true,
          hint: "% COrgânica × Soldo do Posto COrgânica.",
        }),
      ]),
    );

    // Contracheque
    grid.appendChild(
      _h4(
        "fa-file-invoice-dollar",
        "Simulador do Contracheque da Pensão Militar",
      ),
    );
    const ccW = document.createElement("div");
    ccW.id = "contrachequeConteudo";
    ccW.className = "contracheque-container";
    ccW.setAttribute("aria-live", "polite");
    ccW.setAttribute("role", "region");
    ccW.setAttribute("aria-label", "Simulador de contracheque");
    ccW.innerHTML = _htmlCcVazio();
    grid.appendChild(ccW);
  }

  function _buildCard3(grid) {
    grid.appendChild(_h4("fa-users", "Habilitação dos Beneficiários"));
    grid.appendChild(
      _row(CSS.GRID_3, [
        _criarSelect(
          "exEsposaHabilitada",
          "Ex-Esposa Pensionada",
          [
            { value: "sim", label: "Sim" },
            { value: "nao", label: "Não" },
          ],
          { required: false },
          [],
        ),
        // AJUSTE 4: limite máximo 100,00% para percentualExEsposa
        _criarInput("percentualExEsposa", "% Estabelecido (Ex-Esposa)", {
          maxlength: 10,
          placeholder: "0,00%",
          hint: "Percentual judicial (máx 100,00%).",
        }),
        _criarSelect(
          "cotaIncorporadaExEsposa",
          "Filhos Adc Ex-Esposa",
          _numerics(0, 10),
          { required: false },
          [],
        ),
      ]),
    );
    grid.appendChild(
      _row(CSS.GRID_2, [
        _criarSelect(
          "viuvaHabilitada",
          "Viúva",
          [
            { value: "sim", label: "Sim" },
            { value: "nao", label: "Não" },
          ],
          { required: false },
          [],
        ),
        _criarSelect(
          "cotaIncorporadaViuva",
          "Filhos Adc Viúva",
          _numerics(0, 15),
          { required: false },
          [],
        ),
      ]),
    );
    grid.appendChild(
      _row(CSS.GRID_2, [
        _criarSelect(
          "filhosHabilitaveis",
          "Filhos Habilitáveis",
          [
            { value: "sim", label: "Sim" },
            { value: "nao", label: "Não" },
          ],
          { required: false },
          [],
        ),
        _criarSelect(
          "qtdFilhos",
          "QTD Filhos Hab",
          _numerics(0, 20),
          { required: false },
          [],
        ),
      ]),
    );
    grid.appendChild(_h4("fa-table", "Cálculo da Divisão da Pensão Militar"));
    const tw = document.createElement("div");
    tw.id = "tabelaDistribuicaoConteudo";
    tw.className = "distribuicao-container";
    tw.setAttribute("aria-live", "polite");
    tw.setAttribute("role", "region");
    tw.setAttribute("aria-label", "Tabela de distribuição das cotas");
    tw.innerHTML = _htmlDistVazia();
    grid.appendChild(tw);
  }

  // ── HTML dos placeholders ──────────────────────────────────────────────
  function _htmlCcVazio() {
    return `<div class="contracheque-placeholder">
      <span class="fas fa-info-circle" aria-hidden="true"></span>
      <p>Preencha os campos acima para visualizar o contracheque da pensão militar.</p>
    </div>`;
  }
  function _htmlDistVazia() {
    return `<div class="distribuicao-placeholder">
      <span class="fas fa-users" aria-hidden="true"></span>
      <p>Selecione os beneficiários acima para calcular a distribuição das cotas.</p>
    </div>`;
  }

  // ── Data e hora formatada ──────────────────────────────────────────────
  // AJUSTE 9: helper para data/hora do cálculo
  function _dataHoraCalculo() {
    const agora = new Date();
    const dia = String(agora.getDate()).padStart(2, "0");
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const ano = agora.getFullYear();
    const hora = String(agora.getHours()).padStart(2, "0");
    const min = String(agora.getMinutes()).padStart(2, "0");
    const seg = String(agora.getSeconds()).padStart(2, "0");
    return `${dia}/${mes}/${ano} às ${hora}:${min}:${seg}`;
  }

  // ── Render contracheque ────────────────────────────────────────────────
  // AJUSTES 6, 8, 9, 10: sem colunas Despesas/Líquido, borda secondary,
  //                        data/hora e botão imprimir
  function _renderCC() {
    const pp = _postoPensao();
    if (pp.startsWith("Preencha")) return _htmlCcVazio();
    const anoLabel =
      { "ano-2024": "2024", "ano-2025": "2025", "ano-2026": "2026" }[
        _estado.anoSoldo
      ] || "—";
    const sp = _soldoProp(),
      ts = _valTs(),
      cdm = _valCdm(),
      hab = _valHab();
    const mil = _valMil(),
      perm = _valPerm(),
      org = _valOrg();
    const maiorTsCdm = Math.max(ts, cdm);
    const total = sp + maiorTsCdm + hab + mil + perm + org;
    const pCdm = _percCdm(),
      pMil = _percMil(),
      pH = _percHab();
    const _estadoInst = globalThis.UIInstituidor?.obterEstado?.();
    const nomeOM   = _estadoInst?.svpInst  || "—";
    const nomeInst = _estadoInst?.nomeInst || "—";

    const linhas = [];
    if (sp > 0)
      linhas.push({
        cod: "NR0001",
        desc: "SOLDO",
        info: _estado.percentualSoldo || "—",
        val: sp,
      });
    if (hab > 0)
      linhas.push({
        cod: "NR0003",
        desc: "ADICIONAL DE HABILITACAO",
        info: _fmtPerc(pH, 0),
        val: hab,
      });
    if (mil > 0)
      linhas.push({
        cod: "NR0014",
        desc: "ADICIONAL MILITAR",
        info: _fmtPerc(pMil, 0),
        val: mil,
      });
    if (ts >= cdm && ts > 0)
      linhas.push({
        cod: "NR0007",
        desc: "ADC TEMPO DE SERVICO ★",
        info: _estado.adicionalTempo || "—",
        val: ts,
      });
    else if (cdm > ts && cdm > 0)
      linhas.push({
        cod: "NR0170",
        desc: "AD C DISP MIL ★",
        info: _fmtPerc(pCdm, 0),
        val: cdm,
      });
    if (perm > 0)
      linhas.push({
        cod: "NR0180",
        desc: "ADICIONAL DE PERMANENCIA",
        // percAdcPermanenciaCal já contém "%" (ex: "10%") — exibe diretamente
        info: _estado.percAdcPermanenciaCal || "—",
        val: perm,
      });
    if (org > 0)
      linhas.push({
        cod: "NR0185",
        desc: "COMP ORGANICA",
        info: (_estado.percAdcCOrganicao || "0") + "%",
        val: org,
      });
    if (!linhas.length) return _htmlCcVazio();

    // AJUSTE 6: Apenas 4 colunas — sem Despesas e Líquido
    const rows = linhas
      .map(
        (l) => `<tr class="cc-linha-rendimento">
      <td class="cc-td cc-td-cod">${l.cod}</td>
      <td class="cc-td cc-td-desc">${l.desc}</td>
      <td class="cc-td cc-td-info">${l.info}</td>
      <td class="cc-td cc-td-val">${_fmtMoeda(l.val)}</td>
    </tr>`,
      )
      .join("");

    // AJUSTE 9: data e hora do cálculo
    const dataHora = _dataHoraCalculo();

    // AJUSTE 8: borda usando --color-secondary
    // AJUSTE 10: botão imprimir
    return `<div class="contracheque-wrap" role="region" id="contrachequeImpressao" style="border:1.5px solid var(--color-secondary);border-radius:var(--border-radius-md,8px);overflow:hidden;">
  <!-- Barra de ações — fora da área de impressão via .no-print -->
  <div class="no-print" style="display:flex;justify-content:flex-end;gap:8px;padding:8px 12px;background:var(--color-background-secondary,#f8f9fc);border-bottom:1px solid var(--color-border-tertiary);">
    <button type="button"
            onclick="UICalculo.imprimirContracheque()"
            style="display:inline-flex;align-items:center;gap:6px;padding:6px 16px;background:var(--color-primary,#1e5fa8);color:#fff;border:none;border-radius:6px;font-size:0.8125rem;font-weight:500;cursor:pointer;transition:background 0.2s;"
            title="Baixar o contracheque em PDF">
      <span class="fas fa-file-pdf" aria-hidden="true"></span> Imprimir / PDF
    </button>
  </div>
  <div class="cc-cabecalho">
    <div class="cc-titulo-area">
      <div class="cc-org">MINISTÉRIO DA DEFESA</div>
      <div class="cc-org">EXÉRCITO BRASILEIRO</div>
      <div class="cc-doc-titulo">SIMULAÇÃO DO CÁLCULO DA PENSÃO</div>
    </div>
    <div class="cc-periodo-area">
      <div class="cc-periodo-label">PERÍODO</div>
      <div class="cc-periodo-val">ANO BASE ${anoLabel}</div>
    </div>
  </div>
  <table class="cc-tabela-info" role="presentation"><tbody>
    <tr><td class="cc-info-label">INSTITUIDOR DA PENSÃO</td><td class="cc-info-val cc-info-nome" colspan="3">${nomeInst}</td></tr>
    <tr><td class="cc-info-label">P/G REAL</td><td class="cc-info-val">${_estado.pgRealCalculo || '—'}</td></tr>
    <tr><td class="cc-info-label">P/G DA PENSÃO</td><td class="cc-info-val" colspan="8">${pp}</td></tr>
  </tbody></table>
  <!-- AJUSTE 6: Tabela com apenas 4 colunas (sem Despesas e Líquido) -->
  <table class="cc-tabela-rendimentos" aria-label="Rendimentos da pensão">
    <thead><tr class="cc-thead-tr">
      <th class="cc-th cc-td-cod">Código</th>
      <th class="cc-th cc-td-desc">Descrição</th>
      <th class="cc-th cc-td-info">Percentual</th>
      <th class="cc-th cc-td-val">Receitas (R$)</th>
    </tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr class="cc-tfoot-tr">
      <td class="cc-td cc-td-total" colspan="3">TOTAL BRUTO</td>
      <td class="cc-td cc-td-val cc-td-total-val">${_fmtMoeda(total)}</td>
    </tr></tfoot>
  </table>
  <!-- AJUSTE 9: Data e hora do cálculo no rodapé -->
  <div class="cc-rodape" style="justify-content:space-between;">
    <div style="display:flex;align-items:center;gap:8px;">
      <span class="fas fa-info-circle" aria-hidden="true"></span>
      <span>★ Adotado o adicional mais vantajoso entre ACDM e ATS — vedada a cumulação. Simulação SIGPeM-EB.</span>
    </div>
    <div style="display:flex;align-items:center;gap:6px;font-size:0.6875rem;color:var(--color-text-secondary);white-space:nowrap;">
      <span class="fas fa-clock" aria-hidden="true" style="color:var(--color-text-tertiary);"></span>
      <span>Calculado em: <strong>${dataHora}</strong></span>
    </div>
  </div>
</div>`;
  }

  // ── Render tabela de distribuição ──────────────────────────────────────
  // AJUSTE 7: cor branca para o total geral dos percentuais
  function _renderDist() {
    const d = _distribuicao();
    const nenhum = !d.exEsposa.hab && !d.viuva.hab && !d.filhos.hab;
    if (nenhum || d.total === 0) return _htmlDistVazia();

    const VERDE = "var(--color-success,#0f6e56)";
    const AZUL = "var(--color-primary,#1e5fa8)";
    const VERM = "var(--color-error,#dc2626)";

    function _bRow(nome, percBase, cotaAdc, soma, valor, bg) {
      const somaFmt = _fmtPerc(soma, 2);
      const valorFmt = _fmtMoeda(valor);
      return `
      <tr style="background:${bg};">
        <td class="dist-td dist-td-bene">${nome}</td>
        <td class="dist-td dist-td-perc">${_fmtPerc(percBase, 2)}</td>
        <td class="dist-td dist-td-perc">${_fmtPerc(cotaAdc, 2)}</td>
        <td class="dist-td dist-td-perc dist-td-soma" style="color:${AZUL};font-weight:600;">${somaFmt}</td>
        <td class="dist-td dist-td-valor" style="color:${VERDE};font-weight:600;">${valorFmt}</td>
      </tr>`;
    }

    let rows = "";
    if (d.exEsposa.hab)
      rows += _bRow(
        "Ex-Esposa Pensionada",
        d.exEsposa.percBase,
        d.exEsposa.cotaAdc,
        d.exEsposa.soma,
        d.exEsposa.valor,
        "#fff8e6",
      );
    if (d.viuva.hab)
      rows += _bRow(
        "Viúva",
        d.viuva.percBase,
        d.viuva.cotaAdc,
        d.viuva.soma,
        d.viuva.valor,
        "#eaf2fb",
      );
    if (d.filhos.hab && d.filhos.qtd > 0)
      rows += _bRow(
        `Filhos Habilitáveis (${d.filhos.qtd})`,
        d.filhos.percFilho,
        0,
        d.filhos.soma,
        d.filhos.valor,
        "#eafaf1",
      );

    // AJUSTE 7: cor BRANCA (#ffffff) para total percentual no rodapé
    const pStyle = d.excede100
      ? `color:#ffffff;font-weight:700;background:${VERM};`
      : `color:#ffffff;font-weight:700;`;
    const vStyle = d.excedeTotal
      ? `color:#ffffff;font-weight:700;background:${VERM};`
      : `color:#ffffff;font-weight:700;`;
    const pExtra = d.excede100 ? " ⚠ EXCEDE 100%" : "";
    const vExtra = d.excedeTotal ? " ⚠ EXCEDE TOTAL" : "";

    return `
<div class="distribuicao-wrap" role="region" aria-label="Distribuição das cotas da pensão">

  <!-- Cabeçalho moderno -->
  <div style="background:linear-gradient(135deg,#1e5fa8 0%,#2d7dd2 100%);padding:14px 20px;display:flex;align-items:center;gap:12px;">
    <span class="fas fa-chart-pie" aria-hidden="true" style="color:#fff;font-size:1.25rem;"></span>
    <span style="color:#fff;font-size:0.9375rem;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;">
      Distribuição das Cotas da Pensão Militar
    </span>
    <span style="margin-left:auto;background:rgba(255,255,255,.2);color:#fff;font-size:0.75rem;padding:3px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.35);">
      Total Bruto: ${_fmtMoeda(d.total)}
    </span>
  </div>

  <!-- Tabela -->
  <div style="overflow-x:auto;">
  <table class="dist-tabela" style="width:100%;border-collapse:collapse;" aria-label="Divisão por beneficiário">
    <thead>
      <tr style="background:#f0f4fb;">
        <th class="dist-th dist-td-bene" style="text-align:left;padding:10px 14px;font-size:0.75rem;font-weight:600;color:#3a4a6b;text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid #1e5fa8;">Beneficiário</th>
        <th class="dist-th dist-td-perc" style="text-align:center;padding:10px 14px;font-size:0.75rem;font-weight:600;color:#3a4a6b;text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid #1e5fa8;">% Percentuais</th>
        <th class="dist-th dist-td-perc" style="text-align:center;padding:10px 14px;font-size:0.75rem;font-weight:600;color:#3a4a6b;text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid #1e5fa8;">% Cota Filhos Adc</th>
        <th class="dist-th dist-td-perc" style="text-align:center;padding:10px 14px;font-size:0.75rem;font-weight:600;color:#3a4a6b;text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid #1e5fa8;">Soma dos %</th>
        <th class="dist-th dist-td-valor" style="text-align:right;padding:10px 14px;font-size:0.75rem;font-weight:600;color:#3a4a6b;text-transform:uppercase;letter-spacing:0.4px;border-bottom:2px solid #1e5fa8;">R$ Valor</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
    <tfoot>
      <!-- AJUSTE 7: cor branca para percentual total -->
      <tr style="background:#1e5fa8;">
        <td colspan="3" style="padding:12px 14px;color:#ffffff;font-weight:700;font-size:0.875rem;text-transform:uppercase;letter-spacing:0.4px;text-align:center;">R$ TOTAL PENSÃO</td>
        <td style="padding:12px 14px;text-align:center;${pStyle}">${_fmtPerc(d.totalPerc, 2)}${pExtra}</td>
        <td style="padding:12px 14px;text-align:right;${vStyle}">${_fmtMoeda(d.totalValor)}${vExtra}</td>
      </tr>
    </tfoot>
  </table>
  </div>

  <!-- Rodapé -->
  <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:#f8f9fc;border-top:1px solid #e0e8f4;font-size:0.6875rem;color:#6b7a99;font-style:italic;">
    <span class="fas fa-info-circle" aria-hidden="true" style="color:#d68910;"></span>
    <span>Distribuição calculada com base nos dados informados. Verifique com o setor jurídico.</span>
    ${d.excede100 || d.excedeTotal ? `<span style="margin-left:auto;color:${VERM};font-weight:600;font-style:normal;">⚠ Divisão incorreta — revise os percentuais.</span>` : ""}
  </div>
</div>`;
  }

  // ── Recalcular ──────────────────────────────────────────────────────────
  function _recalcular() {
    const pp = _postoPensao();

    // Posto da pensão nos dois cards
    ["postoCalculoPensaoMil", "postoCalculoPensaoMilCard2"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = pp;
      }
      _estado[id] = pp;
    });

    // Soldo proporcional
    const sp = _soldoProp();
    _setReadonly("soldoProporcionalCalc", _fmtMoeda(sp));

    // ADC CDM
    const pCdm = _percCdm(),
      vCdm = _valCdm();
    _setReadonly("percAdcCompDispMilCalc", _fmtPerc(pCdm, 0));
    _setReadonly("valorAdcCompDispMilCalc", _fmtMoeda(vCdm));

    // ADC TS
    const vTs = _valTs();
    _setReadonly("valorAdcTpSvCalc", _fmtMoeda(vTs));

    // Destaca o maior entre TS e CDM
    const COR_MAIOR = "var(--color-primary,#1e5fa8)";
    const elTs = document.getElementById("valorAdcTpSvCalc");
    const elCdm = document.getElementById("valorAdcCompDispMilCalc");
    const elPCdm = document.getElementById("percAdcCompDispMilCalc");
    if (elTs && elCdm) {
      if (vTs >= vCdm) {
        elTs.style.color = COR_MAIOR;
        elTs.style.fontWeight = "700";
        elCdm.style.color = "";
        elCdm.style.fontWeight = "";
        if (elPCdm) {
          elPCdm.style.color = "";
          elPCdm.style.fontWeight = "";
        }
      } else {
        elCdm.style.color = COR_MAIOR;
        elCdm.style.fontWeight = "700";
        if (elPCdm) {
          elPCdm.style.color = COR_MAIOR;
          elPCdm.style.fontWeight = "700";
        }
        elTs.style.color = "";
        elTs.style.fontWeight = "";
      }
    }

    // ADC Habilitação
    const pH = _percHab();
    _setReadonly("percAdcHab", _fmtPerc(pH, 0));
    _setReadonly("valorAdcHabCalc", _fmtMoeda(_valHab()));

    // ADC Militar
    const pMil = _percMil();
    _setReadonly("percAdcMilCalc", _fmtPerc(pMil, 0));
    _setReadonly("valorAdcMilCalc", _fmtMoeda(_valMil()));

    // ADC Permanência
    _setReadonly("valorAdcPermanenciaCal", _fmtMoeda(_valPerm()));

    // ADC Comp Orgânica
    _setReadonly("valorAdcCOrgCalc", _fmtMoeda(_valOrg()));

    // Contracheque
    const ccEl = document.getElementById("contrachequeConteudo");
    if (ccEl) ccEl.innerHTML = _renderCC();

    // Tabela distribuição
    const distEl = document.getElementById("tabelaDistribuicaoConteudo");
    if (distEl) distEl.innerHTML = _renderDist();

    salvarLocal();
  }

  function _setReadonly(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  }

  // ── Estado e persistência ─────────────────────────────────────────────
  function _setState(campo, valor) {
    if (!Object.hasOwn(_estado, campo)) return;
    _estado[campo] = valor;
    clearTimeout(_setState._timer);
    _setState._timer = setTimeout(_recalcular, 80);
  }

  // ── Persistência local com validade de 24h (padrão ui-requerentes/instituidor) ──
  const _TTL_MS = 24 * 60 * 60 * 1000;
  const _STORAGE_KEY = "sigpem_calculo_v2";

  function salvarLocal() {
    try {
      // Não sobrescreve um salvamento válido com um estado TOTALMENTE vazio.
      // (No boot, ativarCard() dispara salvarLocal() antes de restaurarLocal();
      //  sem esta guarda, o estado vazio apagava os dados salvos ao atualizar.)
      const vazio = Object.values(_estado).every((v) => v === "" || v == null);
      if (vazio && localStorage.getItem(_STORAGE_KEY)) return;
      localStorage.setItem(
        _STORAGE_KEY,
        JSON.stringify({ data: _estado, expiry: Date.now() + _TTL_MS }),
      );
    } catch (e) {
      console.warn("[UICalculo] salvarLocal:", e);
    }
  }

  // Carrega o _estado salvo (com checagem de validade 24h) SEM tocar no DOM.
  // Deve rodar no início do init(), antes de ativarCard()/_recalcular()/salvarLocal(),
  // senão o estado recém-iniciado sobrescreveria os dados salvos ao atualizar.
  function _carregarEstadoSalvo() {
    try {
      const raw = localStorage.getItem(_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      let dados = parsed;
      if (parsed.data && typeof parsed.expiry === "number") {
        if (Date.now() > parsed.expiry) {
          localStorage.removeItem(_STORAGE_KEY);
          return;
        }
        dados = parsed.data;
      }
      Object.keys(_estado).forEach((k) => {
        if (Object.hasOwn(dados, k)) _estado[k] = dados[k];
      });
    } catch (e) {
      console.warn("[UICalculo] _carregarEstadoSalvo:", e);
    }
  }

  function restaurarLocal() {
    try {
      const raw = localStorage.getItem(_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      // Suporta o formato novo ({data, expiry}) e o antigo (estado puro).
      let dados = parsed;
      if (parsed.data && typeof parsed.expiry === "number") {
        if (Date.now() > parsed.expiry) {
          localStorage.removeItem(_STORAGE_KEY);
          console.info("[UICalculo] Dados do Cálculo expirados (>24h). Sessão limpa.");
          return;
        }
        dados = parsed.data;
      }
      Object.keys(_estado).forEach((k) => {
        if (Object.hasOwn(dados, k)) _estado[k] = dados[k];
      });
      // Aplica nos elementos DOM existentes
      Object.keys(_estado).forEach((id) => {
        const v = _estado[id];
        if (!v) return;
        const el = document.getElementById(id);
        if (!el) return;
        if (el.tagName === "SELECT") {
          const ok = Array.from(el.options).some(
            (o) => !o.disabled && o.value === v,
          );
          if (ok) {
            el.value = v;
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        } else if (!el.readOnly) {
          el.value = v;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      _recalcular();
      _renderTodosResumos();
    } catch (e) {
      console.warn("[UICalculo] restaurarLocal:", e);
    }
  }

  // ── Botão Salvar/Atualizar + Resumo por card (padrão ui-requerentes) ──────
  function _setBtnConteudo(btn, iconClass, texto) {
    while (btn.firstChild) btn.firstChild.remove();
    const ic = document.createElement("span");
    ic.className = iconClass;
    ic.setAttribute("aria-hidden", "true");
    btn.appendChild(ic);
    btn.appendChild(document.createTextNode(" " + texto));
  }

  // Campos exibidos no resumo de cada card (chave de _estado → rótulo amigável).
  const _RESUMO_CFG = {
    infFuncionais: [
      { campo: "pgRealCalculo", label: "P/G Real" },
      { campo: "postoCalculoProventos", label: "P/G Proventos" },
      { campo: "postoCalculoRBGHI", label: "P/G RBGHI" },
      { campo: "acordao631", label: "Acórdão 631/2020" },
      { campo: "acordao2225", label: "Acórdão 2.225/2019" },
      { campo: "contribuicaoPensaoMil", label: "Contribuição" },
      { campo: "postoCalculoPensaoMil", label: "P/G da Pensão" },
    ],
    calculoPensao: [
      { campo: "anoSoldo", label: "Ano do Soldo" },
      { campo: "percentualSoldo", label: "% do Soldo" },
      { campo: "soldoProporcionalCalc", label: "Soldo Proporcional" },
      { campo: "adicionalTempo", label: "Adc Tempo de Serviço" },
      { campo: "tipoAdcHabilitacao", label: "Tipo Adc Habilitação" },
      { campo: "anoHabilitacao", label: "Ano Habilitação" },
      { campo: "percAdcPermanenciaCal", label: "Adc Permanência" },
      { campo: "pgAdcCOrganica", label: "P/G Comp Orgânica" },
      { campo: "percAdcCOrganicao", label: "% Comp Orgânica" },
    ],
    distribuicaoPensao: [
      { campo: "exEsposaHabilitada", label: "Ex-Esposa Habilitada" },
      { campo: "percentualExEsposa", label: "% Ex-Esposa" },
      { campo: "cotaIncorporadaExEsposa", label: "Cota Incorp. Ex-Esposa" },
      { campo: "viuvaHabilitada", label: "Viúva Habilitada" },
      { campo: "cotaIncorporadaViuva", label: "Cota Incorp. Viúva" },
      { campo: "filhosHabilitaveis", label: "Filhos Habilitáveis" },
      { campo: "qtdFilhos", label: "Qtd. Filhos" },
    ],
  };

  // Valor exibível de um campo: texto da opção (select) ou valor do input.
  function _valorResumo(campo) {
    const el = document.getElementById(campo);
    if (el && el.tagName === "SELECT") {
      const opt = el.options[el.selectedIndex];
      return opt && opt.value ? (opt.textContent || "").trim() : "";
    }
    const v = _estado[campo] || (el ? el.value : "") || "";
    return String(v).trim();
  }

  // (Re)desenha o resumo de um card DENTRO do próprio <section> (oculta junto).
  function _renderResumoCard(filtro) {
    const cfg = _RESUMO_CFG[filtro];
    const card = document.getElementById(CARD_IDS[filtro]);
    if (!cfg || !card) return;

    const itens = cfg
      .map((c) => ({ label: c.label, valor: _valorResumo(c.campo) }))
      .filter((i) => i.valor && i.valor !== "—");

    const wrapperId = "calc-tabela-resumo-" + filtro;
    let wrapper = document.getElementById(wrapperId);

    if (!itens.length) {
      if (wrapper) wrapper.remove();
      return;
    }
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = wrapperId;
      wrapper.className = "calc-tabela-resumo-wrapper";
      card.appendChild(wrapper);
    }
    while (wrapper.firstChild) wrapper.firstChild.remove();

    const titulo = document.createElement("div");
    titulo.className = "calc-tabela-resumo-titulo";
    const ic = document.createElement("span");
    ic.className = "fas fa-clipboard-check";
    ic.setAttribute("aria-hidden", "true");
    titulo.appendChild(ic);
    titulo.appendChild(document.createTextNode(" Resumo dos dados salvos"));
    wrapper.appendChild(titulo);

    const scroll = document.createElement("div");
    scroll.className = "calc-tabela-resumo-scroll";
    const table = document.createElement("table");
    table.className = "calc-tabela-resumo";
    const thead = document.createElement("thead");
    const trh = document.createElement("tr");
    ["Campo", "Valor"].forEach((t) => {
      const th = document.createElement("th");
      th.textContent = t;
      trh.appendChild(th);
    });
    thead.appendChild(trh);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    itens.forEach((i) => {
      const tr = document.createElement("tr");
      const tdC = document.createElement("td");
      tdC.className = "calc-tabela-campo";
      tdC.textContent = i.label;
      const tdV = document.createElement("td");
      tdV.className = "calc-tabela-valor";
      tdV.textContent = i.valor;
      tr.appendChild(tdC);
      tr.appendChild(tdV);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroll.appendChild(table);
    wrapper.appendChild(scroll);
  }

  function _renderTodosResumos() {
    Object.keys(_RESUMO_CFG).forEach(_renderResumoCard);
    _atualizarRotulosBotoes();
  }

  // Botão exibe "Atualizar" quando o card já tem resumo salvo; senão "Salvar".
  function _atualizarRotulosBotoes() {
    Object.keys(CARD_IDS).forEach((filtro) => {
      const btn = document.getElementById("btnSalvarCalculo-" + filtro);
      if (!btn || btn.dataset.feedback === "1") return;
      const temResumo = !!document.getElementById("calc-tabela-resumo-" + filtro);
      _setBtnConteudo(
        btn,
        temResumo ? "fas fa-sync-alt" : "fas fa-save",
        temResumo ? "Atualizar" : "Salvar",
      );
    });
  }

  function salvarLocalComFeedback(filtro) {
    salvarLocal();
    _renderResumoCard(filtro);
    const btn = document.getElementById("btnSalvarCalculo-" + filtro);
    if (btn) {
      btn.dataset.feedback = "1";
      btn.classList.add("btn-salvar-calculo--salvo");
      _setBtnConteudo(btn, "fas fa-check", "Salvo!");
      setTimeout(() => {
        btn.classList.remove("btn-salvar-calculo--salvo");
        delete btn.dataset.feedback;
        _atualizarRotulosBotoes();
      }, 1500);
    }
    globalThis.Notificacao?.mostrar?.(
      "Dados salvos localmente por 24 horas.",
      "sucesso",
    );
  }

  // Injeta o botão Salvar/Atualizar no header de cada card (uma única vez).
  function _injetarBotoesSalvar() {
    Object.keys(CARD_IDS).forEach((filtro) => {
      const card = document.getElementById(CARD_IDS[filtro]);
      if (!card) return;
      const header = card.querySelector(".card-header-calculo");
      if (!header || header.querySelector(".btn-salvar-calculo")) return;

      // Agrupa ícone + título à esquerda (padrão ui-requerentes).
      let left = header.querySelector(".card-header-esquerda-calculo");
      if (!left) {
        left = document.createElement("div");
        left.className = "card-header-esquerda-calculo";
        const icone = header.querySelector(".card-icone-calculo");
        const badge = header.querySelector(".card-badge-calculo");
        if (icone) left.appendChild(icone);
        if (badge) left.appendChild(badge);
        header.insertBefore(left, header.firstChild);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "btnSalvarCalculo-" + filtro;
      btn.className = "btn-salvar-calculo";
      btn.setAttribute("aria-label", "Salvar dados deste card por 24 horas");
      btn.title = "Salvar dados localmente por 24h";
      _setBtnConteudo(btn, "fas fa-save", "Salvar");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        salvarLocalComFeedback(filtro);
      });
      header.appendChild(btn); // botão à direita
    });
    _atualizarRotulosBotoes();
  }

  // Injeta os botões de documento (Parecer/Nota BI/TPM/AATPM) na linha de filtros,
  // reutilizando as classes e os handlers do ui-requerentes (visual idêntico).
  function _injetarBotoesDocumento() {
    const fb = document.getElementById("filtrosBtnsCalculo");
    if (!fb || document.getElementById("calc-docs-grupo")) return;
    const container = fb.parentElement;
    if (!container) return;

    // Move o fieldset de filtros para uma linha flex compartilhada com os docs.
    const row = document.createElement("div");
    row.className = "filtros-e-docs-row";
    container.insertBefore(row, fb);
    row.appendChild(fb);

    const sep = document.createElement("span");
    sep.className = "filtros-docs-separador";
    sep.setAttribute("aria-hidden", "true");
    row.appendChild(sep);

    const grupo = document.createElement("div");
    grupo.id = "calc-docs-grupo";
    grupo.className = "req-docs-grupo";
    grupo.setAttribute("role", "group");
    grupo.setAttribute("aria-label", "Gerar documentos");

    const docs = [
      { tipo: "parecer", icone: "fa-file-word", label: "Parecer", aria: "Gerar Parecer em Word" },
      { tipo: "notabi", icone: "fa-file-word", label: "Nota BI", aria: "Gerar Nota BI em Word" },
      { tipo: "tpm", icone: "fa-file-invoice", label: "TPM", aria: "Baixar Tabela de Pagamento Mensal" },
      { tipo: "aatpm", icone: "fa-file-export", label: "AATPM", aria: "Baixar Ato de Autorização de Transferência de PM" },
    ];
    docs.forEach((d) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "req-doc-btn req-doc-btn--" + d.tipo;
      btn.setAttribute("aria-label", d.aria);
      btn.title = d.aria;
      const ic = document.createElement("span");
      ic.className = "fas " + d.icone;
      ic.setAttribute("aria-hidden", "true");
      const lbl = document.createElement("span");
      lbl.className = "req-doc-btn-label";
      lbl.textContent = d.label;
      btn.appendChild(ic);
      btn.appendChild(lbl);
      btn.addEventListener("click", () => {
        if (globalThis.UIRequerentes?.gerarDocumento) {
          globalThis.UIRequerentes.gerarDocumento(d.tipo);
        } else {
          globalThis.Notificacao?.mostrar?.(
            "Cadastre os requerentes antes de gerar documentos.",
            "aviso",
          );
        }
      });
      grupo.appendChild(btn);
    });
    row.appendChild(grupo);
  }

  function limpar() {
    Object.keys(_estado).forEach((k) => (_estado[k] = ""));
    const aba = document.getElementById("calculoPensaoAba");
    if (aba) {
      aba.querySelectorAll("input,select,textarea").forEach((c) => {
        if (c.readOnly) return;
        // S1121: sem atribuição inline em ternário
        if (c.tagName === "SELECT") c.selectedIndex = 0;
        else c.value = "";
        c.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    const ccEl = document.getElementById("contrachequeConteudo");
    if (ccEl) ccEl.innerHTML = _htmlCcVazio();
    const distEl = document.getElementById("tabelaDistribuicaoConteudo");
    if (distEl) distEl.innerHTML = _htmlDistVazia();
    // Remove os resumos e devolve os botões ao rótulo "Salvar".
    Object.keys(CARD_IDS).forEach((filtro) => {
      const w = document.getElementById("calc-tabela-resumo-" + filtro);
      if (w) w.remove();
    });
    _atualizarRotulosBotoes();
    // Excluir = remove explicitamente o salvamento (o estado vazio não sobrescreve mais).
    try { localStorage.removeItem(_STORAGE_KEY); } catch (e) { /* ignora */ }
    if (globalThis.Notificacao)
      globalThis.Notificacao.mostrar(
        "Dados do Cálculo limpos com sucesso.",
        "sucesso",
      );
  }

  // S6661: object spread em vez de Object.assign
  function obterEstado() {
    return { ..._estado };
  }

  // ── CSS moderno do contracheque para impressão/PDF ────────────────────────
  function _cssContrachequePrint() {
    return `
      * { margin:0; padding:0; box-sizing:border-box; }
      @page { size: A4 portrait; margin: 14mm; }
      html, body { background:#fff; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
      body { font-family:'Segoe UI', Roboto, Arial, sans-serif; color:#1f2937; padding:0; }
      .pdf-doc { max-width: 760px; margin:0 auto; }
      .pdf-marca { text-align:center; margin-bottom:16px; }
      .pdf-marca-titulo { font-size:13px; font-weight:700; color:#1a4a8a; letter-spacing:.3px; }
      .pdf-marca-sub { font-size:10px; color:#64748b; margin-top:2px; }
      .pdf-marca::after { content:''; display:block; height:3px; border-radius:2px; margin-top:8px;
        background:linear-gradient(90deg,#2c68bc,#1a4a8a); }
      .contracheque-wrap { border:1px solid #d1d5db; border-radius:10px; overflow:hidden; }
      .cc-cabecalho { display:flex; align-items:stretch; background:linear-gradient(135deg,#2c68bc,#1a4a8a); color:#fff; }
      .cc-titulo-area { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px; text-align:center; }
      .cc-org { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:.3px; color:#fff; line-height:1.4; }
      .cc-doc-titulo { margin-top:6px; font-size:12px; font-weight:700; color:#fff; border:1px solid rgba(255,255,255,.55); padding:3px 12px; border-radius:5px; text-transform:uppercase; letter-spacing:.4px; }
      .cc-periodo-area { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px 16px; min-width:108px; background:rgba(0,0,0,.14); }
      .cc-periodo-label { font-size:9px; font-weight:600; text-transform:uppercase; color:rgba(255,255,255,.82); letter-spacing:.4px; }
      .cc-periodo-val { font-size:13px; font-weight:700; color:#fff; margin-top:3px; text-transform:uppercase; }
      .cc-tabela-info { width:100%; border-collapse:collapse; }
      .cc-info-label { padding:6px 10px; font-size:9px; font-weight:700; text-transform:uppercase; color:#475569; background:#eef2f9; border:1px solid #e2e8f0; white-space:nowrap; }
      .cc-info-val { padding:6px 10px; font-size:12px; color:#1f2937; border:1px solid #e2e8f0; }
      .cc-info-nome { font-weight:700; text-transform:uppercase; letter-spacing:.3px; }
      .cc-tabela-rendimentos { width:100%; border-collapse:collapse; }
      .cc-thead-tr { background:#1a4a8a; }
      .cc-th { padding:7px 10px; font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:.3px; color:#fff; text-align:left; border:none; }
      .cc-th.cc-td-val { text-align:right; }
      .cc-td { padding:6px 10px; font-size:11px; color:#1f2937; border-bottom:1px solid #eef2f9; vertical-align:middle; }
      .cc-td-cod { font-family:Consolas, monospace; font-size:10px; color:#64748b; width:12%; }
      .cc-td-desc { font-weight:500; }
      .cc-td-info { text-align:center; color:#64748b; width:16%; }
      .cc-td-val { text-align:right; color:#475569; font-weight:600; width:18%; }
      .cc-tabela-rendimentos tbody tr:nth-child(even) { background:#f8fafc; }
      .cc-tfoot-tr { background:#eef2f9; }
      .cc-td-total { font-weight:700; text-transform:uppercase; color:#1f2937; padding:8px 10px; font-size:11px; letter-spacing:.3px; }
      .cc-td-total-val { font-weight:800; color:#1a4a8a; text-align:right; padding:8px 10px; font-size:13px; }
      .cc-rodape { display:flex; justify-content:space-between; gap:8px; padding:8px 12px; border-top:1px solid #e2e8f0; font-size:9px; color:#94a3b8; font-style:italic; background:#f8fafc; flex-wrap:wrap; }
    `;
  }

  // ── Imprimir / Baixar PDF do contracheque (impressão nativa, sem CDN) ──────
  //   Abre uma janela dedicada com o contracheque e dispara a impressão; o
  //   usuário escolhe "Salvar como PDF". Confiável e independente de bibliotecas
  //   externas (html2pdf falhava quando a CDN não carregava).
  function imprimirContracheque() {
    const el = document.getElementById("contrachequeImpressao");
    if (!el) {
      globalThis.Notificacao?.mostrar?.(
        "Contracheque indisponível. Preencha os dados do cálculo primeiro.",
        "aviso",
        4000,
      );
      return;
    }

    const clone = el.cloneNode(true);
    clone.querySelectorAll(".no-print").forEach((n) => n.remove());
    clone.removeAttribute("style"); // remove a borda inline; usa o CSS de impressão
    // A janela de impressão não carrega FontAwesome — troca ícones por texto.
    clone.querySelectorAll('span[class*="fa-"]').forEach((ic) => {
      const cls = ic.className || "";
      let alt = "";
      if (cls.includes("fa-info-circle")) alt = "ⓘ"; // ⓘ
      else if (cls.includes("fa-clock")) alt = "⏱"; // ⏱
      ic.replaceWith(document.createTextNode(alt));
    });

    const agora = new Date();
    const nomeArquivo =
      "SIGPeM_Contracheque_" +
      String(agora.getDate()).padStart(2, "0") +
      String(agora.getMonth() + 1).padStart(2, "0") +
      agora.getFullYear();

    const docHtml =
      "<!DOCTYPE html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\">" +
      "<title>" + nomeArquivo + "</title><style>" + _cssContrachequePrint() + "</style></head>" +
      "<body><div class=\"pdf-doc\">" +
      "<div class=\"pdf-marca\">" +
      "<div class=\"pdf-marca-titulo\">SIGPeM-EB — Sistema Integrado de Gestão de Pensão Militar</div>" +
      "<div class=\"pdf-marca-sub\">Exército Brasileiro — Diretoria de Assistência ao Pessoal (DAP)</div>" +
      "</div>" + clone.outerHTML + "</div></body></html>";

    const win = window.open("", "_blank", "width=980,height=760");
    if (!win) {
      globalThis.Notificacao?.mostrar?.(
        "Permita pop-ups para gerar o PDF do contracheque.",
        "aviso",
        5000,
      );
      return;
    }
    win.document.open();
    win.document.write(docHtml);
    win.document.close();
    win.focus();
    win.onafterprint = () => win.close();
    setTimeout(() => {
      try { win.print(); } catch (e) { console.warn("[UICalculo] print:", e); }
    }, 400);

    globalThis.Notificacao?.mostrar?.(
      'Na janela aberta, escolha "Salvar como PDF" como destino.',
      "sucesso",
      4000,
    );
  }

  // ── Construção sob demanda ─────────────────────────────────────────────
  function _garantirForm(filtro) {
    if (_formConstruido[filtro]) return;
    const mapa = FILTRO_CARD_MAP[filtro];
    if (!mapa || typeof mapa.builderFn !== "function") return;
    const formEl = document.getElementById(mapa.formId);
    if (!formEl) {
      console.warn("[UICalculo] #" + mapa.formId + " não encontrado.");
      return;
    }

    const grid = document.createElement("div");
    grid.className = CSS.CAMPOS_GRID;
    mapa.builderFn(grid);
    formEl.appendChild(grid);

    // Aplica máscaras
    const elTs = document.getElementById("adicionalTempo");
    if (elTs) _mascaraPercInt(elTs, 80);

    // AJUSTE 4: limite máximo 100,00% para percentualSoldo
    const elSoldo = document.getElementById("percentualSoldo");
    if (elSoldo) _mascaraPerc2dec(elSoldo, 100);

    // AJUSTE 4: limite máximo 100,00% para percentualExEsposa
    const elExEsp = document.getElementById("percentualExEsposa");
    if (elExEsp) _mascaraPerc2dec(elExEsp, 100);

    setTimeout(() => {
      if (
        globalThis.Mascaras &&
        typeof globalThis.Mascaras.inicializarTodasMascaras === "function"
      )
        globalThis.Mascaras.inicializarTodasMascaras();
    }, 50);

    _formConstruido[filtro] = true;
  }

  // ── Ativar card ─────────────────────────────────────────────────────────
  // AJUSTE 5: Cards sempre expandidos — desabilitado recolher
  function ativarCard(filtro) {
    salvarLocal();
    const mapa = FILTRO_CARD_MAP[filtro];
    if (!mapa) {
      console.warn(`[UICalculo] Filtro desconhecido: "${filtro}"`);
      return;
    }
    _filtroAtivo = filtro;
    _garantirForm(filtro);
    // Re-renderiza o resumo do card recém-construído (rótulos de select corretos).
    _renderResumoCard(filtro);

    // Oculta todos os cards e mostra o selecionado
    Object.values(FILTRO_CARD_MAP).forEach(({ cardId, formId }) => {
      const card = document.getElementById(cardId);
      const form = document.getElementById(formId);
      if (card) {
        card.classList.add(CSS.CARD_OCULTO);
        card.classList.remove(CSS.CARD_ATIVO);
        card.dataset.expanded = "false"; // S7761
      }
      if (form) {
        form.classList.add(CSS.HIDDEN);
        form.classList.remove(CSS.VISIVEL);
      }
    });

    const cardAlvo = document.getElementById(mapa.cardId);
    const formAlvo = document.getElementById(mapa.formId);
    if (cardAlvo) {
      cardAlvo.classList.remove(CSS.CARD_OCULTO);
      cardAlvo.classList.add(CSS.CARD_ATIVO);
      cardAlvo.dataset.expanded = "true"; // S7761

      // AJUSTE 5: Remove listeners de clique do header para não recolher
      _desabilitarRecolhimento(cardAlvo);
    }
    if (formAlvo) {
      formAlvo.classList.remove(CSS.HIDDEN);
      formAlvo.classList.add(CSS.VISIVEL);
    }

    _restaurarCamposVisiveis();
    setTimeout(() => {
      if (cardAlvo)
        cardAlvo.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  // AJUSTE 5: Desabilita o comportamento de recolher ao clicar no header
  function _desabilitarRecolhimento(card) {
    const header = card.querySelector(".card-header-calculo");
    if (!header) return;
    // Clona o header para remover todos os listeners de clique existentes
    // S7761: dataset > getAttribute/setAttribute para data-*
    if (!header.dataset.collapseDisabled) {
      header.dataset.collapseDisabled = "true";
      // Adiciona um listener que bloqueia propagação para recolher,
      // exceto quando o clique parte do botão Salvar/Atualizar do card.
      header.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest(".btn-salvar-calculo")) return;
        e.stopImmediatePropagation();
        // Não faz nada — card permanece sempre expandido
      }, true);
    }
  }

  function _restaurarCamposVisiveis() {
    Object.keys(_estado).forEach((id) => {
      const v = _estado[id];
      if (!v) return;
      const el = document.getElementById(id);
      if (!el) return;
      if (el.tagName === "SELECT") {
        const ok = Array.from(el.options).some(
          (o) => !o.disabled && o.value === v,
        );
        if (ok && el.value !== v) el.value = v;
      } else if (!el.readOnly && el.value !== v) {
        el.value = v;
      }
    });
    _recalcular();
  }

  // ── Renderização principal ─────────────────────────────────────────────
  function renderizarTudo() {
    FILTRO_CARD_MAP.infFuncionais.builderFn = _buildCard1;
    FILTRO_CARD_MAP.calculoPensao.builderFn = _buildCard2;
    FILTRO_CARD_MAP.distribuicaoPensao.builderFn = _buildCard3;
  }

  function toggleCard(formId, iconId, btnId) {
    // AJUSTE 5: toggleCard mantido para compatibilidade mas não recolhe
    // O card de Cálculo sempre permanece expandido
    const form = document.getElementById(formId);
    const icon = document.getElementById(iconId);
    const btn = document.getElementById(btnId);
    if (!form) return;
    // Garante que sempre visível (não permite ocultar)
    form.classList.remove(CSS.HIDDEN);
    form.classList.add(CSS.VISIVEL);
    if (icon) icon.className = "fas fa-chevron-up";
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  function init() {
    renderizarTudo();
    _carregarEstadoSalvo(); // carrega o estado salvo ANTES de qualquer salvarLocal()
    ativarCard("infFuncionais");
    _injetarBotoesSalvar(); // botão Salvar/Atualizar em cada card
    _injetarBotoesDocumento(); // botões Parecer/Nota BI/TPM/AATPM
    restaurarLocal();
    _renderTodosResumos();

    // AJUSTE 5: Desabilita recolhimento em todos os cards após inicialização
    setTimeout(() => {
      Object.values(CARD_IDS).forEach((cardId) => {
        const card = document.getElementById(cardId);
        if (card) _desabilitarRecolhimento(card);
      });
      _injetarBotoesSalvar(); // garante os botões caso headers carreguem tardiamente
    }, 100);
  }

  return {
    init,
    renderizarTudo,
    salvarLocal,
    salvarLocalComFeedback,
    restaurarLocal,
    limpar,
    obterEstado,
    toggleCard,
    ativarCard,
    recalcular: _recalcular,
    imprimirContracheque,  // AJUSTE 10: exposto na API pública
    FORM_IDS,
    CARD_IDS,
    BTN_IDS,
    ICON_IDS,
  };
})();

// S4165: globalThis — compatível com browser, Worker e SSR
if (typeof globalThis !== "undefined") {
  globalThis.UICalculo = UICalculo;
}
