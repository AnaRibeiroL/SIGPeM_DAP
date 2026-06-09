// ============================================================================
// ── JAVA SCRIPT: SIGPeM
//  Escopo Global e Inicialização do Sistema
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

(function () {
  "use strict";

  // ── Estado global da aplicação ───────────────────────────────────────────
  globalThis.EstadoApp = {
    instituidor: {},
    requerentes: [],
    calculo: {},
    sistema: {
      abaAtiva:       "menuInicial",
      apisCarregadas: false,
      contadores:     { requerente: 0, processo: 0 },
    },
  };

  // ── URLs das APIs (montadas a partir de CONFIG) ───────────────────────────
  if (globalThis.CONFIG !== undefined) {
    const GS = globalThis.CONFIG.GOOGLE_SHEETS;
    globalThis.API_BASE = GS.BASE_URL + GS.SHEET_ID + GS.GVIZ_URL;
    globalThis.APIS = {
      POSTO:               GS.getSheetUrl("POSTO"),
      ARMA:                GS.getSheetUrl("ARMA"),
      CONDICAO_MILITAR:    GS.getSheetUrl("CONDICAO_MILITAR"),
      TIPO_REFORMA:        GS.getSheetUrl("TIPO_REFORMA"),
      CONTRIBUICAO_PENSAO: GS.getSheetUrl("CONTRIBUICAO_PENSAO"),
      ADC_HABILITACAO:     GS.getSheetUrl("ADC_HABILITACAO"),
      ADC_PERMANENCIA:     GS.getSheetUrl("ADC_PERMANENCIA"),
      ADC_C_ORGANICA:      GS.getSheetUrl("ADC_C_ORGANICA"),
      SVPR:                GS.getSheetUrl("REGIOES"),
      ORGAOS:              GS.getSheetUrl("ORGAOS"),
      UF:                  GS.getSheetUrl("UF"),
      CONDICAO_REQUERENTE: GS.getSheetUrl("CONDICAO_REQUERENTE"),
      ESTADO_CIVIL:        GS.getSheetUrl("ESTADO_CIVIL"),
      TIPO_PROCESSO:       GS.getSheetUrl("TIPO_PROCESSO"),
      TIPO_BANCOS:         GS.getSheetUrl("TIPO_BANCOS"),
    };
  }

  // ── Cache de dados da API ─────────────────────────────────────────────────
  globalThis.CacheDados = {
    postos: [], armas: [], condicoesMil: [], tipReforma: [],
    contribuicaoPensao: [], adcHabilitacao: [], adcPermanencia: [],
    adcCOrganica: [], regioes: [], orgaos: [], ufs: [],
    condicaoReq: [], estadoCivil: [], tiposProcesso: [],
    condicoesRequerente: [], tiposBancos: [],
  };

  // ── Carregamento dinâmico do DOMPurify ───────────────────────────────────
  async function carregarDOMPurify() {
    const cfg = globalThis.CONFIG;
    if (!cfg?.CDN?.DOMPURIFY) return;
    const script = document.getElementById("dompurifyScript");
    if (!script || globalThis.DOMPurify) return;
    await new Promise((resolve, reject) => {
      script.src = cfg.CDN.DOMPURIFY;
      script.crossOrigin = "anonymous";
      script.onload  = resolve;
      script.onerror = () => reject(new Error("Falha ao carregar DOMPurify"));
    });
  }

  function inicializarMascarasSistema() {
    globalThis.Mascaras?.inicializarTodasMascaras?.();
  }

  function inicializarEventManager() {
    if (typeof globalThis.EventManager?.init === "function") {
      globalThis.EventManager.init();
    }
  }

  function restaurarUltimaAba() {
    const em = globalThis.EventManager;
    if (!em) return;
    const abaSalva = localStorage.getItem("sigpem_aba_ativa");
    em.navegarPara(abaSalva || "menuInicial");
  }

  async function carregarDadosAPI() {
    if (typeof globalThis.APIManager?.init === "function") {
      await globalThis.APIManager.init();
    }
  }

  function configurarURLs() {
    const link = document.getElementById("whatsappLink");
    if (link && globalThis.CONFIG?.CONTACT?.WHATSAPP) {
      link.href = globalThis.CONFIG.CONTACT.WHATSAPP;
    }
  }

  function configurarTitulo() {
    const titulo = globalThis.CONFIG?.TITULO_FIXO;
    if (titulo) document.title = titulo;
  }

  // ── Inicialização principal ───────────────────────────────────────────────
  document.addEventListener("DOMContentLoaded", async () => {
    await carregarDOMPurify();
    inicializarMascarasSistema();
    inicializarEventManager();
    restaurarUltimaAba();
    await carregarDadosAPI();
    configurarURLs();
    configurarTitulo();

    if (typeof globalThis.CacheManager?.init === "function") {
      globalThis.CacheManager.init();
      globalThis._cacheManagerInited = true;
    }
  });
})();
