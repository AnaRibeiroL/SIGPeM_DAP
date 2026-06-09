// ============================================================================
// ── JAVA SCRIPT: CORE - NOTIFICATIONS
//  Sistema de Toast Notifications
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const Notificacao = (function () {
  "use strict";

  let activeToast = null;
  let timeoutId   = null;

  function mostrar(mensagem, tipo = "info", duracao = 4000) {
    if (activeToast) remover(activeToast);

    // S7735: condição positiva — sanitiza quando disponível, usa literal caso contrário
    const msgSegura =
      typeof SecurityUtils === "undefined"
        ? mensagem
        : SecurityUtils.sanitizeHTML(mensagem);

    const toast = document.createElement("div");
    toast.className = `toast-notification ${tipo}`;

    const icones = {
      sucesso: '<i class="fas fa-check-circle"></i>',
      erro:    '<i class="fas fa-exclamation-triangle"></i>',
      info:    '<i class="fas fa-info-circle"></i>',
      loading: '<i class="fas fa-spinner fa-spin"></i>',
      aviso:   '<i class="fas fa-exclamation-circle"></i>',
    };

    toast.innerHTML = `
      <div class="toast-content">
        ${icones[tipo] || icones.info}
        <span>${msgSegura}</span>
      </div>
    `;

    const cores = {
      sucesso: "#10b981",
      erro:    "#ef4444",
      info:    "#3b82f6",
      loading: "#6b7280",
      aviso:   "#f59e0b",
    };

    Object.assign(toast.style, {
      position:     "fixed",
      top:          "20px",
      right:        "20px",
      zIndex:       "9999",
      background:   cores[tipo] || cores.info,
      color:        "#fff",
      padding:      "12px 24px",
      borderRadius: "8px",
      boxShadow:    "0 4px 12px rgba(0,0,0,0.15)",
      display:      "flex",
      alignItems:   "center",
      gap:          "10px",
      animation:    "slideInRight 0.3s ease forwards",
      fontSize:     "14px",
      fontWeight:   "500",
      fontFamily:   "sans-serif",
    });

    document.body.appendChild(toast);
    activeToast = toast;

    if (duracao > 0 && tipo !== "loading") {
      timeoutId = setTimeout(() => remover(toast), duracao);
    }

    return toast;
  }

  function remover(toast) {
    if (!toast) return;

    toast.style.animation = "fadeOut 0.3s ease forwards";
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
      if (activeToast === toast) {
        activeToast = null;
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = null;
      }
    }, 300);
  }

  function removerAtiva() {
    if (activeToast) remover(activeToast);
  }

  return { mostrar, remover, removerAtiva };
})();

// S7764: globalThis > window
globalThis.Notificacao = Notificacao;
