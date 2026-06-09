// ============================================================================
// ── JAVA SCRIPT: CORE - EVENT MANAGER
//  Sistema Centralizado de Eventos
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const EventManager = (function () {
  "use strict";

  // ── Constantes de seletores CSS ──────────────────────────────────────────
  const CONSTANTES = {
    CARD_MENU:        ".card-funcionalidade-menu-inicial",
    CARD_INSTITUIDOR: ".card-funcionalidade-instituidor",
    CARD_CALCULO:     ".card-funcionalidade-calculo",
    CARD_REQUERENTES: ".card-funcionalidade-requerentes",
    FILTER_MENU:      ".filter-btn-menu-inicial",
    FILTER_INSTITUIDOR: ".filter-btn-instituidor",
    FILTER_CALCULO:   ".filter-btn-calculo",
    FILTER_REQUERENTES: "#filtrosBtnsRequerentes button",
  };

  const ABAS_MAP = {
    menuInicial:         "menuInicialAba",
    cadastroInstituidor: "cadastroInstituidorAba",
    cadastroRequerentes: "cadastroRequerentesAba",
    calculoPensao:       "calculoPensaoAba",
    gerarDocumentos:     "gerarDocumentosAba",
  };

  const CSS_CLASS = {
    HIDDEN:  "hidden",
    VISIVEL: "visivel",
  };

  const _abasRenderizadas = new Set();

  // ── Inicialização lazy por aba ────────────────────────────────────────────
  // Extraído de navegarPara() para reduzir Complexidade Cognitiva (S3776).
  function _inicializarAbaLazy(destino) {
    if (_abasRenderizadas.has(destino)) return;

    if (destino === "cadastroInstituidor") {
      const ui = globalThis.UIInstituidor;
      if (ui?.renderizarTudo) {
        ui.renderizarTudo();
        ui.restaurarLocal?.();
      }
    } else if (destino === "cadastroRequerentes") {
      globalThis.UIRequerentes?.restaurarLocal?.();
    } else if (destino === "calculoPensao") {
      globalThis.UICalculo?.init?.();
    } else {
      return;
    }

    _abasRenderizadas.add(destino);
  }

  // ── Navegação ─────────────────────────────────────────────────────────────
  function navegarPara(destino) {
    const abaId = ABAS_MAP[destino];
    if (!abaId) {
      console.warn(`[EventManager] Destino desconhecido: "${destino}"`);
      return;
    }

    document.querySelectorAll(".aba").forEach((aba) => {
      aba.style.display = "none";
      aba.classList.remove("visivel");
      aba.hidden = true;
    });

    const abaAlvo = document.getElementById(abaId);
    if (!abaAlvo) {
      console.warn(`[EventManager] Elemento #${abaId} não encontrado.`);
      return;
    }

    abaAlvo.hidden = false;
    abaAlvo.style.display = "block";
    setTimeout(() => abaAlvo.classList.add("visivel"), 10);
    globalThis.scrollTo({ top: 0, behavior: "smooth" });

    _inicializarAbaLazy(destino);

    try {
      localStorage.setItem("sigpem_aba_ativa", destino);
    } catch (e) {
      console.warn("[EventManager] Não foi possível salvar o estado da aba:", e);
    }
  }

  // ── Dropdowns ─────────────────────────────────────────────────────────────
  function toggleDropdown(menuId) {
    document.querySelectorAll(".dropdown-menu").forEach((menu) => {
      if (menu.id !== menuId) {
        menu.classList.remove("show");
        const btnOther = document.querySelector(
          `.dropdown-btn[data-dropdown="${menu.id}"]`,
        );
        if (btnOther) btnOther.setAttribute("aria-expanded", "false");
      }
    });

    const menu = document.getElementById(menuId);
    if (!menu) return;

    const aberto = menu.classList.toggle("show");
    const btn = document.querySelector(`.dropdown-btn[data-dropdown="${menuId}"]`);
    if (btn) btn.setAttribute("aria-expanded", String(aberto));
  }

  function fecharTodosDropdowns() {
    document.querySelectorAll(".dropdown-menu").forEach((menu) => {
      menu.classList.remove("show");
    });
    document.querySelectorAll(".dropdown-btn").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  // ── Filtros ───────────────────────────────────────────────────────────────
  function filtrarCards(tipo, cardClass, btnClass) {
    const cards = document.querySelectorAll(cardClass);
    const btns  = document.querySelectorAll(btnClass);

    btns.forEach((btn) => {
      const isSelecionado = btn.dataset.filter === tipo;
      btn.classList.toggle("active", isSelecionado);
      btn.setAttribute("aria-pressed", String(isSelecionado));
    });

    cards.forEach((card) => {
      const cardTipo = card.dataset.tipo || card.className;
      const visivel  = tipo === "todos" || cardTipo.includes(tipo);

      if (visivel) {
        card.style.display = "flex";
        requestAnimationFrame(() => {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        });
      } else {
        card.style.opacity = "0";
        card.style.transform = "translateY(10px)";
        setTimeout(() => (card.style.display = "none"), 300);
      }
    });
  }

  // ── Busca ─────────────────────────────────────────────────────────────────
  function buscarCards(termo, cardClass) {
    const termoLower = termo.trim().toLowerCase();

    document.querySelectorAll(cardClass).forEach((card) => {
      const texto  = (card.innerText || card.textContent || "").toLowerCase();
      const visivel = termoLower === "" || texto.includes(termoLower);

      if (visivel) {
        card.style.display = "flex";
        requestAnimationFrame(() => (card.style.opacity = "1"));
      } else {
        card.style.display = "none";
        card.style.opacity = "0";
      }
    });
  }

  // ── Accordion de cards ────────────────────────────────────────────────────
  function expandirCard(cardId, gridId, suffix) {
    const grid = document.getElementById(gridId);
    const card = document.getElementById(cardId);

    if (!card || !grid) {
      console.warn(`[EventManager] expandirCard: #${cardId} ou #${gridId} não encontrado.`);
      return;
    }

    const cardClass  = `.card-funcionalidade-${suffix}`;
    const isExpanded = card.dataset.expanded === "true";

    if (isExpanded) {
      card.dataset.expanded = "false";
      grid.classList.remove("expandido");
      document.querySelectorAll(cardClass).forEach((c) => {
        c.style.display = "flex";
        setTimeout(() => (c.style.opacity = "1"), 50);
      });
    } else {
      document.querySelectorAll(cardClass).forEach((c) => {
        c.dataset.expanded = "false";
        if (c.id !== cardId) {
          c.style.opacity = "0";
          setTimeout(() => (c.style.display = "none"), 300);
        }
      });
      card.dataset.expanded = "true";
      grid.classList.add("expandido");
      setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }
  }

  // ── Toggle de formulários internos ────────────────────────────────────────
  function toggleForm(formId, iconId, btnId) {
    const form = document.getElementById(formId);
    const icon = document.getElementById(iconId);
    const btn  = document.getElementById(btnId);

    if (!form) {
      console.warn(`[EventManager] toggleForm: #${formId} não encontrado.`);
      return;
    }

    const estaOculto = form.classList.contains(CSS_CLASS.HIDDEN);

    if (estaOculto) {
      form.classList.remove(CSS_CLASS.HIDDEN);
      form.classList.add(CSS_CLASS.VISIVEL);
      if (icon) icon.className = "fas fa-chevron-up";
      if (btn)  btn.setAttribute("aria-expanded", "true");
    } else {
      form.classList.remove(CSS_CLASS.VISIVEL);
      form.classList.add(CSS_CLASS.HIDDEN);
      if (icon) icon.className = "fas fa-chevron-down";
      if (btn)  btn.setAttribute("aria-expanded", "false");
    }
  }

  // ── Limpeza de abas ───────────────────────────────────────────────────────
  function limparAba(aba) {
    const _NOMES_ABAS = {
      cadastroInstituidor: "Cadastro do Instituidor",
      cadastroRequerentes: "Cadastro de Requerentes",
      calculoPensao:       "Cálculo da Pensão",
    };
    const nomeAmigavel = _NOMES_ABAS[aba] || aba;

    if (!confirm(`Tem certeza que deseja limpar os dados da aba "${nomeAmigavel}"?`)) return;

    const uiInst = globalThis.UIInstituidor;
    if (aba === "cadastroInstituidor" && typeof uiInst?.limpar === "function") {
      uiInst.limpar();
      return;
    }

    const uiCalc = globalThis.UICalculo;
    if (aba === "calculoPensao" && typeof uiCalc?.limpar === "function") {
      uiCalc.limpar();
      return;
    }

    if (aba === "cadastroRequerentes" && globalThis.UIRequerentes) {
      globalThis.Notificacao?.mostrar(
        "Para remover beneficiários, use o botão Remover em cada card.",
        "aviso",
      );
      return;
    }

    const abaEl = document.getElementById(`${aba}Aba`);
    if (abaEl) {
      abaEl.querySelectorAll("input, select, textarea").forEach((campo) => {
        if (campo.tagName === "SELECT") campo.selectedIndex = 0;
        else campo.value = "";
        campo.classList.remove("has-value");
        campo.dispatchEvent(new Event("input", { bubbles: true }));
      });
      globalThis.Notificacao?.mostrar(
        `Dados da aba "${nomeAmigavel}" limpos com sucesso!`,
        "sucesso",
      );
    }
  }

  // ── Inicialização central ─────────────────────────────────────────────────
  function init() {
    const uiInst = globalThis.UIInstituidor;
    if (typeof uiInst?.init === "function") {
      uiInst.init();
      _abasRenderizadas.add("cadastroInstituidor");
    }

    const uiReq = globalThis.UIRequerentes;
    if (typeof uiReq?.init === "function") {
      uiReq.init();
    }

    configurarNavegacao();
    configurarDropdowns();
    configurarFiltros();
    configurarBuscas();
    configurarCards();
    configurarToggles();
    configurarBotoesAcao();
    restaurarAbaAtiva();

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".dropdown-btn")) {
        fecharTodosDropdowns();
      }
    });
  }

  // ── Restauração de estado ─────────────────────────────────────────────────
  function restaurarAbaAtiva() {
    try {
      const abaAtiva = localStorage.getItem("sigpem_aba_ativa");
      if (abaAtiva && ABAS_MAP[abaAtiva]) navegarPara(abaAtiva);
    } catch (e) {
      console.warn("[EventManager] Não foi possível restaurar a aba ativa:", e);
    }
  }

  // ── Helpers extraídos para reduzir aninhamento (S2004) ───────────────────
  function _registrarFiltroBtn(btn, cardClass, btnClass) {
    const tipo = btn.dataset.filter;
    if (tipo) btn.addEventListener("click", () => filtrarCards(tipo, cardClass, btnClass));
  }

  function _ativarBotaoFiltro(btnAtivo, seletor) {
    document.querySelectorAll(seletor).forEach((b) => {
      const isSelecionado = b === btnAtivo;
      b.classList.toggle("active", isSelecionado);
      b.setAttribute("aria-pressed", String(isSelecionado));
    });
  }

  // ── Configurações individuais ─────────────────────────────────────────────
  function configurarNavegacao() {
    document.querySelectorAll("[data-navegar]").forEach((el) => {
      const destino = el.dataset.navegar;
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navegarPara(destino);
      });
    });

    document.body.addEventListener("click", (e) => {
      const alvo = e.target.closest("[data-navegar]");
      if (!alvo || alvo.dataset.listenerAttached) return;
      e.preventDefault();
      navegarPara(alvo.dataset.navegar);
    });
  }

  // Fecha o dropdown quando o ponteiro não está sobre o botão nem sobre o menu.
  // Pequeno atraso permite mover o cursor do botão para o menu sem fechar.
  function _configurarHoverDropdown(btn, menu, menuId) {
    let timer = null;
    const agendarFecho = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // S6582: só fecha se realmente nenhum dos dois está sob o cursor
        if (!btn.matches(":hover") && !menu.matches(":hover")) {
          menu.classList.remove("show");
          btn.setAttribute("aria-expanded", "false");
        }
      }, 180);
    };
    const cancelarFecho = () => clearTimeout(timer);

    [btn, menu].forEach((el) => {
      el.addEventListener("mouseleave", agendarFecho);
      el.addEventListener("mouseenter", cancelarFecho);
    });
  }

  function configurarDropdowns() {
    document.querySelectorAll(".dropdown-btn[data-dropdown]").forEach((btn) => {
      const menuId = btn.dataset.dropdown;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleDropdown(menuId);
      });
      btn.setAttribute("aria-expanded", "false");

      const menu = document.getElementById(menuId);
      if (menu) _configurarHoverDropdown(btn, menu, menuId);
    });
  }

  function configurarFiltros() {
    // ── Filtros do Instituidor ────────────────────────────────────────────
    const SEL_INST = "#filtrosBtnsInstituidor .filter-btn-instituidor";
    document.querySelectorAll(SEL_INST).forEach((btn) => {
      const tipo = btn.dataset.filter;
      if (!tipo) return;
      btn.addEventListener("click", () => {
        _ativarBotaoFiltro(btn, SEL_INST);
        const tipoNorm = tipo === "todos" ? "infPessoaisInstituidor" : tipo;
        globalThis.UIInstituidor?.ativarCard?.(tipoNorm);
      });
    });

    // ── Filtros da aba Cálculo ────────────────────────────────────────────
    const SEL_CALC = "#filtrosBtnsCalculo .filter-btn-calculo";
    document.querySelectorAll(SEL_CALC).forEach((btn) => {
      const tipo = btn.dataset.filter;
      if (!tipo) return;
      btn.addEventListener("click", () => {
        _ativarBotaoFiltro(btn, SEL_CALC);
        globalThis.UICalculo?.ativarCard?.(tipo);
      });
    });

    // ── Menu Inicial e Requerentes ────────────────────────────────────────
    const configsFiltros = [
      { seletor: "#filtrosBtnsMenuInicial .filter-btn-menu-inicial", cardClass: CONSTANTES.CARD_MENU,        btnClass: CONSTANTES.FILTER_MENU        },
      { seletor: "#filtrosBtnsRequerentes button[data-filter]",      cardClass: CONSTANTES.CARD_REQUERENTES, btnClass: CONSTANTES.FILTER_REQUERENTES },
    ];

    // S2004: função nomeada elimina 5º nível de aninhamento
    configsFiltros.forEach(({ seletor, cardClass, btnClass }) => {
      document.querySelectorAll(seletor).forEach((btn) => _registrarFiltroBtn(btn, cardClass, btnClass));
    });
  }

  function configurarBuscas() {
    const buscas = [
      { id: "searchInputMenuInicial",  cardClass: CONSTANTES.CARD_MENU },
      { id: "searchInputInstituidor",  cardClass: CONSTANTES.CARD_INSTITUIDOR },
      { id: "searchInputRequerentes",  cardClass: CONSTANTES.CARD_REQUERENTES },
    ];

    buscas.forEach(({ id, cardClass }) => {
      const input = document.getElementById(id);
      if (input) {
        input.addEventListener("input", (e) => buscarCards(e.target.value, cardClass));
      }
    });

    // Busca do Cálculo — restrita ao card ativo
    const searchCalculo = document.getElementById("searchInputCalculo");
    if (searchCalculo && !searchCalculo._calculoBuscaHandler) {
      searchCalculo._calculoBuscaHandler = (e) => {
        const termo  = e.target.value.trim().toLowerCase();
        const abaEl  = document.getElementById("calculoPensaoAba");
        if (!abaEl) return;
        const cardAtivo = abaEl.querySelector(".card-calculo--ativo");
        if (!cardAtivo) return;
        cardAtivo.querySelectorAll(".campo-flutuante").forEach((campo) => {
          const texto = (campo.innerText || campo.textContent || "").toLowerCase();
          campo.style.display = !termo || texto.includes(termo) ? "" : "none";
        });
      };
      searchCalculo.addEventListener("input", searchCalculo._calculoBuscaHandler);
    }
  }

  function configurarCards() {
    // Cards Cálculo — estáticos no HTML
    document.querySelectorAll(CONSTANTES.CARD_CALCULO).forEach((card) => {
      if (!card.id) return;
      const header = card.querySelector(".card-header-calculo");
      if (header) {
        header.addEventListener("click", (e) => {
          e.stopPropagation();
          expandirCard(card.id, "funcionalidadesGridCalculo", "calculo");
        });
      }
    });

    // Cards Requerentes — dinâmicos (event delegation)
    document.body.addEventListener("click", (e) => {
      const headerReq = e.target.closest(".card-header-requerentes");
      if (!headerReq) return;
      if (e.target.closest(".botoes-container-requerente")) return;
      const card = headerReq.closest(CONSTANTES.CARD_REQUERENTES);
      if (card?.id) {
        e.stopPropagation();
        expandirCard(card.id, "listaRequerentes", "requerentes");
      }
    });
  }

  function configurarToggles() {
    const ui = globalThis.UIInstituidor;
    const togglesInstituidor = ui
      ? [
          { btnId: ui.BTN_IDS.infPessoais,  formId: ui.FORM_IDS.infPessoais,  iconId: ui.ICON_IDS.infPessoais  },
          { btnId: ui.BTN_IDS.temposServico, formId: ui.FORM_IDS.temposServico, iconId: ui.ICON_IDS.temposServico },
          { btnId: ui.BTN_IDS.reservaRemun,  formId: ui.FORM_IDS.reservaRemun,  iconId: ui.ICON_IDS.reservaRemun  },
          { btnId: ui.BTN_IDS.reforma,       formId: ui.FORM_IDS.reforma,       iconId: ui.ICON_IDS.reforma       },
          { btnId: ui.BTN_IDS.rbghi,         formId: ui.FORM_IDS.rbghi,         iconId: ui.ICON_IDS.rbghi         },
        ]
      : [
          { btnId: "toggleCadastroInstituidorBtn", formId: "cadastroInstituidorForm",  iconId: "toggleCadastroInstituidorIcon" },
          { btnId: "toggleTemposServicoBtn",        formId: "TemposServicoForm",        iconId: "toggleTemposServicoIcon"       },
          { btnId: "toggleReservaRemuneradaBtn",    formId: "ReservaRemuneradaForm",    iconId: "toggleReservaRemuneradaIcon"   },
          { btnId: "toggleReformaBtn",              formId: "ReformaForm",              iconId: "toggleReformaIcon"             },
          { btnId: "toggleRBGHIBtn",                formId: "RBGHIForm",                iconId: "toggleRBGHIIcon"               },
        ];

    const togglesCalculo = [
      { btnId: "toggleInformacoesFuncionaisBtn", formId: "informacoesFuncionaisForm", iconId: "toggleInformacoesFuncionaisIcon" },
      { btnId: "toggleCalculoPensaoBtn",         formId: "calculoPensaoForm",         iconId: "toggleCalculoPensaoIcon"         },
    ];

    [...togglesInstituidor, ...togglesCalculo].forEach(({ btnId, formId, iconId }) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleForm(formId, iconId, btnId);
        });
      }
    });
  }

  function configurarBotoesAcao() {
    document.querySelectorAll(".dropdown-item[data-limpar]").forEach((item) => {
      const aba = item.dataset.limpar;
      item.addEventListener("click", () => limparAba(aba));
    });

    document.body.addEventListener("click", (e) => {
      const btnAlvo = e.target.closest("button");
      if (!btnAlvo) return;

      const uiReq = globalThis.UIRequerentes;
      if (!uiReq) return;

      switch (btnAlvo.id) {
        case "btnIncluirRequerente":
          uiReq.adicionar("requerente");
          break;
        case "btnIncluirRenuncia":
          uiReq.adicionar("renuncia");
          break;
        case "btnIncluirCotaReserva":
          uiReq.adicionar("cota_reserva");
          break;
        case "btnIncluirPensionistaFalecida":
          uiReq.adicionar("pensionista_falecida");
          break;
        default:
          break;
      }
    });
  }

  // ── API pública do módulo ─────────────────────────────────────────────────
  return {
    init,
    navegarPara,
    toggleDropdown,
    fecharTodosDropdowns,
    filtrarCards,
    expandirCard,
    toggleForm,
    limparAba,
    buscarCards,
  };
})();

if (typeof globalThis !== "undefined") {
  globalThis.EventManager = EventManager;
}
