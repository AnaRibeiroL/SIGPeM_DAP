// ============================================================================
// ── JAVA SCRIPT: CORE - CACHE MANAGER - Armazenamento local com expiração (24h)
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const CacheManager = (function () {
  "use strict";

  const PREFIXO = "sigpem_";

  const TEMPO_EXPIRACAO_MS = 24 * 60 * 60 * 1000; // 24 horas

  // S7776: Set com .has() é mais eficiente que Array.includes() para lookups
  const CAMPOS_IGNORAR = new Set([
    "searchInputMenuInicial",
    "searchInputInstituidor",
    "searchInputCalculo",
  ]);

  function atualizarTimestamp() {
    localStorage.setItem(PREFIXO + "ultima_atividade", Date.now().toString());
  }

  function isExpirado() {
    const ultimaAtividade = localStorage.getItem(PREFIXO + "ultima_atividade");

    if (!ultimaAtividade) return true;

    // S7773: Number.parseInt com radix explícito
    const idade = Date.now() - Number.parseInt(ultimaAtividade, 10);
    return idade > TEMPO_EXPIRACAO_MS;
  }

  function salvarEstado() {
    try {
      const app = globalThis.EstadoApp;
      const estado = {
        instituidor: app?.instituidor ?? {},
        requerentes: app?.requerentes ?? [],
        calculo: app?.calculo ?? {},
      };

      localStorage.setItem(PREFIXO + "estado", JSON.stringify(estado));
      salvarCamposFormulario();

      return true;
    } catch (e) {
      console.warn("[CacheManager] Falha ao salvar estado:", e);
      return false;
    }
  }

  function salvarCamposFormulario() {
    const campos = document.querySelectorAll("input, select, textarea");
    const dadosCampos = {};

    campos.forEach((campo) => {
      const { id } = campo;
      if (!id || CAMPOS_IGNORAR.has(id)) return;
      dadosCampos[id] = campo.value;
    });

    localStorage.setItem(PREFIXO + "campos", JSON.stringify(dadosCampos));
  }

  function restaurarEstado() {
    try {
      if (isExpirado()) {
        limparTodosDados();
        return false;
      }

      const estadoSalvo = localStorage.getItem(PREFIXO + "estado");
      const app = globalThis.EstadoApp;

      if (estadoSalvo && app) {
        const estado = JSON.parse(estadoSalvo);
        if (estado.instituidor) app.instituidor = estado.instituidor;
        if (estado.requerentes) app.requerentes = estado.requerentes;
        if (estado.calculo) app.calculo = estado.calculo;
      }

      const camposSalvos = localStorage.getItem(PREFIXO + "campos");

      if (camposSalvos) {
        const dados = JSON.parse(camposSalvos);

        Object.entries(dados).forEach(([id, valor]) => {
          const campo = document.getElementById(id);
          if (campo && valor !== undefined && valor !== null) {
            campo.value = valor;
            campo.dispatchEvent(new Event("input", { bubbles: true }));
          }
        });
      }

      return true;
    } catch (e) {
      console.warn("[CacheManager] Falha ao restaurar estado:", e);
      return false;
    }
  }

  function limparTodosDados() {
    localStorage.removeItem(PREFIXO + "estado");
    localStorage.removeItem(PREFIXO + "campos");
    localStorage.removeItem(PREFIXO + "ultima_atividade");
  }

  function configurarAutoSave(intervaloMs = 5000) {
    setInterval(() => salvarEstado(), intervaloMs);

    globalThis.addEventListener("beforeunload", () => salvarEstado());

    document.addEventListener("input", (e) => {
      const { id } = e.target;
      if (!id || CAMPOS_IGNORAR.has(id)) return;

      clearTimeout(globalThis._saveTimeout);
      globalThis._saveTimeout = setTimeout(() => {
        salvarEstado();
        atualizarTimestamp();
      }, 1000);
    });
  }

  function init() {
    const restaurado = restaurarEstado();

    if (!restaurado) atualizarTimestamp();

    configurarAutoSave();

    if (restaurado && globalThis.Notificacao) {
      globalThis.Notificacao.mostrar(
        "Dados recuperados da sessão anterior.",
        "info",
        3000,
      );
    }

    return restaurado;
  }

  return {
    init,
    salvarEstado,
    restaurarEstado,
    limparTodosDados,
    atualizarTimestamp,
    isExpirado,
  };
})();

globalThis.CacheManager = CacheManager;
