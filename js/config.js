// ============================================================================
// ── JAVA SCRIPT: CONFIGURAÇÃO CENTRALIZADA - URLs E DOMÍNIOS
// Destinado estritamente a configurações globais do sistema
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

// Verifica se já existe para evitar duplicação
if (globalThis.CONFIG === undefined) {
  const CONFIG = {
    // ═══════════════════════════════════════════════════════════════════════════
    // GOOGLE SHEETS - APIs de Dados
    // ═══════════════════════════════════════════════════════════════════════════
    GOOGLE_SHEETS: {
      SHEET_ID: '1aoNkeVqj2mJQVKsJyrf29QexwbEPq2jStxZO8hsT_Xo',
      BASE_URL: 'https://docs.google.com/spreadsheets/d/',
      GVIZ_URL: '/gviz/tq?tqx=out:json&sheet=',

      // Método para construir URL completa
      getSheetUrl: function (sheetName) {
        return this.BASE_URL + this.SHEET_ID + this.GVIZ_URL + sheetName;
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // GOOGLE APPS SCRIPT - Macros para Processamento
    // ═══════════════════════════════════════════════════════════════════════════
    GOOGLE_APPS_SCRIPT: {
      MACRO_URL:
        'https://script.google.com/macros/s/AKfycbz58ezRtqIQqDXCJCNtnEe1taBGHZtICddeqqS3SdTCgGlVLrZEfjHcKIsitZ3GLlo_/exec',
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // PARECER - Geração e registro do número do Parecer (planilha "PARECER")
    //   • SHEET_ID/ABA → leitura (GViz) dos números já usados, evitando repetição.
    //   • ENDPOINT     → Web App do Apps Script que grava a linha de forma ATÔMICA
    //                    (LockService) e devolve o número gerado. Publique o script
    //                    de apps-script/parecer.gs e cole aqui a URL .../exec.
    // ═══════════════════════════════════════════════════════════════════════════
    PARECER: {
      SHEET_ID: '1vAmKoNyxFxl31RRq09fytp-Edu-1dXvsKODWvrLLphQ',
      ABA: 'PARECER',
      ENDPOINT: '', // ← cole aqui a URL do Web App do Apps Script (.../exec)
      getLeituraUrl: function () {
        return (
          'https://docs.google.com/spreadsheets/d/' +
          this.SHEET_ID +
          '/gviz/tq?tqx=out:json&sheet=' +
          encodeURIComponent(this.ABA)
        );
      },
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // GOOGLE FONTS - Tipografia
    // ═══════════════════════════════════════════════════════════════════════════
    GOOGLE_FONTS: {
      PRECONNECT: 'https://fonts.googleapis.com',
      PRECONNECT_STATIC: 'https://fonts.gstatic.com',
      CSS_URL: 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;600;700&display=swap',
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // CDNs - Bibliotecas Externas
    // ═══════════════════════════════════════════════════════════════════════════
    CDN: {
      FONT_AWESOME: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',

      // DOMPurify - Sanitização de HTML
      DOMPURIFY: 'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.0.6/purify.min.js',

      // Docxtemplater - Geração de DOCX
      PIZZIP_CLOUDFLARE: 'https://cdnjs.cloudflare.com/ajax/libs/pizzip/3.1.6/pizzip.min.js',
      DOCXTEMPLATER_CLOUDFLARE: 'https://cdnjs.cloudflare.com/ajax/libs/docxtemplater/3.42.3/docxtemplater.min.js',

      // FileSaver - Download de Arquivos
      FILESAVER: 'https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js',

      // SweetAlert2 - Notificações
      SWEETALERT2: 'https://cdn.jsdelivr.net/npm/sweetalert2@11',

      // Alternativas (Unpkg)
      PIZZIP_UNPKG: 'https://unpkg.com/pizzip@3.0.6/dist/pizzip.min.js',
      DOCXTEMPLATER_UNPKG: 'https://unpkg.com/docxtemplater@3.29.0/build/docxtemplater.js',
      FILESAVER_UNPKG: 'https://unpkg.com/file-saver@2.0.5/dist/FileSaver.min.js',
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // REDES SOCIAIS E CONTATO
    // ═══════════════════════════════════════════════════════════════════════════
    CONTACT: {
      WHATSAPP:
        'https://wa.me/556120355991?text=Olá,%20gostaria%20de%20informações%20sobre%20a%20Ferramenta%20de%20Concessão%20de%20Pensão%20Militar',
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // TIMEOUTS E LIMITES
    // ═══════════════════════════════════════════════════════════════════════════
    TIMEOUTS: {
      API_REQUEST: 10000, // 10 segundos
      FETCH_DEFAULT: 15000, // 15 segundos
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // AMBIENTES
    // ═══════════════════════════════════════════════════════════════════════════
    ENVIRONMENT: {
      DEVELOPMENT: 'development',
      PRODUCTION: 'production',
      CURRENT: 'production',
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // TÍTULO DO SISTEMA
    // ═══════════════════════════════════════════════════════════════════════════
    TITULO_FIXO: 'SIGPeM-EB - Sistema de Gestão de Pensão Militar',

    // ═══════════════════════════════════════════════════════════════════════════
    // AUTO SAVE
    // ═══════════════════════════════════════════════════════════════════════════
    AUTO_SAVE_DELAY: 1000,
    STORAGE_KEY: 'sigpem_dados',
  };

  // Exporta para uso global
  globalThis.CONFIG = CONFIG;
}
