// ============================================================================
// ── JAVA SCRIPT: MODULO - GERADOR DO NÚMERO DE PARECER
// Gera um número único no formato "SVPR-NNNN/ANO" (ex.: 1ª RM-0001/2026),
// lê os números já usados na planilha "PARECER" (GViz) para não repetir e
// grava a linha de forma ATÔMICA via Web App do Apps Script (LockService).
// ============================================================================
// Contrato esperado do Web App (Apps Script) — ver apps-script/parecer.gs:
//   GET .../exec?action=gerarParecer&svpr=..&nup=..&tipo=..&ano=..&callback=cb
//   resposta JSONP:  cb({ "numero": "1ª RM-0001/2026" })  (ou { "erro": "..." })
// ============================================================================

const ParecerNumero = (function () {
  "use strict";

  function _cfg() {
    return globalThis.CONFIG && globalThis.CONFIG.PARECER;
  }

  // ── JSONP: contorna o CORS do Google ao chamar o Web App do Apps Script ────
  function _jsonp(baseUrl, params, timeoutMs) {
    return new Promise((resolve, reject) => {
      const cb = "__parecerCb_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
      const sep = baseUrl.indexOf("?") === -1 ? "?" : "&";
      const qs = new URLSearchParams(
        Object.assign({}, params, { callback: cb }),
      ).toString();
      const script = document.createElement("script");
      let done = false;
      const limpar = () => {
        try { delete globalThis[cb]; } catch (e) { globalThis[cb] = undefined; }
        script.remove();
        clearTimeout(timer);
      };
      const timer = setTimeout(() => {
        if (done) return;
        done = true; limpar();
        reject(new Error("Tempo esgotado ao contatar o Apps Script."));
      }, timeoutMs || 12000);
      globalThis[cb] = (data) => {
        if (done) return;
        done = true; limpar(); resolve(data);
      };
      script.onerror = () => {
        if (done) return;
        done = true; limpar();
        reject(new Error("Falha ao carregar o Apps Script."));
      };
      script.src = baseUrl + sep + qs;
      document.head.appendChild(script);
    });
  }

  // ── Lê os números de Parecer já usados (coluna A) via GViz ─────────────────
  async function _lerExistentes() {
    const cfg = _cfg();
    if (!cfg || typeof cfg.getLeituraUrl !== "function") return [];
    try {
      const resp = await fetch(cfg.getLeituraUrl());
      if (!resp.ok) throw new Error(resp.statusText);
      const txt = await resp.text();
      const parse = globalThis.APIManager && globalThis.APIManager.Utils
        && globalThis.APIManager.Utils.parseGoogleResponse;
      const json = parse
        ? parse(txt)
        : JSON.parse(
            txt
              .replace(/^\/\*O_o\*\/\s*/, "")
              .replace(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?\s*$/, "$1"),
          );
      const rows = (json.table && json.table.rows) || [];
      return rows
        .map((r) => String((r.c && r.c[0] && r.c[0].v) || "").trim())
        .filter(Boolean);
    } catch (e) {
      console.warn("[ParecerNumero] Falha ao ler números existentes:", e.message);
      return [];
    }
  }

  function _escaparRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // ── Próximo número livre no formato SVPR-NNNN/ANO ──────────────────────────
  function _proximo(svpr, ano, existentes) {
    const prefixo = String(svpr || "").trim();
    const re = new RegExp(
      "^" + _escaparRegex(prefixo) + "-(\\d+)/" + _escaparRegex(String(ano)) + "$",
    );
    let max = 0;
    (existentes || []).forEach((n) => {
      const m = re.exec(n);
      if (m) {
        const seq = parseInt(m[1], 10);
        if (!Number.isNaN(seq) && seq > max) max = seq;
      }
    });
    return prefixo + "-" + String(max + 1).padStart(4, "0") + "/" + ano;
  }

  /**
   * Gera (e grava na planilha) um número de Parecer único.
   * @param {{svpr:string, nup?:string, tipo?:string}} dados
   * @returns {Promise<{numero:string, persistido:boolean}>}
   */
  async function gerar(dados) {
    const cfg = _cfg();
    const svpr = (dados && dados.svpr) || "";
    const nup = (dados && dados.nup) || "";
    const tipo = (dados && dados.tipo) || "";
    const ano = new Date().getFullYear();
    if (!svpr) {
      throw new Error("Selecione a SVP Regional antes de gerar o número do Parecer.");
    }

    // 1) Caminho autoritativo: Apps Script gera de forma atômica e grava a linha.
    if (cfg && cfg.ENDPOINT) {
      try {
        const data = await _jsonp(cfg.ENDPOINT, {
          action: "gerarParecer",
          svpr: svpr,
          nup: nup,
          tipo: tipo,
          ano: String(ano),
        });
        if (data && data.numero) return { numero: String(data.numero), persistido: true };
        if (data && data.erro) throw new Error(data.erro);
      } catch (e) {
        console.warn("[ParecerNumero] Endpoint indisponível, usando cálculo local:", e.message);
      }
    }

    // 2) Fallback (sem persistência): calcula a partir dos existentes (GViz).
    const existentes = await _lerExistentes();
    return { numero: _proximo(svpr, ano, existentes), persistido: false };
  }

  return { gerar, _proximo, _lerExistentes };
})();

globalThis.ParecerNumero = ParecerNumero;
