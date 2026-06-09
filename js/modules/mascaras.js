// ============================================================================
// ── JAVA SCRIPT: MODULO - MÁSCARAS E FORMATAÇÕES
//  Gerencia/Centraliza as Mascaras de CPF, Data, Identidade, Tempo, NUP, etc.
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const Mascaras = (function () {
  "use strict";

  const MESES_EB = {
    1: "JAN", 2: "FEV", 3: "MAR",  4: "ABR",  5: "MAIO", 6: "JUN",
    7: "JUL", 8: "AGO", 9: "SET", 10: "OUT", 11: "NOV",  12: "DEZ",
  };

  // S7776: Set com .has() em vez de Array.includes()
  const EXCECOES_CAPITALIZE = new Set([
    "de", "do", "da", "dos", "das", "e", "em", "na", "no", "para", "por",
  ]);

  // ── Helper global para label float (S7764: globalThis) ───────────────────
  function _labelFloat(el) {
    if (typeof globalThis.handleLabelFloat === "function") {
      globalThis.handleLabelFloat(el);
    }
  }

  // ========== CPF ==========
  function formatarCPF(value) {
    value = value.replace(/\D/g, "").substring(0, 11);
    if (value.length <= 11) {
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d)/, "$1.$2");
      value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    return value;
  }

  function inicializarMascarasCPF() {
    document.querySelectorAll('input[data-cpf], input[id*="cpf" i]').forEach((campo) => {
      if (campo.dataset.maskInit) return;
      campo.placeholder = "000.000.000-00";
      campo.addEventListener("input", (e) => {
        e.target.value = formatarCPF(e.target.value);
        _labelFloat(e.target);
      });
      if (campo.value) campo.value = formatarCPF(campo.value);
      campo.dataset.maskInit = "true";
    });
  }

  // ========== IDENTIDADE EB ==========
  function formatarIdentidade(value) {
    value = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (!value.startsWith("EB")) {
      if (value.startsWith("E"))      value = "EB" + value.substring(1);
      else if (value.startsWith("B")) value = "EB" + value.substring(1);
      else if (value.length > 0)      value = "EB" + value;
    }
    if (value.length > 2) {
      const prefixo = value.substring(0, 2);
      // S6353: \D em vez de [^0-9]
      const numeros = value.substring(2).replace(/\D/g, "");
      value = prefixo + numeros;
    }
    value = value.substring(0, 13);
    // S6353: remove quantificador redundante {1}
    if (value.length > 11) value = value.replace(/^(EB\d{9})(\d)$/, "$1-$2");
    return value;
  }

  function inicializarMascarasIdentidade() {
    document.querySelectorAll('input[data-identidade], input[id*="identidade" i]').forEach((campo) => {
      if (campo.dataset.maskInit) return;
      if (!campo.placeholder) campo.placeholder = "EB0000000000";
      campo.addEventListener("input", (e) => {
        const start = e.target.selectionStart;
        const oldVal = e.target.value;
        e.target.value = formatarIdentidade(e.target.value);
        if (e.target.value.length > oldVal.length) e.target.setSelectionRange(start + 1, start + 1);
        _labelFloat(e.target);
      });
      campo.addEventListener("focus", (e) => {
        if (e.target.value === "") e.target.value = "EB";
      });
      campo.addEventListener("blur", (e) => {
        if (e.target.value === "EB") { e.target.value = ""; _labelFloat(e.target); }
      });
      if (campo.value) campo.value = formatarIdentidade(campo.value);
      campo.dataset.maskInit = "true";
    });
  }

  // ========== DATA EB ==========
  function formatarDataEB(value) {
    if (/[A-Z]/.test(value)) return value;
    const numeros = value.replace(/\D/g, "").substring(0, 8);
    if (numeros.length === 8) {
      // S7773: Number.parseInt
      let dia = Number.parseInt(numeros.substring(0, 2), 10);
      let mes = Number.parseInt(numeros.substring(2, 4), 10);
      const ano = Number.parseInt(numeros.substring(4), 10);
      if (dia > 31) dia = 31;
      if (dia < 1)  dia = 1;
      if (mes > 12) mes = 12;
      if (mes < 1)  mes = 1;
      const nomeMes = MESES_EB[mes];
      const diaFmt  = dia === 1 ? "1°" : dia.toString();
      const anoFmt  = ano >= 2000 && ano < 2100 ? ano.toString().substring(2) : ano.toString();
      return `${diaFmt} ${nomeMes} ${anoFmt}`;
    }
    return numeros;
  }

  function mascaraDataDigitacao(digitos) {
    if (digitos.length <= 2) return digitos;
    if (digitos.length <= 4) return digitos.substring(0, 2) + "/" + digitos.substring(2);
    return digitos.substring(0, 2) + "/" + digitos.substring(2, 4) + "/" + digitos.substring(4, 8);
  }

  // S2004: helper extraído para evitar 5º nível de aninhamento
  function _selecionarCampo(el) {
    el.select();
  }

  function inicializarMascarasDataEB() {
    document.querySelectorAll('input[data-padrao], input[id*="data" i]').forEach((campo) => {
      if (campo.dataset.maskInit) return;
      campo.placeholder = "DD/MM/AAAA";

      campo.addEventListener("input", (e) => {
        const val = e.target.value;
        if (/[A-Z°]/.test(val)) return;
        const digitos   = val.replace(/\D/g, "").substring(0, 8);
        const formatado = mascaraDataDigitacao(digitos);
        if (e.target.value !== formatado) {
          const posAntes    = e.target.selectionStart;
          const barrasAntes = (val.substring(0, posAntes).match(/\//g) || []).length;
          e.target.value    = formatado;
          const barrasDepois = (formatado.substring(0, posAntes).match(/\//g) || []).length;
          e.target.setSelectionRange(posAntes + (barrasDepois - barrasAntes), posAntes + (barrasDepois - barrasAntes));
        }
      });

      campo.addEventListener("blur", (e) => {
        const digitos = e.target.value.replace(/\D/g, "");
        if (digitos.length === 8) { e.target.value = formatarDataEB(digitos); _labelFloat(e.target); }
      });

      campo.addEventListener("focus", (e) => {
        const val = e.target.value;
        if (/[A-Z°]/.test(val)) {
          const digitos = val.replace(/\D/g, "").substring(0, 8);
          if (digitos.length === 8) e.target.value = mascaraDataDigitacao(digitos);
        }
        // S2004: sem arrow function aninhada — usa .bind()
        setTimeout(_selecionarCampo.bind(null, e.target), 0);
      });

      campo.dataset.maskInit = "true";
    });
  }

  // ========== TEMPO DE SERVIÇO ==========
  function formatarTempo(elemento) {
    const numeros  = elemento.value.replace(/\D/g, "").substring(0, 5);
    const formatado = numeros.length > 0 ? numeros + " dias" : "";
    if (elemento.value !== formatado) {
      const pos = elemento.selectionStart;
      elemento.value = formatado;
      elemento.setSelectionRange(Math.min(pos, numeros.length), Math.min(pos, numeros.length));
    }
  }

  function configurarCamposDeTempos() {
    const ids = [
      "tempEfetivoSv", "tempSvPublico", "tempSvPrivado", "tempAcademico",
      "tempAlunoOFR", "tempGuarnicaoEsp", "tempFENaoGozada", "tempLENaoGozada",
      "tempNaoComputado", "tempPGH", "tempSvInatividade", "tempoFinsAdcTS",
    ];
    ids.forEach((campoId) => {
      const campo = document.getElementById(campoId);
      if (campo && !campo.dataset.maskInit) {
        campo.placeholder = "Ex: 4526 dias";
        campo.addEventListener("input", function () { formatarTempo(this); });
        campo.dataset.maskInit = "true";
      }
    });
  }

  // ========== CERTIDÃO DE ÓBITO ==========
  function formatarCertidaoObito(valor) {
    const v = valor.replace(/\D/g, "").substring(0, 32);
    let res = v.substring(0, 6);
    if (v.length > 6)  res += " " + v.substring(6, 8);
    if (v.length > 8)  res += " " + v.substring(8, 10);
    if (v.length > 10) res += " " + v.substring(10, 14);
    if (v.length > 14) res += " " + v.substring(14, 15);
    if (v.length > 15) res += " " + v.substring(15, 20);
    if (v.length > 20) res += " " + v.substring(20, 23);
    if (v.length > 23) res += " " + v.substring(23, 30);
    if (v.length > 30) res += "-" + v.substring(30, 32);
    return res;
  }

  function inicializarMascaraCertidao() {
    document.querySelectorAll("[data-certidao-obito]").forEach((campo) => {
      if (campo.dataset.maskInit) return;
      campo.addEventListener("input", (e) => {
        const novoVal = formatarCertidaoObito(e.target.value);
        if (e.target.value !== novoVal) e.target.value = novoVal;
      });
      if (campo.value) campo.value = formatarCertidaoObito(campo.value);
      campo.dataset.maskInit = "true";
    });
  }

  // ========== TEXTO (UPPERCASE/CAPITALIZE) ==========
  function formatarCapitalize(texto) {
    if (!texto) return "";
    return texto
      .split(/(\s+)/)
      .map((parte, index) => {
        if (/^\s+$/.test(parte)) return parte;
        const lower = parte.toLowerCase();
        // S7776: .has() via EXCECOES_CAPITALIZE Set
        if (index > 0 && EXCECOES_CAPITALIZE.has(lower)) return lower;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      })
      .join("");
  }

  function inicializarMascarasTexto() {
    document.querySelectorAll("[data-uppercase]").forEach((el) => {
      el.addEventListener("input", () => {
        const start = el.selectionStart;
        el.value = el.value.toUpperCase();
        el.setSelectionRange(start, start);
      });
    });
    document.querySelectorAll("[data-capitalize]").forEach((el) => {
      el.addEventListener("input", () => {
        const start = el.selectionStart;
        el.value = formatarCapitalize(el.value);
        el.setSelectionRange(start, start);
      });
      el.addEventListener("blur", () => {
        el.value = el.value.trim().replace(/\s+/g, " ");
      });
    });
  }

  // ========== NUP ==========
  function formatarNUP(el) {
    let v = el.value.replace(/\D/g, "").substring(0, 21);
    if (v.length > 5)  v = v.replace(/^(\d{5})(\d)/, "$1.$2");
    if (v.length > 12) v = v.replace(/^(\d{5})\.(\d{6})(\d)/, "$1.$2/$3");
    if (v.length > 16) v = v.replace(/^(\d{5})\.(\d{6})\/(\d{4})(\d)/, "$1.$2/$3-$4");
    el.value = v;
  }

  function inicializarMascarasNUP() {
    document.querySelectorAll('[data-nup], input[id*="nup" i]').forEach((el) => {
      el.placeholder = "00000.000000/0000-00";
      el.addEventListener("input", () => formatarNUP(el));
    });
  }

  // ========== MOEDA ==========
  function formatarMoedaBR(el) {
    const v = el.value.replace(/\D/g, "");
    if (!v) { el.value = ""; return; }
    // S7773: Number.parseFloat
    const floatVal = Number.parseFloat(v) / 100;
    el.value = floatVal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  // ========== PERCENTUAL ==========
  const _PERC = {
    MAX_DIGITOS: 5,
    VALOR_MAX:   10000,
    PLACEHOLDER: "0,00%",
  };

  function _percentualParaDisplay(raw) {
    if (!raw) return "";
    const digitos  = raw.slice(0, _PERC.MAX_DIGITOS);
    // S7773: Number.parseInt
    const centesimos = Math.min(Number.parseInt(digitos, 10), _PERC.VALOR_MAX);
    const parteInt = Math.floor(centesimos / 100);
    const parteDec = centesimos % 100;
    return `${parteInt},${String(parteDec).padStart(2, "0")}%`;
  }

  function _extrairDigitosPerc(valor) {
    return valor.replace(/\D/g, "").slice(0, _PERC.MAX_DIGITOS);
  }

  function formatarPercentual(el) {
    el.value = _percentualParaDisplay(_extrairDigitosPerc(el.value));
    if (el.value && typeof el.setSelectionRange === "function") {
      const pos = el.value.length - 1;
      el.setSelectionRange(pos, pos);
    }
  }

  function _percOnKeydown(e, el) {
    if (e.key !== "Backspace") return;
    e.preventDefault();
    const digitos = _extrairDigitosPerc(el.value);
    if (!digitos) { el.value = ""; return; }
    el.value = _percentualParaDisplay(digitos.slice(0, -1));
    if (el.value && typeof el.setSelectionRange === "function") {
      el.setSelectionRange(el.value.length - 1, el.value.length - 1);
    }
  }

  function _percOnPaste(e, el) {
    e.preventDefault();
    // S7764: globalThis.clipboardData
    const texto = (e.clipboardData || globalThis.clipboardData)?.getData("text") ?? "";
    el.value = _percentualParaDisplay(_extrairDigitosPerc(texto.replace(/[,.]/g, "")));
  }

  function inicializarMascarasPercentual() {
    document.querySelectorAll('[data-percentual], input[id*="percentual" i]').forEach((el) => {
      if (el.dataset.maskPercOk) return;
      el.dataset.maskPercOk = "1";
      el.placeholder = _PERC.PLACEHOLDER;
      el.addEventListener("input",   () => formatarPercentual(el));
      el.addEventListener("keydown", (e) => _percOnKeydown(e, el));
      el.addEventListener("paste",   (e) => _percOnPaste(e, el));
      if (el.value) formatarPercentual(el);
    });
  }

  // ========== CONTA BANCÁRIA ==========
  function formatarContaBancaria(el) {
    const v = el.value.replace(/\D/g, "").substring(0, 13);
    el.value = v.length > 1 ? `${v.slice(0, -1)}-${v.slice(-1)}` : v;
  }

  // ========== PREC/CP ==========
  function formatarPrecCP(value) {
    return value.replace(/\D/g, "").substring(0, 9);
  }

  function inicializarMascarasPrecCP() {
    document.querySelectorAll('input[data-prec], input[id*="prec" i], input[id*="Prec" i]').forEach((campo) => {
      if (campo.dataset.maskInit) return;
      campo.placeholder = "000000000";
      campo.maxLength   = 9;
      campo.addEventListener("input", (e) => {
        e.target.value = formatarPrecCP(e.target.value);
        _labelFloat(e.target);
      });
      if (campo.value) campo.value = formatarPrecCP(campo.value);
      campo.dataset.maskInit = "true";
    });
  }

  // ========== INICIALIZAÇÃO GERAL ==========
  function inicializarTodasMascaras() {
    inicializarMascarasCPF();
    inicializarMascarasIdentidade();
    inicializarMascarasPrecCP();
    inicializarMascarasDataEB();
    configurarCamposDeTempos();
    inicializarMascaraCertidao();
    inicializarMascarasTexto();
    inicializarMascarasNUP();
    document.querySelectorAll("[data-monetario], .mascara-monetaria").forEach((el) => {
      el.addEventListener("input", () => formatarMoedaBR(el));
    });
    inicializarMascarasPercentual();
    document.querySelectorAll("[data-conta]").forEach((el) => {
      el.addEventListener("input", () => formatarContaBancaria(el));
    });
  }

  return {
    formatarCPF, formatarIdentidade, formatarDataEB, formatarTempo,
    formatarCertidaoObito, formatarCapitalize, formatarNUP, formatarMoedaBR,
    formatarPercentual, formatarContaBancaria, formatarPrecCP,
    inicializarTodasMascaras, inicializarMascarasCPF, inicializarMascarasIdentidade,
    inicializarMascarasDataEB, inicializarMascaraCertidao, inicializarMascarasTexto,
    inicializarMascarasNUP, inicializarMascarasPercentual, inicializarMascarasPrecCP,
    configurarCamposDeTempos,
  };
})();

// S7764: globalThis > window
globalThis.Mascaras                  = Mascaras;
globalThis.formatarCPF               = Mascaras.formatarCPF;
globalThis.formatarIdentidade        = Mascaras.formatarIdentidade;
globalThis.formatarDataEB            = Mascaras.formatarDataEB;
globalThis.formatarTempo             = Mascaras.formatarTempo;
globalThis.formatarCertidaoObito     = Mascaras.formatarCertidaoObito;
globalThis.formatarCapitalize        = Mascaras.formatarCapitalize;
globalThis.formatarNUP               = Mascaras.formatarNUP;
globalThis.formatarMoedaBR           = Mascaras.formatarMoedaBR;
globalThis.formatarPercentual        = Mascaras.formatarPercentual;
globalThis.formatarContaBancaria     = Mascaras.formatarContaBancaria;
globalThis.formatarPrecCP            = Mascaras.formatarPrecCP;
globalThis.inicializarTodasMascaras  = Mascaras.inicializarTodasMascaras;
globalThis.inicializarMascarasDataEB = Mascaras.inicializarMascarasDataEB;
globalThis.inicializarMascarasPercentual = Mascaras.inicializarMascarasPercentual;
globalThis.inicializarMascarasPrecCP = Mascaras.inicializarMascarasPrecCP;
globalThis.configurarCamposDeTempos  = Mascaras.configurarCamposDeTempos;
