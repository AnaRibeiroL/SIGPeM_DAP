// ============================================================================
// ── JAVA SCRIPT: CORE - SECURITY UTILS
// Sanitização e Validação de Dados
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const SecurityUtils = (function () {
  "use strict";

  function sanitizeHTML(str) {
    if (!str || typeof str !== "string") return "";

    if (typeof DOMPurify !== "undefined") {
      return DOMPurify.sanitize(str, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
    }

    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/javascript:/gi, "")
      .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
      .trim();
  }

  function sanitizeAttribute(str) {
    if (!str || typeof str !== "string") return "";
    const MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return str.replace(/[&<>"']/g, (match) => MAP[match] ?? match);
  }

  function validateValueSize(value, maxSize = 1000000) {
    if (!value) return true;
    return new Blob([String(value)]).size <= maxSize;
  }

  function sanitizeApiData(data) {
    if (!data) return null;
    const safeData = {};
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "string") {
        safeData[key] = sanitizeHTML(value);
      } else if (typeof value === "object" && value !== null) {
        safeData[key] = sanitizeApiData(value);
      } else {
        safeData[key] = value;
      }
    }
    return safeData;
  }

  function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, "");
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += Number.parseInt(cpf.charAt(i), 10) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number.parseInt(cpf.charAt(9), 10)) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) soma += Number.parseInt(cpf.charAt(i), 10) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === Number.parseInt(cpf.charAt(10), 10);
  }

  function validarIdentidade(identidade) {
    const limpa = identidade.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (!limpa.startsWith("EB")) return false;
    if (limpa.length !== 12) return false;
    return /^\d{10}$/.test(limpa.substring(2));
  }

  // S3800: retorno sempre string; S7758: codePointAt() > charCodeAt()
  function simpleHash(str) {
    if (!str) return "0";
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.codePointAt(i) ?? 0;
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  return {
    sanitizeHTML,
    sanitizeAttribute,
    validateValueSize,
    sanitizeApiData,
    validarCPF,
    validarIdentidade,
    simpleHash,
  };
})();

// S7764: globalThis > window
globalThis.SecurityUtils = SecurityUtils;
