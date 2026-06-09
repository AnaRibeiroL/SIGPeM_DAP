// ============================================================================
// ── JAVA SCRIPT: MODULO - API MANAGER
// Gerenciamento de Dados do Google Sheets
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

const APIManager = (function () {
  "use strict";

  // ── Constantes de categoria ──────────────────────────────────────────────
  const CONSTANTES = {
    GRADUACOES: "GRADUAÇÕES",
    POSTOS: "POSTOS",
    ARMAS: "ARMA",
    QUADROS: "QUADRO",
    SERVICOS: "SERVIÇO",
    TIPO_REFORMA: "TIPO_REFORMA",
    REGIOES: "REGIÕES MILITARES",
    ORGAOS: "ORGÃOS",
    SVPR: "SVPR",
    SVPGu: "SVPGu",
    CONDICAO_MILITAR: "CONDICAO_MILITAR",
    CONTRIBUICAO_PENSAO: "CONTRIBUICAO_PENSAO",
    ADC_HABILITACAO: "ADC_HABILITACAO",
    GRAU_PARENTESCO: "GRAU_PARENTESCO",
    ADC_PERMANENCIA: "ADC_PERMANENCIA",
    ADC_C_ORGANICA: "ADC_C_ORGANICA",
    UFS: "UF",
    ESTADO_CIVIL: "ESTADO_CIVIL",
    TIPOS_PROCESSOS: "TIPOS_PROCESSOS",
    TIPOS_BANCOS: "TIPOS_BANCOS",
  };

  // ── Cache em memória ─────────────────────────────────────────────────────
  const cache = {
    postos: [],
    armas: [],
    condicoesMil: [],
    tipReforma: [],
    contribuicaoPensao: [],
    adcHabilitacao: [],
    adcPermanencia: [],
    adcCOrganica: [],
    regioes: [],
    orgaos: [],
    ufs: [],
    grauParentesco: [],
    estadoCivil: [],
    tiposProcessos: [],
    tiposBancos: [],
  };

  // ========== UTILS ==========
  const Utils = {
    parseGoogleResponse: (text) => {
      try {
        const jsonText = text
          .replace(/^\/\*O_o\*\/\s*/, "")
          .replace(/google\.visualization\.Query\.setResponse\((.*)\);$/, "$1");
        return JSON.parse(jsonText);
      } catch (e) {
        throw new Error("Falha ao processar JSON da API: " + e.message);
      }
    },

    safeString: (val) => {
      if (val === null || val === undefined) return "";
      return String(val).trim();
    },

    populateSelect: (selectId, optionsArray, createOptionFn) => {
      const select = document.getElementById(selectId);
      if (!select) return;

      const valorAtual = select.value;

      select.innerHTML = "";

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "";
      select.appendChild(placeholder);

      const fragment = document.createDocumentFragment();
      optionsArray.forEach((item) => {
        const result = createOptionFn(item);
        if (result) fragment.appendChild(result);
      });
      select.appendChild(fragment);

      select.selectedIndex = 0;

      if (valorAtual) {
        const optionExists = Array.from(select.options).some(
          (opt) => !opt.disabled && opt.value === valorAtual,
        );
        if (optionExists) select.value = valorAtual;
      }
    },
  };

  // ========== HELPERS ==========
  const Helpers = {
    determinarCategoriaPosto: (sigla) => {
      if (!sigla) return CONSTANTES.GRADUACOES;
      const desc = sigla.toUpperCase();
      if (desc.includes("ST")) return CONSTANTES.GRADUACOES;
      const postosChave = [
        "GEN EX INAT", "GEN EX", "GEN DIV", "GEN BDA",
        "CEL", "TC", "MAJ", "CAP",
        "1° TEN", "1º TEN", "2° TEN", "2º TEN", "ASP",
      ];
      if (postosChave.some((p) => desc.includes(p))) return CONSTANTES.POSTOS;
      return CONSTANTES.GRADUACOES;
    },

    determinarCategoriaArma: (descricao) => {
      const desc = descricao.toUpperCase();
      if (desc.includes("QEM") || desc.includes("QAO") || desc.includes("QCO") || desc.includes("QUADRO")) return "Quadro";
      if (desc.includes("SAÚDE") || desc.includes("CAPELÃO") || desc.includes("TAIFEIRO")) return "Serviço";
      return "Arma";
    },

    determinarCategoriaOrgaos: (sigla) => {
      if (!sigla) return CONSTANTES.SVPGu;
      const desc = sigla.toUpperCase();
      const svprChave = [
        "CMDO 1ª RM","CMDO 2ª RM","CMDO 3ª RM","CMDO 4ª RM",
        "CMDO 5ª RM","CMDO 6ª RM","CMDO 7ª RM","CMDO 8ª RM",
        "CMDO 9ª RM","CMDO 10ª RM","CMDO 11ª RM","CMDO 12ª RM",
      ];
      if (svprChave.some((o) => desc.includes(o))) return CONSTANTES.SVPR;
      return CONSTANTES.SVPGu;
    },
  };

  // ========== DADOS DE FALLBACK ==========

  const Fallbacks = {
    postos: () => [
      {
        id: 1,
        codigo: '01',
        sigla: 'Gen Ex Inat',
        descricao: 'General de Exército na inatividade',
        umPostoAcima: 'Gen Ex Inat',
        doisPostosAcima: 'Gen Ex Inat',
        soldo2024: 'R$ 14.030,00',
        soldo2025: 'R$ 14.661,00',
        soldo2026: 'R$ 15.321,00',
        adcDispMil: '41%',
        adcMil: '28%',
        categoria: 'POSTOS',
      },
      {
        id: 2,
        codigo: '02',
        sigla: 'Gen Ex',
        descricao: 'General de Exército',
        umPostoAcima: 'Gen Ex Inat',
        doisPostosAcima: 'Gen Ex Inat',
        soldo2024: 'R$ 13.471,00',
        soldo2025: 'R$ 14.077,00',
        soldo2026: 'R$ 14.711,00',
        adcDispMil: '41%',
        adcMil: '28%',
        categoria: 'POSTOS',
      },
      {
        id: 3,
        codigo: '03',
        sigla: 'Gen Div',
        descricao: 'General de Divisão',
        umPostoAcima: 'Gen Ex',
        doisPostosAcima: 'Gen Ex Inat',
        soldo2024: 'R$ 12.912,00',
        soldo2025: 'R$ 13.493,00',
        soldo2026: 'R$ 14.100,00',
        adcDispMil: '38%',
        adcMil: '28%',
        categoria: 'POSTOS',
      },
      {
        id: 4,
        codigo: '04',
        sigla: 'Gen Bda',
        descricao: 'General de Brigada',
        umPostoAcima: 'Gen Div',
        doisPostosAcima: 'Gen Ex',
        soldo2024: 'R$ 12.490,00',
        soldo2025: 'R$ 13.052,00',
        soldo2026: 'R$ 13.639,00',
        adcDispMil: '35%',
        adcMil: '28%',
        categoria: 'POSTOS',
      },
      {
        id: 5,
        codigo: '05',
        sigla: 'Cel',
        descricao: 'Coronel',
        umPostoAcima: 'Gen Bda',
        doisPostosAcima: 'Gen Div',
        soldo2024: 'R$ 11.451,00',
        soldo2025: 'R$ 11.966,00',
        soldo2026: 'R$ 12.505,00',
        adcDispMil: '32%',
        adcMil: '25%',
        categoria: 'POSTOS',
      },
      {
        id: 6,
        codigo: '06',
        sigla: 'TC',
        descricao: 'Tenente-Coronel',
        umPostoAcima: 'Cel',
        doisPostosAcima: 'Gen Bda',
        soldo2024: 'R$ 11.250,00',
        soldo2025: 'R$ 11.756,00',
        soldo2026: 'R$ 12.285,00',
        adcDispMil: '26%',
        adcMil: '25%',
        categoria: 'POSTOS',
      },
      {
        id: 7,
        codigo: '07',
        sigla: 'Maj',
        descricao: 'Major',
        umPostoAcima: 'TC',
        doisPostosAcima: 'Cel',
        soldo2024: 'R$ 11.088,00',
        soldo2025: 'R$ 11.587,00',
        soldo2026: 'R$ 12.108,00',
        adcDispMil: '20%',
        adcMil: '25%',
        categoria: 'POSTOS',
      },
      {
        id: 8,
        codigo: '08',
        sigla: 'Cap',
        descricao: 'Capitão',
        umPostoAcima: 'Major',
        doisPostosAcima: 'TC',
        soldo2024: 'R$  9.135,00',
        soldo2025: 'R$  9.546,00',
        soldo2026: 'R$  9.976,00',
        adcDispMil: '12%',
        adcMil: '22%',
        categoria: 'POSTOS',
      },
      {
        id: 9,
        codigo: '08',
        sigla: 'Cap QAO',
        descricao: 'Capitão QAO',
        umPostoAcima: 'Maj',
        doisPostosAcima: 'TC',
        soldo2024: 'R$  9.135,00',
        soldo2025: 'R$  9.546,00',
        soldo2026: 'R$  9.976,00',
        adcDispMil: '32%',
        adcMil: '22%',
        categoria: 'POSTOS',
      },
      {
        id: 10,
        codigo: '09',
        sigla: '1° Ten',
        descricao: 'Primeiro-Tenente',
        umPostoAcima: 'Cap',
        doisPostosAcima: 'Maj',
        soldo2024: 'R$  8.245,00',
        soldo2025: 'R$  8.616,00',
        soldo2026: 'R$  9.004,00',
        adcDispMil: '6%',
        adcMil: '19%',
        categoria: 'POSTOS',
      },
      {
        id: 11,
        codigo: '09',
        sigla: '1° Ten QAO',
        descricao: 'Primeiro-Tenente QAO',
        umPostoAcima: 'Cap',
        doisPostosAcima: 'Maj',
        soldo2024: 'R$  8.245,00',
        soldo2025: 'R$  8.616,00',
        soldo2026: 'R$  9.004,00',
        adcDispMil: '32%',
        adcMil: '19%',
        categoria: 'POSTOS',
      },
      {
        id: 12,
        codigo: '10',
        sigla: '2° Ten',
        descricao: 'Segundo-Tenente',
        umPostoAcima: '1° Ten',
        doisPostosAcima: 'Cap',
        soldo2024: 'R$  7.490,00',
        soldo2025: 'R$  7.827,00',
        soldo2026: 'R$  8.179,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'POSTOS',
      },
      {
        id: 13,
        codigo: '10',
        sigla: '2° Ten QAO',
        descricao: 'Segundo-Tenente QAO',
        umPostoAcima: '1° Ten',
        doisPostosAcima: 'Cap',
        soldo2024: 'R$  7.490,00',
        soldo2025: 'R$  7.827,00',
        soldo2026: 'R$  8.179,00',
        adcDispMil: '32%',
        adcMil: '19%',
        categoria: 'POSTOS',
      },
      {
        id: 14,
        codigo: '11',
        sigla: 'Asp Of',
        descricao: 'Aspirante-a-Oficial',
        umPostoAcima: '2° Ten',
        doisPostosAcima: '1° Ten',
        soldo2024: 'R$  7.315,00',
        soldo2025: 'R$  7.644,00',
        soldo2026: 'R$  7.988,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'POSTOS',
      },
      {
        id: 15,
        codigo: '12',
        sigla: 'Cad Ult Ano',
        descricao: 'Cadete Último Ano',
        umPostoAcima: 'Cad Ult Ano',
        doisPostosAcima: 'Cad Ult Ano',
        soldo2024: 'R$  1.630,00',
        soldo2025: 'R$  1.703,00',
        soldo2026: 'R$  1.780,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 16,
        codigo: '13',
        sigla: 'Cad 3º Ano',
        descricao: 'Cadete de 3º Ano',
        umPostoAcima: 'Cad 3º Ano',
        doisPostosAcima: 'Cad 3º Ano',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 17,
        codigo: '13',
        sigla: 'Cad 2º Ano',
        descricao: 'Cadete de 2º Ano',
        umPostoAcima: 'Cad 2º Ano',
        doisPostosAcima: 'Cad 2º Ano',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 18,
        codigo: '13',
        sigla: 'Cad 1º Ano',
        descricao: 'Cadete de 1º Ano',
        umPostoAcima: 'Cad 1º Ano',
        doisPostosAcima: 'Cad 1º Ano',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '5%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 19,
        codigo: '14',
        sigla: 'Al CPOR',
        descricao: 'Aluno CPOR',
        umPostoAcima: 'Al CPOR',
        doisPostosAcima: 'Al CPOR',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '0%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 20,
        codigo: '14',
        sigla: 'Al NPOR',
        descricao: 'Aluno NPOR',
        umPostoAcima: 'Al NPOR',
        doisPostosAcima: 'Al NPOR',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '0%',
        adcMil: '19%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 21,
        codigo: '14',
        sigla: 'Al IME 2º Ano',
        descricao: 'Aluno IME 2º Ano',
        umPostoAcima: 'Al IME 2º Ano',
        doisPostosAcima: 'Al IME 2º Ano',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '0%',
        adcMil: '0%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 22,
        codigo: '14',
        sigla: 'Al IME 1º Ano',
        descricao: 'Aluno IME 1º Ano',
        umPostoAcima: 'Al IME 1º Ano',
        doisPostosAcima: 'Al IME 1º Ano',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '0%',
        adcMil: '0%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 23,
        codigo: '14',
        sigla: 'Al IME',
        descricao: 'Aluno IME',
        umPostoAcima: 'Al IME',
        doisPostosAcima: 'Al IME',
        soldo2024: 'R$  1.334,00',
        soldo2025: 'R$  1.394,00',
        soldo2026: 'R$  1.457,00',
        adcDispMil: '0%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 24,
        codigo: '15',
        sigla: 'Al Es F S',
        descricao: 'Aluno de Escola de Formação de Sargentos',
        umPostoAcima: 'Al Es F S',
        doisPostosAcima: 'Al Es F S',
        soldo2024: 'R$  1.199,00',
        soldo2025: 'R$  1.253,00',
        soldo2026: 'R$  1.309,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 25,
        codigo: '16',
        sigla: 'Al EsPCEx Ult Ano',
        descricao: 'Aluno de Escola Preparatória de Cadetes Último Ano',
        umPostoAcima: 'Al EsPCEx Ult Ano',
        doisPostosAcima: 'Al EsPCEx Ult Ano',
        soldo2024: 'R$  1.199,00',
        soldo2025: 'R$  1.253,00',
        soldo2026: 'R$  1.309,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 26,
        codigo: '16',
        sigla: 'Al EsPCEx 3º Ano',
        descricao: 'Aluno de Escola Preparatória de Cadetes 3º Ano',
        umPostoAcima: 'Al EsPCEx 3º Ano',
        doisPostosAcima: 'Al EsPCEx 3º Ano',
        soldo2024: 'R$  1.185,00',
        soldo2025: 'R$  1.238,00',
        soldo2026: 'R$  1.294,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 27,
        codigo: '16',
        sigla: 'Al EsPCEx 2º Ano',
        descricao: 'Aluno de Escola Preparatória de Cadetes 2º Ano',
        umPostoAcima: 'Al EsPCEx 2º Ano',
        doisPostosAcima: 'Al EsPCEx 2º Ano',
        soldo2024: 'R$  1.185,00',
        soldo2025: 'R$  1.238,00',
        soldo2026: 'R$  1.294,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 28,
        codigo: '16',
        sigla: 'Al EsPCEx 1º Ano',
        descricao: 'Aluno de Escola Preparatória de Cadetes 1º Ano',
        umPostoAcima: 'Al EsPCEx 1º Ano',
        doisPostosAcima: 'Al EsPCEx 1º Ano',
        soldo2024: 'R$  1.185,00',
        soldo2025: 'R$  1.238,00',
        soldo2026: 'R$  1.294,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 29,
        codigo: '18',
        sigla: 'ST',
        descricao: 'Subtenente',
        umPostoAcima: '2° Ten',
        doisPostosAcima: '1° Ten',
        soldo2024: 'R$  6.169,00',
        soldo2025: 'R$  6.447,00',
        soldo2026: 'R$  6.737,00',
        adcDispMil: '32%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 30,
        codigo: '19',
        sigla: '1° Sgt',
        descricao: 'Primeiro-Sargento',
        umPostoAcima: 'ST',
        doisPostosAcima: '2° Ten',
        soldo2024: 'R$  5.483,00',
        soldo2025: 'R$  5.730,00',
        soldo2026: 'R$  5.988,00',
        adcDispMil: '20%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 31,
        codigo: '20',
        sigla: '2° Sgt',
        descricao: 'Segundo-Sargento',
        umPostoAcima: '1° Sgt',
        doisPostosAcima: 'ST',
        soldo2024: 'R$  4.770,00',
        soldo2025: 'R$  4.985,00',
        soldo2026: 'R$  5.209,00',
        adcDispMil: '12%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 32,
        codigo: '20',
        sigla: '2° Sgt QE',
        descricao: 'Segundo-Sargento QE',
        umPostoAcima: '1° Sgt',
        doisPostosAcima: 'ST',
        soldo2024: 'R$  4.770,00',
        soldo2025: 'R$  4.985,00',
        soldo2026: 'R$  5.209,00',
        adcDispMil: '26%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 33,
        codigo: '21',
        sigla: '3° Sgt',
        descricao: 'Terceiro-Sargento',
        umPostoAcima: '2° Sgt',
        doisPostosAcima: '1° Sgt',
        soldo2024: 'R$  3.825,00',
        soldo2025: 'R$  3.997,00',
        soldo2026: 'R$  4.177,00',
        adcDispMil: '6%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 34,
        codigo: '21',
        sigla: '3° Sgt QE',
        descricao: 'Terceiro-Sargento QE',
        umPostoAcima: '2° Sgt',
        doisPostosAcima: '1° Sgt',
        soldo2024: 'R$  3.825,00',
        soldo2025: 'R$  3.997,00',
        soldo2026: 'R$  4.177,00',
        adcDispMil: '16%',
        adcMil: '16%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 35,
        codigo: '22',
        sigla: 'Cb Eng',
        descricao: 'Cabo Engajado',
        umPostoAcima: '3° Sgt',
        doisPostosAcima: '2° Sgt',
        soldo2024: 'R$  2.627,00',
        soldo2025: 'R$  2.745,00',
        soldo2026: 'R$  2.869,00',
        adcDispMil: '6%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 36,
        codigo: '23',
        sigla: 'Cb N Eng',
        descricao: 'Cabo Não Engajado (EV)',
        umPostoAcima: 'Cb N Eng',
        doisPostosAcima: 'Cb N Eng',
        soldo2024: 'R$  1.078,00',
        soldo2025: 'R$  1.127,00',
        soldo2026: 'R$  1.177,00',
        adcDispMil: '6%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 37,
        codigo: '24',
        sigla: 'Sd Pqdt',
        descricao: 'Soldado Paraquedista Engajado',
        umPostoAcima: 'Cb Eng',
        doisPostosAcima: '3° Sgt',
        soldo2024: 'R$  1.926,00',
        soldo2025: 'R$  2.013,00',
        soldo2026: 'R$  2.103,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 38,
        codigo: '25',
        sigla: 'Sd Cl (Clar/Corn) Eng',
        descricao: 'Soldado Clarim/Corneteiro Engajado',
        umPostoAcima: 'Cb Eng',
        doisPostosAcima: '3° Sgt',
        soldo2024: 'R$  1.765,00',
        soldo2025: 'R$  1.844,00',
        soldo2026: 'R$  1.927,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 39,
        codigo: '26',
        sigla: 'Sd Cl (Clar/Corn) EV',
        descricao: 'Soldado Clarim/Corneteiro EV',
        umPostoAcima: 'Sd Cl (Clar/Corn) EV',
        doisPostosAcima: 'Sd Cl (Clar/Corn) EV',
        soldo2024: 'R$  1.078,00',
        soldo2025: 'R$  1.127,00',
        soldo2026: 'R$  1.177,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 40,
        codigo: '27',
        sigla: 'Sd Ex Eng',
        descricao: 'Soldado do Exército Engajado Qualificado',
        umPostoAcima: 'Cb Eng',
        doisPostosAcima: '3° Sgt',
        soldo2024: 'R$  1.765,00',
        soldo2025: 'R$  1.844,00',
        soldo2026: 'R$  1.927,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 41,
        codigo: '28',
        sigla: 'Sd EV',
        descricao: 'Soldado Recruta (Efetivo Variável)',
        umPostoAcima: 'Sd EV',
        doisPostosAcima: 'Sd EV',
        soldo2024: 'R$  1.078,00',
        soldo2025: 'R$  1.127,00',
        soldo2026: 'R$  1.177,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 42,
        codigo: '29',
        sigla: 'Taif Mor',
        descricao: 'Taifeiro-Mor',
        umPostoAcima: '3° Sgt',
        doisPostosAcima: '2° Sgt',
        soldo2024: 'R$  2.627,00',
        soldo2025: 'R$  2.745,00',
        soldo2026: 'R$  2.869,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 43,
        codigo: '30',
        sigla: 'Taif 1 CL',
        descricao: 'Taifeiro de Primeira Classe',
        umPostoAcima: 'Taif Mor',
        doisPostosAcima: '3° Sgt',
        soldo2024: 'R$  2.325,00',
        soldo2025: 'R$  2.430,00',
        soldo2026: 'R$  2.539,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 44,
        codigo: '31',
        sigla: 'Taif 2 CL',
        descricao: 'Taifeiro de Segunda Classe',
        umPostoAcima: 'Taif 1 CL',
        doisPostosAcima: 'Taif Mor',
        soldo2024: 'R$  2.210,00',
        soldo2025: 'R$  2.309,00',
        soldo2026: 'R$  2.413,00',
        adcDispMil: '5%',
        adcMil: '13%',
        categoria: 'GRADUAÇÕES',
      },
      {
        id: 45,
        codigo: '32',
        sigla: 'Sd Eng N Esp',
        descricao: 'Soldado Engajado Não Especialista',
        umPostoAcima: 'Sd Eng N Esp',
        doisPostosAcima: 'Sd Eng N Esp',
        soldo2024: 'R$  1.765,00',
        soldo2025: 'R$  1.844,00',
        soldo2026: 'R$  1.927,00',
        adcDispMil: '0%',
        adcMil: '0%',
        categoria: 'GRADUAÇÕES',
      },
    ],

    armas: () => [
      { id: 1, cod: '05', descricao: 'Oficial General', categoria: 'Arma' },
      { id: 2, cod: '10', descricao: 'Aluno da EsPCEx', categoria: 'Arma' },
      { id: 3, cod: '10', descricao: 'Cadete da AMAN', categoria: 'Arma' },
      { id: 4, cod: '10', descricao: 'Oficial de Carreira da AMAN', categoria: 'Arma' },
      { id: 11, cod: '45', descricao: 'Aluno do CPOR', categoria: 'Arma' },
      { id: 12, cod: '45', descricao: 'Aluno do NPOR', categoria: 'Arma' },
      { id: 13, cod: '50', descricao: 'Oficial Temporário', categoria: 'Arma' },
      { id: 14, cod: '55', descricao: '(Oficiais) - Não enquadrado nas demais situações', categoria: 'Arma' },
      {
        id: 15,
        cod: '65',
        descricao: 'Praça de Graduação igual ou superior a 3º Sargento de Carreira',
        categoria: 'Arma',
      },
      { id: 16, cod: '65', descricao: 'Aluno de CFS', categoria: 'Arma' },
      { id: 25, cod: '85', descricao: 'Praça de Graduação inferior a 3º Sargento, exceto Taifeiro', categoria: 'Arma' },
      { id: 28, cod: '90', descricao: '(Praças) - Não enquadrado nas situações acima', categoria: 'Arma' },
      { id: 5, cod: '15', descricao: 'Oficial de Carreira do QEM', categoria: 'Quadro' },
      { id: 6, cod: '15', descricao: 'Aluno do IME', categoria: 'Quadro' },
      { id: 8, cod: '30', descricao: 'Oficial de Carreira do QAO', categoria: 'Quadro' },
      { id: 9, cod: '35', descricao: 'Oficial de Carreira do QCO', categoria: 'Quadro' },
      { id: 20, cod: '75', descricao: 'Praça da Graduação 3º Sargento Temporário', categoria: 'Quadro' },
      { id: 21, cod: '76', descricao: 'Praça Temporária (3º Sgt EBST)', categoria: 'Quadro' },
      { id: 22, cod: '79', descricao: 'Cb Especialista Temporário (EBCT)', categoria: 'Quadro' },
      { id: 26, cod: '86', descricao: 'Praça 2º Sargento do Quadro Especial (QE)', categoria: 'Quadro' },
      { id: 27, cod: '86', descricao: 'Praça 3º Sargento do Quadro Especial (QE)', categoria: 'Quadro' },
      { id: 7, cod: '20', descricao: 'Oficial de Carreira de Saúde (EsSEx)', categoria: 'Serviço' },
      { id: 10, cod: '40', descricao: 'Oficial Capelão', categoria: 'Serviço' },
      {
        id: 18,
        cod: '70',
        descricao: 'Praça de Graduação igual ou superior a 3º Sargento de Carreira de saúde',
        categoria: 'Serviço',
      },
      { id: 19, cod: '70', descricao: 'Aluno de CFS de saúde', categoria: 'Serviço' },
      { id: 23, cod: '80', descricao: 'Taifeiro Mor, 1ª classe', categoria: 'Serviço' },
      { id: 24, cod: '80', descricao: 'Taifeiro Mor, 2ª classe', categoria: 'Serviço' },
    ],

    condicoesMil: () => [
      { id: 1, cod: '0', descricao: 'militar da Ativa' },
      { id: 2, cod: '1', descricao: 'militar da Reserva Remunerada' },
      { id: 3, cod: '2', descricao: 'militar Reformado' },
      { id: 4, cod: '2', descricao: 'militar Reformado por Decisão Judicial' },
      { id: 5, cod: '4', descricao: 'militar Reformado por Idade Limite' },
      { id: 6, cod: '8', descricao: 'militar Anistiado Político' },
    ],

    tipReforma: () => [
      { id: 1, cod: '0', descricao: 'sem registro de reforma' },
      { id: 2, cod: '1', descricao: 'reformado por idade-limite de permanência na reserva remunerada' },
      { id: 3, cod: '2', descricao: 'reformado por incapacidade física definitiva para o serviço militar' },
      { id: 4, cod: '3', descricao: 'reformado por incapacidade física por decisão judicial em tutela antecipada' },
      { id: 5, cod: '4', descricao: 'reformado por incapacidade física por decisão judicial transitada em julgado' },
      { id: 6, cod: '5', descricao: 'reformado por decisão administrativa devidamente fundamentada' },
      { id: 7, cod: '6', descricao: 'reformado em decorrência de pena prevista no Código Penal Militar' },
      {
        id: 8,
        cod: '7',
        descricao:
          'reformado por decisão do Superior Tribunal Militar (STM), mediante Conselho de Justificação – aplicável a oficiais',
      },
      {
        id: 9,
        cod: '8',
        descricao:
          'reformado por decisão de Conselho de Disciplina – aplicável a aspirantes a oficial e praças com estabilidade',
      },
    ],

    contribuicaoPensao: () => [
      { id: 1, cod: '0', descricao: 'Não contribui para a Pensão Militar' },
      { id: 2, cod: '1', descricao: 'Contribui com (10,5%) e (1,5%) para a Pensão Militar' },
      { id: 3, cod: '2', descricao: 'Contribui com (10,5%) e (3%) para a Pensão Militar' },
      { id: 4, cod: '3', descricao: 'Contribui somente com (10,5%) para a Pensão Militar' },
      { id: 5, cod: '4', descricao: 'Não contribui para a Pensão Militar, por determinação judicial' },
      { id: 6, cod: '5', descricao: 'Contribui somente com (1,5%) para a Pensão Militar, por determinação judicial' },
      { id: 7, cod: '6', descricao: 'Contribui somente com (3%) para a Pensão Militar, por determinação judicial' },
    ],

    adcHabilitacao: () => [
      {
        id: 1,
        cod: '000',
        descricao: 'Sem Curso',
        percentual2019: '0%',
        percentual2020: '0%',
        percentual2021: '0%',
        percentual2022: '0%',
        percentual2023: '0%',
      },
      {
        id: 2,
        cod: '901',
        descricao: 'Altos Estudos – Categoria I',
        percentual2019: '30%',
        percentual2020: '42%',
        percentual2021: '54%',
        percentual2022: '66%',
        percentual2023: '73%',
      },
      {
        id: 3,
        cod: '902',
        descricao: 'Altos Estudos – Categoria II',
        percentual2019: '25%',
        percentual2020: '37%',
        percentual2021: '49%',
        percentual2022: '61%',
        percentual2023: '68%',
      },
      {
        id: 4,
        cod: '903',
        descricao: 'Aperfeiçoamento',
        percentual2019: '20%',
        percentual2020: '27%',
        percentual2021: '34%',
        percentual2022: '41%',
        percentual2023: '45%',
      },
      {
        id: 5,
        cod: '904',
        descricao: 'Especialização',
        percentual2019: '16%',
        percentual2020: '19%',
        percentual2021: '22%',
        percentual2022: '25%',
        percentual2023: '27%',
      },
      {
        id: 6,
        cod: '905',
        descricao: 'Formação',
        percentual2019: '12%',
        percentual2020: '12%',
        percentual2021: '12%',
        percentual2022: '12%',
        percentual2023: '12%',
      },
    ],

    adcPermanencia: () => [
      { id: 1, cod: '000', percetual: '0%', descricao: 'Sem Adicional de Permanência' },
      { id: 2, cod: '005', percetual: '5%', descricao: '5% de Adicional Permanência (C20)' },
      { id: 3, cod: '006', percetual: '10%', descricao: '10% de Adicional Permanência (C20)' },
      { id: 4, cod: '007', percetual: '15%', descricao: '15% de Adicional Permanência (C20)' },
      { id: 5, cod: '008', percetual: '20%', descricao: '20% de Adicional Permanência (C20)' },
      { id: 6, cod: '012', percetual: '25%', descricao: '25% de Adicional Permanência (C20)' },
    ],

    adcCOrganica: () => [
      { id: 1, cod: '0', soldoCota: '0%', descricao: 'Sem Atividade de Compensação Orgânica', sigla: 'Sem Atividade' },
      { id: 2, cod: '1', soldoCota: '1%', descricao: 'Raios-X', sigla: 'RAIOX' },
      { id: 3, cod: '2', soldoCota: '1%', descricao: 'Paraquedismo', sigla: 'Pqdt' },
      { id: 4, cod: '3', soldoCota: '2%', descricao: 'Tripulante Orgânico (Voo em aeronave militar)', sigla: 'TO' },
      { id: 5, cod: '3', soldoCota: '2%', descricao: 'Observador Aéreo', sigla: 'OA' },
      { id: 9, cod: '4', soldoCota: '2%', descricao: 'Imersão a bordo de submarino', sigla: 'IM' },
      { id: 10, cod: '4', soldoCota: '2%', descricao: 'Mergulho com escafandro', sigla: 'MG' },
      { id: 11, cod: '4', soldoCota: '2%', descricao: 'Controle de Trafego Aéreo', sigla: 'CTA' },
      { id: 12, cod: '5', soldoCota: '1%', descricao: 'Horas de Voo', sigla: 'H Voo' },
      {
        id: 13,
        cod: '6',
        soldoCota: '2%',
        descricao: 'Compensação Orgânica de Pqdt (Lei nº 1316/69)',
        sigla: 'Pqdt (Lei nº 1316/69)',
      },
    ],

    regioes: () => [
      {
        id: 1,
        codom: '023176',
        descricao: 'Comando da 1ª Região Militar',
        nomeParecer: 'COMANDO DA 1ª REGIÃO MILITAR',
        nomeTPM: '1ª Região Militar',
        sigla: 'Cmdo 1ª RM',
        siglaParecer: '1ª RM',
        cidade: 'Rio de Janeiro',
        uf: 'Rio de Janeiro',
        siglaUF: 'RJ',
        categoria: 'CMDO',
      },
      {
        id: 2,
        codom: '023572',
        descricao: 'Comando da 2ª Região Militar',
        nomeParecer: 'COMANDO DA 2ª REGIÃO MILITAR',
        nomeTPM: '2ª Região Militar',
        sigla: 'Cmdo 2ª RM',
        siglaParecer: '2ª RM',
        cidade: 'São Paulo',
        uf: 'São Paulo',
        siglaUF: 'SP',
        categoria: 'CMDO',
      },
      {
        id: 3,
        codom: '023879',
        descricao: 'Comando da 3ª Região Militar',
        nomeParecer: 'COMANDO DA 3ª REGIÃO MILITAR',
        nomeTPM: '3ª Região Militar',
        sigla: 'Cmdo 3ª RM',
        siglaParecer: '3ª RM',
        cidade: 'Porto Alegre',
        uf: 'Rio Grande do Sul',
        siglaUF: 'RS',
        categoria: 'CMDO',
      },
      {
        id: 4,
        codom: '024927',
        descricao: 'Comando da 4ª Região Militar',
        nomeParecer: 'COMANDO DA 4ª REGIÃO MILITAR',
        nomeTPM: '4ª Região Militar',
        sigla: 'Cmdo 4ª RM',
        siglaParecer: '4ª RM',
        cidade: 'Belo Horizonte',
        uf: 'Minas Gerais',
        siglaUF: 'MG',
        categoria: 'CMDO',
      },
      {
        id: 5,
        codom: '024992',
        descricao: 'Comando da 5ª Região Militar',
        nomeParecer: 'COMANDO DA 5ª REGIÃO MILITAR',
        nomeTPM: '5ª Região Militar',
        sigla: 'Cmdo 5ª RM',
        siglaParecer: '5ª RM',
        cidade: 'Curitiba',
        uf: 'Paraná',
        siglaUF: 'PR',
        categoria: 'CMDO',
      },
      {
        id: 6,
        codom: '024372',
        descricao: 'Comando da 6ª Região Militar',
        nomeParecer: 'COMANDO DA 6ª REGIÃO MILITAR',
        nomeTPM: '6ª Região Militar',
        sigla: 'Cmdo 6ª RM',
        siglaParecer: '6ª RM',
        cidade: 'Salvador',
        uf: 'Bahia',
        siglaUF: 'BA',
        categoria: 'CMDO',
      },
      {
        id: 7,
        codom: '025098',
        descricao: 'Comando da 7ª Região Militar',
        nomeParecer: 'COMANDO DA 7ª REGIÃO MILITAR',
        nomeTPM: '7ª Região Militar',
        sigla: 'Cmdo 7ª RM',
        siglaParecer: '7ª RM',
        cidade: 'Recife',
        uf: 'Pernambuco',
        siglaUF: 'PE',
        categoria: 'CMDO',
      },
      {
        id: 8,
        codom: '025148',
        descricao: 'Comando da 8ª Região Militar',
        nomeParecer: 'COMANDO DA 8ª REGIÃO MILITAR',
        nomeTPM: '8ª Região Militar',
        sigla: 'Cmdo 8ª RM',
        siglaParecer: '8ª RM',
        cidade: 'Belém',
        uf: 'Pará',
        siglaUF: 'PA',
        categoria: 'CMDO',
      },
      {
        id: 9,
        codom: '025213',
        descricao: 'Comando da 9ª Região Militar',
        nomeParecer: 'COMANDO DA 9ª REGIÃO MILITAR',
        nomeTPM: '9ª Região Militar',
        sigla: 'Cmdo 9ª RM',
        siglaParecer: '9ª RM',
        cidade: 'Campo Grande',
        uf: 'Mato Grosso do Sul',
        siglaUF: 'MS',
        categoria: 'CMDO',
      },
      {
        id: 10,
        codom: '024679',
        descricao: 'Comando da 10ª Região Militar',
        nomeParecer: 'COMANDO DA 10ª REGIÃO MILITAR',
        nomeTPM: '10ª Região Militar',
        sigla: 'Cmdo 10ª RM',
        siglaParecer: '10ª RM',
        cidade: 'Fortaleza',
        uf: 'Ceará',
        siglaUF: 'CE',
        categoria: 'CMDO',
      },
      {
        id: 11,
        codom: '022772',
        descricao: 'Comando da 11ª Região Militar',
        nomeParecer: 'COMANDO DA 11ª REGIÃO MILITAR',
        nomeTPM: '11ª Região Militar',
        sigla: 'Cmdo 11ª RM',
        siglaParecer: '11ª RM',
        cidade: 'Brasília',
        uf: 'Distrito Federal',
        siglaUF: 'DF',
        categoria: 'CMDO',
      },
      {
        id: 12,
        codom: '025239',
        descricao: 'Comando da 12ª Região Militar',
        nomeParecer: 'COMANDO DA 12ª REGIÃO MILITAR',
        nomeTPM: '12ª Região Militar',
        sigla: 'Cmdo 12ª RM',
        siglaParecer: '12ª RM',
        cidade: 'Manaus',
        uf: 'Amazonas',
        siglaUF: 'AM',
        categoria: 'CMDO',
      },
    ],

    // ── Getters formatados para consumo direto pelos módulos de UI ──────────
    // Retornam [{value, label}] prontos para criarSelect() sem dados redundantes
    // duplicados nos arquivos de UI. (SRP — Mudança 3 do prompt de refatoração)

    postosParaSelect: () => Fallbacks.postos().map((p) => ({ value: p.sigla, label: p.sigla })),

    armasParaSelect: () => {
      const visto = new Set();
      return Fallbacks.armas()
        .filter((a) => {
          if (visto.has(a.cod)) return false;
          visto.add(a.cod);
          return true;
        })
        .map((a) => ({ value: a.cod, label: a.descricao }));
    },

    condicoesMilParaSelect: () => Fallbacks.condicoesMil().map((c) => ({ value: c.cod, label: c.descricao })),

    contribuicaoPensaoParaSelect: () =>
      Fallbacks.contribuicaoPensao().map((c) => ({ value: c.cod, label: c.descricao })),

    tipReformaParaSelect: () => Fallbacks.tipReforma().map((t) => ({ value: t.cod, label: t.descricao })),

    // Fallback de órgãos omitido aqui por tamanho — mantido igual ao original
    orgaos: () => [
      {
        id: 1,
        codom: '023176',
        sigla: 'CMDO 1ª RM',
        descricao: 'Comando da 1ª Região Militar',
        cidade: 'Rio de Janeiro',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 2,
        codom: '049916',
        sigla: '1º ESQD C L',
        descricao: '1º Esquadrão de Cavalaria Leve',
        cidade: 'Valença',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 3,
        codom: '013094',
        sigla: '9ª BIA AAAE (ES)',
        descricao: '9ª Bateria de Artilharia Antiaérea (Escola)',
        cidade: 'Macaé',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 4,
        codom: '036236',
        sigla: '2ª CIA INF',
        descricao: '2ª Companhia de Infantaria',
        cidade: 'Campos dos Goytacazes',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 5,
        codom: '008474',
        sigla: '32º BIL-MTH',
        descricao: '32º Batalhão de Infantaria Leve-Montanha',
        cidade: 'Petrópolis',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 6,
        codom: '006106',
        sigla: '38º BI',
        descricao: '38º Batalhão de Infantaria',
        cidade: 'Vila Velha',
        nome_uf: 'Espírito Santo',
        uf: 'ES',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 7,
        codom: '000109',
        sigla: 'AMAN',
        descricao: 'Academia Militar das Agulhas Negras',
        cidade: 'Resende',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 8,
        codom: '021113',
        sigla: 'CMDO AD/1',
        descricao: 'Comando da Artilharia Divisionária da 1ª Divisão de Exército',
        cidade: 'Niterói',
        nome_uf: 'Rio de Janeiro',
        uf: 'RJ',
        rm: '1ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 9,
        codom: '023572',
        sigla: 'CMDO 2ª RM',
        descricao: 'Comando da 2ª Região Militar',
        cidade: 'São Paulo',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 10,
        codom: '024729',
        sigla: 'CMDO 11ª BDA INF MEC',
        descricao: 'Comando da 11ª Brigada de Infantaria Mecanizada',
        cidade: 'Campinas',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 11,
        codom: '030874',
        sigla: 'CIA C 12ª BDA INF L (AMV)',
        descricao: 'Companhia de Comando da 12ª Brigada de Infantaria Leve (Aeromóvel)',
        cidade: 'Caçapava',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 12,
        codom: '001115',
        sigla: 'BA AV TAUBATÉ',
        descricao: 'Base de Aviação de Taubaté',
        cidade: 'Taubaté',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 13,
        codom: '001461',
        sigla: 'B AP R RIBEIRÃO PRETO',
        descricao: 'Base de Apoio Regional de Ribeirão Preto',
        cidade: 'Ribeirão Preto',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 14,
        codom: '001479',
        sigla: 'B AP R BAURU',
        descricao: 'Base de Apoio Regional de Bauru',
        cidade: 'Bauru',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 15,
        codom: '001453',
        sigla: 'B AP R SOROCABA',
        descricao: 'Base de Apoio Regional de Sorocaba',
        cidade: 'Sorocaba',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 16,
        codom: '007286',
        sigla: '2º BIL',
        descricao: '2º Batalhão de Infantaria Leve',
        cidade: 'São Vicente',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 17,
        codom: '007260',
        sigla: '5º BIL',
        descricao: '5º Batalhão de Infantaria Leve',
        cidade: 'Lorena',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 18,
        codom: '007427',
        sigla: '37º BI MEC',
        descricao: '37º Batalhão de Infantaria Mecanizado',
        cidade: 'Lins',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 19,
        codom: '070722',
        sigla: '13º RC MEC',
        descricao: '13º Regimento de Cavalaria Mecanizado',
        cidade: 'Pirassununga',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 20,
        codom: '055590',
        sigla: '2º GAC',
        descricao: '2º Grupo de Artilharia de Campanha',
        cidade: 'Itu',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 21,
        codom: '056002',
        sigla: '12º GAC',
        descricao: '12º Grupo de Artilharia de Campanha',
        cidade: 'Jundiaí',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 22,
        codom: '002501',
        sigla: '2º BE CMB',
        descricao: '2º Batalhão de Engenharia de Combate',
        cidade: 'Pindamonhangaba',
        nome_uf: 'São Paulo',
        uf: 'SP',
        rm: '2ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 23,
        codom: '023879',
        sigla: 'CMDO 3ª RM',
        descricao: 'Comando da 3ª Região Militar',
        cidade: 'Porto Alegre',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 24,
        codom: '022806',
        sigla: 'CMDO 1ª BDA C MEC',
        descricao: 'Comando da 1ª Brigada De Cavalaria Mecanizada',
        cidade: 'Santiago',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 25,
        codom: '001388',
        sigla: 'B ADM GU SM',
        descricao: 'Base Administrativa da Guarnição de Santa Maria',
        cidade: 'Santa Maria',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 26,
        codom: '002022',
        sigla: '1º B COM',
        descricao: '1º Batalhão de Comunicações',
        cidade: 'Santo Ângelo',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 27,
        codom: '006718',
        sigla: '7º BIB',
        descricao: '7º Batalhão de Infantaria Blindado',
        cidade: 'Santa Cruz Do Sul',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 28,
        codom: '024505',
        sigla: 'CMDO 8ª BDA INF MTZ',
        descricao: 'Comando da 8ª Brigada de Infantaria Motorizada',
        cidade: 'Pelotas',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 29,
        codom: '069005',
        sigla: '4º RCC',
        descricao: '4º Regimento de Carros de Combate',
        cidade: 'Rosário Do Sul',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 30,
        codom: '069708',
        sigla: '4º RCB',
        descricao: '4º Regimento de Cavalaria Blindado',
        cidade: 'São Luiz Gonzaga',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 31,
        codom: '069906',
        sigla: '9º RCB',
        descricao: '9º Regimento de Cavalaria Blindado',
        cidade: 'São Gabriel',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 32,
        codom: '070201',
        sigla: '1º RC MEC',
        descricao: '1º Regimento de Cavalaria Mecanizado',
        cidade: 'Itaqui',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 33,
        codom: '070300',
        sigla: '2º RC MEC',
        descricao: '2º Regimento de Cavalaria Mecanizado',
        cidade: 'São Borja',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 34,
        codom: '070458',
        sigla: '5º RC MEC',
        descricao: '5º Regimento de Cavalaria Mecanizado',
        cidade: 'Quaraí',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 35,
        codom: '070508',
        sigla: '7º RC MEC',
        descricao: '7º Regimento de Cavalaria Mecanizado',
        cidade: 'Santana Do Livramento',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 36,
        codom: '023200',
        sigla: 'CMDO 2ª BDA C MEC',
        descricao: 'Comando da 2ª Brigada de Cavalaria Mecanizada',
        cidade: 'Uruguaiana',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 37,
        codom: '070714',
        sigla: '12º RC MEC',
        descricao: '12º Regimento de Cavalaria Mecanizado',
        cidade: 'Jaguarão',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 38,
        codom: '071035',
        sigla: '19º RC MEC',
        descricao: '19º Regimento de Cavalaria Mecanizado',
        cidade: 'Santa Rosa',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 39,
        codom: '055509',
        sigla: '3º GAAAE',
        descricao: '3º Grupo de Artilharia Antiaérea',
        cidade: 'Caxias Do Sul',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 40,
        codom: '055707',
        sigla: '6º GAC',
        descricao: '6º Grupo de Artilharia De Campanha',
        cidade: 'Rio Grande',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 41,
        codom: '057208',
        sigla: '27º GAC',
        descricao: '27º Grupo de Artilharia de Campanha',
        cidade: 'Ijuí',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 42,
        codom: '021303',
        sigla: 'CMDO AD/3',
        descricao: 'Comando da Artilharia Divisionária da 3ª Divisão De Exército',
        cidade: 'Cruz Alta',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 43,
        codom: '002600',
        sigla: '3º BE CMB',
        descricao: '3º Batalhão de Engenharia de Combate',
        cidade: 'Cachoeira do Sul',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 44,
        codom: '004234',
        sigla: '12º BE CMB BLD',
        descricao: '12º Batalhão de Engenharia de Combate Blindado',
        cidade: 'Alegrete',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 45,
        codom: '034876',
        sigla: '3ª CIA E CMB MEC',
        descricao: '3ª Companhia de Engenharia de Combate Mecanizada',
        cidade: 'Dom Pedrito',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 46,
        codom: '002055',
        sigla: '6º B COM',
        descricao: '6º Batalhão de Comunicações',
        cidade: 'Bento Gonçalves',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 47,
        codom: '023606',
        sigla: 'CMDO 3ª BDA C MEC',
        descricao: 'Comando da 3ª Brigada de Cavalaria Mecanizada',
        cidade: 'Bagé',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 48,
        codom: '008003',
        sigla: '19º BI MTZ',
        descricao: '19º Batalhão de Infantaria Motorizado',
        cidade: 'São Leopoldo',
        nome_uf: 'Rio Grande do Sul',
        uf: 'RS',
        rm: '3ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 49,
        codom: '024927',
        sigla: 'CMDO 4ª RM',
        descricao: 'Comando da 4ª Região Militar',
        cidade: 'Belo Horizonte',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 50,
        codom: '024778',
        sigla: 'CMDO 4ª BDA INF L-MTH',
        descricao: 'Comando da 4ª Brigada De Infantaria Leve-Montanha',
        cidade: 'Juiz de Fora',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 51,
        codom: '049502',
        sigla: 'ESA',
        descricao: 'Escola de Sargentos das Armas',
        cidade: 'Três Corações',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 52,
        codom: '056200',
        sigla: '14º GAC',
        descricao: '14º Grupo de Artilharia de Campanha',
        cidade: 'Pouso Alegre',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 53,
        codom: '002709',
        sigla: '4º BE CMB',
        descricao: '4º Batalhão de Engenharia de Combate',
        cidade: 'Itajubá',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 54,
        codom: '007229',
        sigla: '11º BI MTH',
        descricao: '11º Batalhão de Infantaria de Montanha',
        cidade: 'São João Del-Rei',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 55,
        codom: '006213',
        sigla: '55º BI',
        descricao: '55º Batalhão de Infantaria',
        cidade: 'Montes Claros',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '4ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 56,
        codom: '024992',
        sigla: 'CMDO 5ª RM',
        descricao: 'Comando da 5ª Região Militar',
        cidade: 'Curitiba',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 57,
        codom: '069104',
        sigla: '5º RCC',
        descricao: '5º Regimento de Carros de Combate',
        cidade: 'Rio Negro',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 58,
        codom: '070813',
        sigla: '14º RC MEC',
        descricao: '14º Regimento de Cavalaria Mecanizado',
        cidade: 'São Miguel do Oeste',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 59,
        codom: '004184',
        sigla: '5º BE CMB BLD',
        descricao: '5º Batalhão de Engenharia de Combate Blindado',
        cidade: 'Porto União',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 60,
        codom: '004416',
        sigla: '1º B FV',
        descricao: '1º Batalhão Ferroviário',
        cidade: 'Lages',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 61,
        codom: '005801',
        sigla: '23º BI',
        descricao: '23º Batalhão de Infantaria',
        cidade: 'Blumenau',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 62,
        codom: '006403',
        sigla: '62º BI',
        descricao: '62º Batalhão de Infantaria',
        cidade: 'Joinville',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 63,
        codom: '006809',
        sigla: '13º BIB',
        descricao: '13º Batalhão de Infantaria Blindado',
        cidade: 'Ponta Grossa',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 64,
        codom: '008318',
        sigla: '30º BI MEC',
        descricao: '30° Batalhão de Infantaria Mecanizado',
        cidade: 'Apucarana',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 65,
        codom: '008524',
        sigla: '34º BI MEC',
        descricao: '34° Batalhão de Infantaria Mecanizado',
        cidade: 'Foz do Iguaçu',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 66,
        codom: '030940',
        sigla: 'CIA C 14ª BDA INF MTZ',
        descricao: 'Companhia de Comando da 14ª Brigada de Infantaria Motorizada',
        cidade: 'Florianópolis',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 67,
        codom: '031013',
        sigla: 'CIA C 15ª BDA INF MEC',
        descricao: 'Companhia de Comando da 15ª Brigada de Infantaria Mecanizada',
        cidade: 'Cascavel',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 68,
        codom: '034934',
        sigla: '15ª CIA E CMB MEC',
        descricao: '15ª Companhia de Engenharia de Combate Mecanizada',
        cidade: 'Palmas',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 69,
        codom: '036467',
        sigla: '14ª CIA E CMB',
        descricao: '14ª Companhia de Engenharia de Combate',
        cidade: 'Tubarão',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 70,
        codom: '050385',
        sigla: '16º ESQD C MEC',
        descricao: '16º Esquadrão de Cavalaria Mecanizado',
        cidade: 'Francisco Beltrão',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 71,
        codom: '036731',
        sigla: '15ª CIA INF MTZ',
        descricao: '15ª Companhia de Infantaria Motorizada',
        cidade: 'Guaíra',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 72,
        codom: '056309',
        sigla: '15º GAC AP',
        descricao: '15º Grupo de Artilharia de Campanha Autopropulsado',
        cidade: 'Lapa',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 73,
        codom: '057109',
        sigla: '26º GAC',
        descricao: '26º Grupo de Artilharia de Campanha',
        cidade: 'Guarapuava',
        nome_uf: 'Paraná',
        uf: 'PR',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 74,
        codom: '057315',
        sigla: '28º GAC',
        descricao: '28º Grupo de Artilharia de Campanha',
        cidade: 'Criciúma',
        nome_uf: 'Santa Catarina',
        uf: 'SC',
        rm: '5ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 75,
        codom: '024372',
        sigla: 'CMDO 6ª RM',
        descricao: 'Comando da 6ª Região Militar',
        cidade: 'Salvador',
        nome_uf: 'Bahia',
        uf: 'BA',
        rm: '6ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 76,
        codom: '003608',
        sigla: '4º BEC',
        descricao: '4º Batalhão de Engenharia de Construção',
        cidade: 'Barreiras',
        nome_uf: 'Bahia',
        uf: 'BA',
        rm: '6ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 77,
        codom: '006007',
        sigla: '35º BI',
        descricao: '35º Batalhão de Infantaria',
        cidade: 'Feira De Santana',
        nome_uf: 'Bahia',
        uf: 'BA',
        rm: '6ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 78,
        codom: '001800',
        sigla: '28º BC',
        descricao: '28º Batalhão de Caçadores',
        cidade: 'Aracaju',
        nome_uf: 'Sergipe',
        uf: 'SE',
        rm: '6ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 79,
        codom: '036202',
        sigla: '1ª CIA INF',
        descricao: '1ª Companhia de Infantaria',
        cidade: 'Paulo Afonso',
        nome_uf: 'Bahia',
        uf: 'BA',
        rm: '6ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 80,
        codom: '025098',
        sigla: 'CMDO 7ª RM',
        descricao: 'Comando da 7ª Região Militar',
        cidade: 'Recife',
        nome_uf: 'Pernambuco',
        uf: 'PE',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 81,
        codom: '009209',
        sigla: '59º BI MTZ',
        descricao: '59º Batalhão de Infantaria Motorizado',
        cidade: 'Maceió',
        nome_uf: 'Alagoas',
        uf: 'AL',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 82,
        codom: '001412',
        sigla: 'B ADM GU JOÃO PESSOA',
        descricao: 'Base Administrativa da Guarnição de João Pessoa',
        cidade: 'João Pessoa',
        nome_uf: 'Paraíba',
        uf: 'PB',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 83,
        codom: '001420',
        sigla: 'B ADM GU NATAL',
        descricao: 'Base Administrativa da Guarnição de Natal',
        cidade: 'Natal',
        nome_uf: 'Rio Grande do Norte',
        uf: 'RN',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 84,
        codom: '008417',
        sigla: '31º BI MTZ',
        descricao: '31º Batalhão de Infantaria Motorizado',
        cidade: 'Campina Grande',
        nome_uf: 'Paraíba',
        uf: 'PB',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 85,
        codom: '009407',
        sigla: '71º BI MTZ',
        descricao: '71º Batalhão de Infantaria Motorizado',
        cidade: 'Garanhuns',
        nome_uf: 'Pernambuco',
        uf: 'PE',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 86,
        codom: '009423',
        sigla: '72º BI CAAT',
        descricao: '72º Batalhão de Infantaria de Caatinga',
        cidade: 'Petrolina',
        nome_uf: 'Pernambuco',
        uf: 'PE',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 87,
        codom: '003319',
        sigla: '1º BEC',
        descricao: '1º Batalhão de Engenharia de Construção',
        cidade: 'Caicó',
        nome_uf: 'Rio Grande do Norte',
        uf: 'RN',
        rm: '7ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 88,
        codom: '025148',
        sigla: 'CMDO 8ª RM',
        descricao: 'Comando da 8ª Região Militar',
        cidade: 'Belém',
        nome_uf: 'Pará',
        uf: 'PA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 89,
        codom: '010207',
        sigla: '50º BIS',
        descricao: '50º Batalhão de Infantaria de Selva',
        cidade: 'Imperatriz',
        nome_uf: 'Maranhão',
        uf: 'MA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 90,
        codom: '010306',
        sigla: '51º BIS',
        descricao: '51º Batalhão de Infantaria de Selva',
        cidade: 'Altamira',
        nome_uf: 'Pará',
        uf: 'PA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 91,
        codom: '024885',
        sigla: 'CMDO 23ª BDA INF SL',
        descricao: 'Comando da 23ª Brigada de Infantaria de Selva',
        cidade: 'Marabá',
        nome_uf: 'Pará',
        uf: 'PA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 92,
        codom: '010504',
        sigla: '53º BIS',
        descricao: '53º Batalhão de Infantaria de Selva',
        cidade: 'Itaituba',
        nome_uf: 'Pará',
        uf: 'PA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 93,
        codom: '004002',
        sigla: '8º BEC',
        descricao: '8º Batalhão de Engenharia de Construção',
        cidade: 'Santarém',
        nome_uf: 'Pará',
        uf: 'PA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 94,
        codom: '024646',
        sigla: 'CMDO 22ª BDA INF SL',
        descricao: 'Comando da 22ª Brigada de Infantaria de Selva',
        cidade: 'Macapá',
        nome_uf: 'Amapá',
        uf: 'AP',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 95,
        codom: '010199',
        sigla: '24º BIS',
        descricao: '24º Batalhão de Infantaria de Selva',
        cidade: 'São Luís',
        nome_uf: 'Maranhão',
        uf: 'MA',
        rm: '8ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 96,
        codom: '025213',
        sigla: 'CMDO 9ª RM',
        descricao: 'Comando da 9ª Região Militar',
        cidade: 'Campo Grande',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 97,
        codom: '023887',
        sigla: 'CMDO 4ª BDA C MEC',
        descricao: 'Comando da 4ª Brigada de Cavalaria Mecanizada',
        cidade: 'Dourados',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 98,
        codom: '024836',
        sigla: 'CMDO 13ª BDA INF MTZ',
        descricao: 'Comando da 13ª Brigada de Infantaria Motorizada',
        cidade: 'Cuiabá',
        nome_uf: 'Mato Grosso',
        uf: 'MT',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 99,
        codom: '024349',
        sigla: 'CMDO 18ª BDA INF PANTANAL',
        descricao: 'Comando da 18ª Brigada de Infantaria de Pantanal',
        cidade: 'Corumbá',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 100,
        codom: '070649',
        sigla: '10º RC MEC',
        descricao: '10º Regimento de Cavalaria Mecanizado',
        cidade: 'Bela Vista',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 101,
        codom: '070672',
        sigla: '11º RC MEC',
        descricao: '11º Regimento de Cavalaria Mecanizado',
        cidade: 'Ponta Porã',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 102,
        codom: '071019',
        sigla: '17º RC MEC',
        descricao: '17º Regimento de Cavalaria Mecanizado',
        cidade: 'Amambaí',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 103,
        codom: '055822',
        sigla: '9º GAC',
        descricao: '9º Grupo de Artilharia de Campanha',
        cidade: 'Nioaque',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 104,
        codom: '056523',
        sigla: '18º GAC',
        descricao: '18º Grupo de Artilharia de Campanha',
        cidade: 'Rondonópolis',
        nome_uf: 'Mato Grosso',
        uf: 'MT',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 105,
        codom: '003103',
        sigla: '9º BE CMB',
        descricao: '9º Batalhão de Engenharia de Combate',
        cidade: 'Aquidauana',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 106,
        codom: '021923',
        sigla: 'C FRON JAURU/66º BI MTZ',
        descricao: 'Comando de Fronteira Jauru/66º Batalhão de Infantaria Motorizado',
        cidade: 'Cáceres',
        nome_uf: 'Mato Grosso',
        uf: 'MT',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 107,
        codom: '006163',
        sigla: '47º BI',
        descricao: '47º Batalhão de Infantaria',
        cidade: 'Coxim',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 108,
        codom: '009183',
        sigla: '58º BI MTZ',
        descricao: '58º Batalhão de Infantaria Motorizado',
        cidade: 'Aragarças',
        nome_uf: 'Goiás',
        uf: 'GO',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 109,
        codom: '035303',
        sigla: '2ª CIA FRON',
        descricao: '2ª Companhia de Fronteira',
        cidade: 'Porto Murtinho',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 110,
        codom: '013292',
        sigla: '3ª BIA AAAE',
        descricao: '3ª Bateria de Artilharia Antiaérea',
        cidade: 'Três Lagoas',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 111,
        codom: '034884',
        sigla: '4ª CIA E CMB MEC',
        descricao: '4ª Companhia de Engenharia de Combate Mecanizada',
        cidade: 'Jardim',
        nome_uf: 'Mato Grosso do Sul',
        uf: 'MS',
        rm: '9ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 112,
        codom: '024679',
        sigla: 'CMDO 10ª RM',
        descricao: 'Comando da 10ª Região Militar',
        cidade: 'Fortaleza',
        nome_uf: 'Ceará',
        uf: 'CE',
        rm: '10ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 113,
        codom: '001701',
        sigla: '25º BC',
        descricao: '25º Batalhão de Caçadores',
        cidade: 'Teresina',
        nome_uf: 'Piauí',
        uf: 'PI',
        rm: '10ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 114,
        codom: '003509',
        sigla: '3º BEC',
        descricao: '3º Batalhão de Engenharia de Construção',
        cidade: 'Picos',
        nome_uf: 'Piauí',
        uf: 'PI',
        rm: '10ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 115,
        codom: '022772',
        sigla: 'CMDO 11ª RM',
        descricao: 'Comando da 11ª Região Militar',
        cidade: 'Brasília',
        nome_uf: 'Distrito Federal',
        uf: 'DF',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 116,
        codom: '001347',
        sigla: 'BA ADM CMDO OP ESP',
        descricao: 'Base Administrativa do Comando de Operações Especiais',
        cidade: 'Goiânia',
        nome_uf: 'Goiás',
        uf: 'GO',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 117,
        codom: '008532',
        sigla: '36º BI MEC',
        descricao: '36º Batalhão de Infantaria Mecanizado',
        cidade: 'Uberlândia',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 118,
        codom: '008912',
        sigla: '41º BI MTZ',
        descricao: '41º Batalhão de Infantaria Motorizado',
        cidade: 'Jataí',
        nome_uf: 'Goiás',
        uf: 'GO',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 119,
        codom: '034637',
        sigla: '23ª CIA E CMB',
        descricao: '23ª Companhia de Engenharia De Combate',
        cidade: 'Ipameri',
        nome_uf: 'Goiás',
        uf: 'GO',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 120,
        codom: '004515',
        sigla: '2º B FV',
        descricao: '2º Batalhão Ferroviário',
        cidade: 'Araguari',
        nome_uf: 'Minas Gerais',
        uf: 'MG',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 121,
        codom: '005793',
        sigla: '22º BI',
        descricao: '22º Batalhão de Infantaria',
        cidade: 'Palmas',
        nome_uf: 'Tocantins',
        uf: 'TO',
        rm: '11ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 122,
        codom: '025239',
        sigla: 'CMDO 12ª RM',
        descricao: 'Comando da 12ª Região Militar',
        cidade: 'Manaus',
        nome_uf: 'Amazonas',
        uf: 'AM',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPR,
      },
      {
        id: 123,
        codom: '024752',
        sigla: 'CMDO 2ª BDA INF SL',
        descricao: 'Comando da 2 Brigada De Infantaria de Selva',
        cidade: 'São Gabriel da Cachoeira',
        nome_uf: 'Amazonas',
        uf: 'AM',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 124,
        codom: '021873',
        sigla: 'C FRON SOLIMÕES/8º BIS',
        descricao: 'Comando de Fronteira Solimões/8º Batalhão de Infantaria de Selva',
        cidade: 'Tabatinga',
        nome_uf: 'Amazonas',
        uf: 'AM',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 125,
        codom: '024844',
        sigla: 'CMDO 16ª BDA INF SL',
        descricao: 'Comando da 16ª Brigada De Infantaria de Selva',
        cidade: 'Tefé',
        nome_uf: 'Amazonas',
        uf: 'AM',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 126,
        codom: '021824',
        sigla: 'C FRON ACRE/4º BIS',
        descricao: 'Comando de Fronteira Acre/4º Batalhão De Infantaria De Selva',
        cidade: 'Rio Branco',
        nome_uf: 'Acre',
        uf: 'AC',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 127,
        codom: '021899',
        sigla: 'C FRON JURUÁ/61º BIS',
        descricao: 'Comando de Fronteira Juruá / 61º Batalhão De Infantaria De Selva',
        cidade: 'Cruzeiro Do Sul',
        nome_uf: 'Acre',
        uf: 'AC',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 128,
        codom: '021840',
        sigla: 'C FRON RONDÔNIA/6º BIS',
        descricao: 'Comando de Fronteira Rondônia/6º Batalhão De Infantaria De Selva',
        cidade: 'Guajará-Mirim',
        nome_uf: 'Rondônia',
        uf: 'RO',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 129,
        codom: '024893',
        sigla: 'CMDO 17ª BDA INF SL',
        descricao: 'Comando da 17ª Brigada de Infantaria de Selva',
        cidade: 'Porto Velho',
        nome_uf: 'Rondônia',
        uf: 'RO',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 130,
        codom: '024745',
        sigla: 'CMDO 1ª BDA INF SL',
        descricao: 'Comando da 1ª Brigada de Infantaria de Selva',
        cidade: 'Boa Vista',
        nome_uf: 'Roraima',
        uf: 'RR',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
      {
        id: 131,
        codom: '010603',
        sigla: '54º BIS',
        descricao: '54º Batalhão de Infantaria de Selva',
        cidade: 'Humaitá',
        nome_uf: 'Amazonas',
        uf: 'AM',
        rm: '12ª RM',
        categoria: CONSTANTES.SVPGu,
      },
    ],

    // ── BUG-API-02 CORRIGIDO ──────────────────────────────────────────────
    // Campo `amparoLegal` adicionado para autopreenchimento em modo offline.
    grauParentesco: () => [
      { id: 1, cod: '1', descricao: 'cônjuge', amparoLegal: 'Art. 7º, inciso I, da Lei nº 3.765/60' },
      {
        id: 2,
        cod: '7',
        descricao: 'companheira(o) designada(o)',
        amparoLegal: 'Art. 7º, inciso VII, da Lei nº 3.765/60',
      },
      {
        id: 3,
        cod: '7',
        descricao: 'companheira(o), com quem vivia em união estável',
        amparoLegal: 'Art. 7º, inciso VII, da Lei nº 3.765/60',
      },
      {
        id: 4,
        cod: 'B',
        descricao: 'pessoa desquitada pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      {
        id: 5,
        cod: 'B',
        descricao: 'pessoa separada judicialmente pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      {
        id: 6,
        cod: 'B',
        descricao: 'pessoa divorciada do instituidor pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      {
        id: 7,
        cod: 'B',
        descricao: 'pessoa separada de fato pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      {
        id: 8,
        cod: 'B',
        descricao: 'ex-esposa(o) pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      {
        id: 9,
        cod: 'B',
        descricao: 'ex-convivente pensionada(o)',
        amparoLegal: 'Art. 7º, inciso XI, da Lei nº 3.765/60',
      },
      { id: 10, cod: '2', descricao: 'filha', amparoLegal: 'Art. 7º, inciso II, da Lei nº 3.765/60' },
      {
        id: 11,
        cod: '2',
        descricao: 'filha(o) até vinte e um anos de idade',
        amparoLegal: 'Art. 7º, inciso II, da Lei nº 3.765/60',
      },
      {
        id: 12,
        cod: '2',
        descricao: 'filha(o) até vinte e quatro anos de idade e estudante universitário',
        amparoLegal: 'Art. 7º, inciso II, §1º, da Lei nº 3.765/60',
      },
      {
        id: 13,
        cod: '2',
        descricao: 'filha(o) inválida, enquanto durar a invalidez',
        amparoLegal: 'Art. 7º, inciso II, da Lei nº 3.765/60',
      },
      { id: 14, cod: 'C', descricao: 'enteada', amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60' },
      {
        id: 15,
        cod: 'C',
        descricao: 'enteada(o) até vinte e um anos de idade',
        amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60',
      },
      {
        id: 16,
        cod: 'C',
        descricao: 'enteada(o) até vinte e quatro anos de idade e estudante universitário',
        amparoLegal: 'Art. 7º, inciso III, §1º, da Lei nº 3.765/60',
      },
      {
        id: 17,
        cod: 'C',
        descricao: 'enteada(o) inválida, enquanto durar a invalidez',
        amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60',
      },
      {
        id: 18,
        cod: 'D',
        descricao: 'menor sob guarda ou tutela até vinte e um anos de idade',
        amparoLegal: 'Art. 7º, inciso IV, da Lei nº 3.765/60',
      },
      {
        id: 19,
        cod: 'D',
        descricao: 'menor sob guarda ou tutela até vinte e quatro anos de idade estudante universitário',
        amparoLegal: 'Art. 7º, inciso IV, §1º, da Lei nº 3.765/60',
      },
      {
        id: 20,
        cod: 'D',
        descricao: 'menor sob guarda ou tutela inválido, enquanto durar a invalidez',
        amparoLegal: 'Art. 7º, inciso IV, da Lei nº 3.765/60',
      },
      { id: 21, cod: '5', descricao: 'mãe', amparoLegal: 'Art. 7º, inciso V, da Lei nº 3.765/60' },
      { id: 22, cod: '5', descricao: 'pai', amparoLegal: 'Art. 7º, inciso V, da Lei nº 3.765/60' },
      { id: 23, cod: '6', descricao: 'irmã', amparoLegal: 'Art. 7º, inciso VI, da Lei nº 3.765/60' },
      {
        id: 24,
        cod: '6',
        descricao: 'irmão órfão até vinte e um anos de idade',
        amparoLegal: 'Art. 7º, inciso VI, da Lei nº 3.765/60',
      },
      {
        id: 25,
        cod: '6',
        descricao: 'irmão órfão até vinte e quatro anos de idade estudante universitário',
        amparoLegal: 'Art. 7º, inciso VI, §1º, da Lei nº 3.765/60',
      },
      {
        id: 26,
        cod: '6',
        descricao: 'irmão órfão inválido, enquanto durar a invalidez',
        amparoLegal: 'Art. 7º, inciso VI, da Lei nº 3.765/60',
      },
      { id: 27, cod: '3', descricao: 'neta', amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60' },
      {
        id: 28,
        cod: '3',
        descricao: 'neta(o) até vinte e um anos de idade',
        amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60',
      },
      {
        id: 29,
        cod: '3',
        descricao: 'neta(o) até vinte e quatro anos de idade e estudante universitário',
        amparoLegal: 'Art. 7º, inciso III, §1º, da Lei nº 3.765/60',
      },
      {
        id: 30,
        cod: '3',
        descricao: 'neta(o) inválida, enquanto durar a invalidez',
        amparoLegal: 'Art. 7º, inciso III, da Lei nº 3.765/60',
      },
      { id: 31, cod: '8', descricao: 'esposa(o)', amparoLegal: 'Art. 7º, inciso VIII, da Lei nº 3.765/60' },
      { id: 32, cod: 'A', descricao: 'o próprio(a) militar', amparoLegal: 'Art. 7º, inciso X, da Lei nº 3.765/60' },
      { id: 33, cod: '1', descricao: 'viúva(o)', amparoLegal: 'Art. 7º, inciso I, da Lei nº 3.765/60' },
    ],

    estadoCivil: () => [
      { id: 1, cod: '1', descricao: 'solteiro(a)' },
      { id: 2, cod: '2', descricao: 'casado(a)' },
      { id: 3, cod: '3', descricao: 'separado(a) de fato' },
      { id: 4, cod: '3', descricao: 'separado(a) judicialmente' },
      { id: 5, cod: '3', descricao: 'desquitado(a) judicialmente' },
      { id: 6, cod: '4', descricao: 'viúvo(a)' },
      { id: 7, cod: '5', descricao: 'divorciado(a)' },
    ],

    tiposProcessos: () => [
      { id: 1, cod: 1, descricao: 'Habilitação à Pensão Militar Inicial' },
      { id: 2, cod: 2, descricao: 'Habilitação à Pensão Militar em Reversão' },
      { id: 3, cod: 3, descricao: 'Transferência de Cota-Parte' },
      { id: 4, cod: 4, descricao: 'Habilitação à Pensão Militar por Decisão Judicial' },
      { id: 5, cod: 5, descricao: 'Habilitação à Pensão Militar do Art. 20 da Lei n⁰ 3.765/1960' },
      { id: 6, cod: 6, descricao: 'Habilitação à Pensão Militar em Reversão, Art. 20 da Lei n⁰ 3.765/1960' },
      { id: 7, cod: 7, descricao: 'Transferência de Cota-Parte, Art. 20 da Lei n⁰ 3.765/1960' },
    ],

    tiposBancos: () => [
      { id: 1, cod: '001', descricao: 'Banco do Brasil' },
      { id: 2, cod: '104', descricao: 'Caixa Econômica Federal' },
      { id: 3, cod: '033', descricao: 'Santander Brasil' },
      { id: 4, cod: '237', descricao: 'Banco Bradesco S/A' },
      { id: 5, cod: '341', descricao: 'Itaú Unibanco S/A' },
      { id: 6, cod: '041', descricao: 'Banrisul' },
      { id: 7, cod: '756', descricao: 'Banco Sicoob' },
    ],
  };

  // ========== SERVIÇOS ==========
  // S6544: executores de Promise não devem ser async — convertidos para async functions.
  // S7764: window → globalThis em todas as referências.

  // Helper interno: sincroniza cache com CacheDados global e dispara callbacks de UI
  function _sincronizar(chave, dados, renderFn, callbackFn) {
    // Não sobrescreve dados válidos (ex.: fallback offline já aplicado nos selects)
    // com uma resposta vazia/ inválida da API — evita "limpar" selects já preenchidos.
    if (!Array.isArray(dados) || dados.length === 0) {
      console.warn(`[APIManager] Resposta vazia para "${chave}"; mantendo dados existentes.`);
      return;
    }
    cache[chave] = dados;
    if (globalThis.CacheDados) globalThis.CacheDados[chave] = dados;
    renderFn();
    if (typeof callbackFn === "function") callbackFn();
  }

  const Services = {
    carregarPostos: async () => {
      try {
        const response = await fetch(globalThis.APIS.POSTO);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => {
          const sigla = Utils.safeString(row.c[2]?.v);
          let categoria = Utils.safeString(row.c[11]?.v).toUpperCase();
          if (!categoria || (categoria !== CONSTANTES.POSTOS && categoria !== CONSTANTES.GRADUACOES)) {
            categoria = Helpers.determinarCategoriaPosto(sigla);
          }
          return { id: row.c[0]?.v || idx + 1, codigo: Utils.safeString(row.c[1]?.v), sigla, descricao: Utils.safeString(row.c[3]?.v) || sigla, umPostoAcima: Utils.safeString(row.c[4]?.v), doisPostosAcima: Utils.safeString(row.c[5]?.v), soldo2024: Utils.safeString(row.c[6]?.v), soldo2025: Utils.safeString(row.c[7]?.v), soldo2026: Utils.safeString(row.c[8]?.v), adcDispMil: Utils.safeString(row.c[9]?.v), adcMil: Utils.safeString(row.c[10]?.v), categoria };
        }).filter((i) => i.sigla);
        _sincronizar("postos", dados, UI.renderPostos);
      } catch (error) {
        console.warn("[APIManager] Postos offline:", error.message);
        _sincronizar("postos", Fallbacks.postos(), UI.renderPostos);
      }
    },

    carregarArmas: async () => {
      try {
        const response = await fetch(globalThis.APIS.ARMA);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => {
          const descricao = Utils.safeString(row.c[2]?.v);
          const categoriaRaw = Utils.safeString(row.c[3]?.v);
          return { id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao, categoria: categoriaRaw || Helpers.determinarCategoriaArma(descricao) };
        }).filter((i) => i.descricao);
        _sincronizar("armas", dados, UI.renderArmas);
      } catch (error) {
        console.warn("[APIManager] Armas offline:", error.message);
        _sincronizar("armas", Fallbacks.armas(), UI.renderArmas);
      }
    },

    carregarCondicoesMil: async () => {
      try {
        const response = await fetch(globalThis.APIS.CONDICAO_MILITAR);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("condicoesMil", dados, UI.renderCondicoesMil);
      } catch (error) {
        console.warn("[APIManager] CondicoesMil offline:", error.message);
        _sincronizar("condicoesMil", Fallbacks.condicoesMil(), UI.renderCondicoesMil);
      }
    },

    carregarTipReforma: async () => {
      try {
        const response = await fetch(globalThis.APIS.TIPO_REFORMA);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("tipReforma", dados, UI.renderTipReforma);
      } catch (error) {
        console.warn("[APIManager] TipReforma offline:", error.message);
        _sincronizar("tipReforma", Fallbacks.tipReforma(), UI.renderTipReforma);
      }
    },

    carregarContribuicaoPensao: async () => {
      try {
        const response = await fetch(globalThis.APIS.CONTRIBUICAO_PENSAO);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("contribuicaoPensao", dados, UI.renderContribuicaoPensao);
      } catch (error) {
        console.warn("[APIManager] ContribuicaoPensao offline:", error.message);
        _sincronizar("contribuicaoPensao", Fallbacks.contribuicaoPensao(), UI.renderContribuicaoPensao);
      }
    },

    carregarAdcHabilitacao: async () => {
      try {
        const response = await fetch(globalThis.APIS.ADC_HABILITACAO);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v), percentual2019: Utils.safeString(row.c[3]?.v), percentual2020: Utils.safeString(row.c[4]?.v), percentual2021: Utils.safeString(row.c[5]?.v), percentual2022: Utils.safeString(row.c[6]?.v), percentual2023: Utils.safeString(row.c[7]?.v) })).filter((i) => i.descricao);
        _sincronizar("adcHabilitacao", dados, UI.renderAdcHabilitacao);
      } catch (error) {
        console.warn("[APIManager] AdcHabilitacao offline:", error.message);
        _sincronizar("adcHabilitacao", Fallbacks.adcHabilitacao(), UI.renderAdcHabilitacao);
      }
    },

    carregarAdcPermanencia: async () => {
      try {
        const response = await fetch(globalThis.APIS.ADC_PERMANENCIA);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), percetual: Utils.safeString(row.c[2]?.v), descricao: Utils.safeString(row.c[3]?.v) })).filter((i) => i.percetual);
        _sincronizar("adcPermanencia", dados, UI.renderAdcPermanencia);
      } catch (error) {
        console.warn("[APIManager] AdcPermanencia offline:", error.message);
        _sincronizar("adcPermanencia", Fallbacks.adcPermanencia(), UI.renderAdcPermanencia);
      }
    },

    carregarAdcCOrganica: async () => {
      try {
        const response = await fetch(globalThis.APIS.ADC_C_ORGANICA);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), soldoCota: Utils.safeString(row.c[2]?.v), descricao: Utils.safeString(row.c[3]?.v), sigla: Utils.safeString(row.c[4]?.v) })).filter((i) => i.descricao);
        _sincronizar("adcCOrganica", dados, UI.renderAdcCOrganica);
      } catch (error) {
        console.warn("[APIManager] AdcCOrganica offline:", error.message);
        _sincronizar("adcCOrganica", Fallbacks.adcCOrganica(), UI.renderAdcCOrganica);
      }
    },

    carregarRegioes: async () => {
      const _notificar = () => globalThis.UIRequerentes?.atualizarSVPR?.();
      try {
        const response = await fetch(globalThis.APIS.REGIOES);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, codom: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v), nomeParecer: Utils.safeString(row.c[3]?.v), nomeTPM: Utils.safeString(row.c[4]?.v), sigla: Utils.safeString(row.c[5]?.v), siglaParecer: Utils.safeString(row.c[6]?.v), descricaoParecer: Utils.safeString(row.c[7]?.v), cidade: Utils.safeString(row.c[8]?.v), uf: Utils.safeString(row.c[9]?.v), sigla_uf: Utils.safeString(row.c[10]?.v), categoria: Utils.safeString(row.c[11]?.v) })).filter((i) => i.descricao);
        _sincronizar("regioes", dados, UI.renderRegioes, _notificar);
      } catch (error) {
        console.warn("[APIManager] Regioes offline:", error.message);
        _sincronizar("regioes", Fallbacks.regioes(), UI.renderRegioes, _notificar);
      }
    },

    carregarOrgaos: async () => {
      const _notificarOM = () => {
        globalThis.UIRequerentes?.atualizarOM?.();
        globalThis.UIInstituidor?.atualizarSelectsAPI?.();
      };
      try {
        const response = await fetch(globalThis.APIS.ORGAOS);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => {
          const sigla  = Utils.safeString(row.c[2]?.v);
          const catRaw = Utils.safeString(row.c[8]?.v) || CONSTANTES.SVPGu;
          return { id: row.c[0]?.v || idx + 1, codom: Utils.safeString(row.c[1]?.v), sigla, descricao: Utils.safeString(row.c[3]?.v), cidade: Utils.safeString(row.c[4]?.v), nome_uf: Utils.safeString(row.c[5]?.v), uf: Utils.safeString(row.c[6]?.v), rm: Utils.safeString(row.c[7]?.v), categoria: catRaw.toUpperCase() === CONSTANTES.SVPR ? CONSTANTES.SVPR : CONSTANTES.SVPGu };
        }).filter((i) => i.sigla);
        _sincronizar("orgaos", dados, UI.renderOrgaos, _notificarOM);
      } catch (error) {
        console.warn("[APIManager] Orgaos offline:", error.message);
        _sincronizar("orgaos", Fallbacks.orgaos(), UI.renderOrgaos, _notificarOM);
      }
    },

    carregarGrauParentesco: async () => {
      const _notificar = () => globalThis.UIRequerentes?.atualizarGrauParentesco?.();
      try {
        const response = await fetch(globalThis.APIS.GRAU_PARENTESCO);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => {
          const descricao = Utils.safeString(row.c[2]?.v);
          return { id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao, obs: Utils.safeString(row.c[3]?.v), amparoLegal: Utils.safeString(row.c[4]?.v) };
        }).filter((i) => i.descricao);
        _sincronizar("grauParentesco", dados, UI.renderGrauParentesco, _notificar);
      } catch (error) {
        console.warn("[APIManager] GrauParentesco offline:", error.message);
        _sincronizar("grauParentesco", Fallbacks.grauParentesco(), UI.renderGrauParentesco, _notificar);
      }
    },

    carregarEstadoCivil: async () => {
      const _notificar = () => globalThis.UIRequerentes?.atualizarEstadoCivil?.();
      try {
        const response = await fetch(globalThis.APIS.ESTADO_CIVIL);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("estadoCivil", dados, UI.renderEstadoCivil, _notificar);
      } catch (error) {
        console.warn("[APIManager] EstadoCivil offline:", error.message);
        _sincronizar("estadoCivil", Fallbacks.estadoCivil(), UI.renderEstadoCivil, _notificar);
      }
    },

    carregarTiposProcessos: async () => {
      const _notificar = () => globalThis.UIRequerentes?.atualizarTiposProcessos?.();
      try {
        const response = await fetch(globalThis.APIS.TIPO_PROCESSO);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("tiposProcessos", dados, UI.renderTiposProcessos, _notificar);
      } catch (error) {
        console.warn("[APIManager] TiposProcessos offline:", error.message);
        _sincronizar("tiposProcessos", Fallbacks.tiposProcessos(), UI.renderTiposProcessos, _notificar);
      }
    },

    carregarTiposBancos: async () => {
      const _notificar = () => globalThis.UIRequerentes?.atualizarTiposBancos?.();
      try {
        const response = await fetch(globalThis.APIS.TIPO_BANCOS);
        if (!response.ok) throw new Error(response.statusText);
        const json = Utils.parseGoogleResponse(await response.text());
        const dados = json.table.rows.map((row, idx) => ({ id: row.c[0]?.v || idx + 1, cod: Utils.safeString(row.c[1]?.v), descricao: Utils.safeString(row.c[2]?.v) })).filter((i) => i.descricao);
        _sincronizar("tiposBancos", dados, UI.renderTiposBancos, _notificar);
      } catch (error) {
        console.warn("[APIManager] TiposBancos offline:", error.message);
        _sincronizar("tiposBancos", Fallbacks.tiposBancos(), UI.renderTiposBancos, _notificar);
      }
    },
  };

  // ========== UI RENDER ==========

  const UI = {
    renderPostos: () => {
      // IDs sincronizados com SNAPSHOT_CFG do ui-instituidor.js
      const ids = ["pgRealInst","postoRealCalculo","pgProventosReservaInst","postoRbghiInst","postoCalculoProventos","postoCalculoRBGHI","pgReformaInst","pgRealCalculo","pgProventosInst","pgAdcCOrganica",];
      const dados = [...cache.postos].sort((a, b) => {
        if (a.categoria === CONSTANTES.POSTOS && b.categoria !== CONSTANTES.POSTOS) return -1;
        if (a.categoria !== CONSTANTES.POSTOS && b.categoria === CONSTANTES.POSTOS) return 1;
        return a.sigla.localeCompare(b.sigla);
      });
      ids.forEach((id) => {
        let lastCategory = "";
        Utils.populateSelect(id, dados, (item) => {
          const fragment = document.createDocumentFragment();
          if (item.categoria !== lastCategory) {
            if (lastCategory !== "") { const sep = document.createElement("option"); sep.disabled = true; sep.textContent = "─────────────────────"; fragment.appendChild(sep); }
            const catHeader = document.createElement("option"); catHeader.disabled = true; catHeader.style.fontWeight = "bold"; catHeader.textContent = `▼ ${item.categoria}`; fragment.appendChild(catHeader);
            lastCategory = item.categoria;
          }
          const opt = document.createElement("option"); opt.value = item.sigla; opt.textContent = item.sigla; fragment.appendChild(opt);
          return fragment;
        });
      });
    },

    renderArmas: () => {
      const ids = ["armaMil"];
      const catOrder = { Arma:1, Quadro:2, Serviço:3 };
      // S7735: condição positiva no ternário do sort
      const dados = [...cache.armas].sort((a, b) => {
        const ca = catOrder[a.categoria] || 9;
        const cb = catOrder[b.categoria] || 9;
        return ca === cb ? a.descricao.localeCompare(b.descricao) : ca - cb;
      });
      ids.forEach((id) => {
        let lastCategory = "";
        Utils.populateSelect(id, dados, (item) => {
          const fragment = document.createDocumentFragment();
          if (item.categoria !== lastCategory) {
            if (lastCategory !== "") { const sep = document.createElement("option"); sep.disabled = true; sep.textContent = "─────────────────────"; fragment.appendChild(sep); }
            const catHeader = document.createElement("option"); catHeader.disabled = true; catHeader.style.fontWeight = "bold"; catHeader.textContent = `▼ ${item.categoria.toUpperCase()}`; fragment.appendChild(catHeader);
            lastCategory = item.categoria;
          }
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; fragment.appendChild(opt);
          return fragment;
        });
      });
    },

    renderCondicoesMil: () => {
      ["condicaoMil"].forEach((id) => {
        Utils.populateSelect(id, cache.condicoesMil, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderTipReforma: () => {
      ["motivoReforma"].forEach((id) => {
        Utils.populateSelect(id, cache.tipReforma, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderContribuicaoPensao: () => {
      // contribuicaoInst = campo do Instituidor; contribuicaoPensao = Cálculo (Pensão Mil)
      ["contribuicaoInst", "contribuicaoPensaoMil"].forEach((id) => {
        Utils.populateSelect(id, cache.contribuicaoPensao, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderAdcHabilitacao: () => {
      ["adcHabilitacao"].forEach((id) => {
        Utils.populateSelect(id, cache.adcHabilitacao, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderAdcPermanencia: () => {
      ["adcPermanencia"].forEach((id) => {
        Utils.populateSelect(id, cache.adcPermanencia, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod;
          opt.textContent = item.percetual ? `${item.percetual} — ${item.percetual}` : item.percetual;
          return opt;
        });
      });
    },

    renderAdcCOrganica: () => {
      ["adcCOrganica"].forEach((id) => {
        Utils.populateSelect(id, cache.adcCOrganica, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod;
          opt.textContent = item.sigla ? `${item.sigla} — ${item.descricao}` : item.descricao;
          return opt;
        });
      });
    },

    renderRegioes: () => {
      ["regiaoMilitar"].forEach((id) => {
        Utils.populateSelect(id, cache.regioes, (item) => {
          const opt = document.createElement("option"); opt.value = item.codom; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderOrgaos: () => {
      const ids = ["svpInst","svpReq","omVinculacao"];
      const dados = [...cache.orgaos].sort((a, b) => {
        if (a.categoria === CONSTANTES.SVPR && b.categoria !== CONSTANTES.SVPR) return -1;
        if (a.categoria !== CONSTANTES.SVPR && b.categoria === CONSTANTES.SVPR) return 1;
        return a.sigla.localeCompare(b.sigla);
      });
      ids.forEach((id) => {
        let lastCategory = "";
        Utils.populateSelect(id, dados, (item) => {
          const fragment = document.createDocumentFragment();
          if (item.categoria !== lastCategory) {
            if (lastCategory !== "") { const sep = document.createElement("option"); sep.disabled = true; sep.textContent = "─────────────────────"; fragment.appendChild(sep); }
            const catHeader = document.createElement("option"); catHeader.disabled = true; catHeader.style.fontWeight = "bold"; catHeader.textContent = `▼ ${item.categoria}`; fragment.appendChild(catHeader);
            lastCategory = item.categoria;
          }
          const opt = document.createElement("option"); opt.value = item.sigla; opt.textContent = item.sigla; opt.title = item.descricao; fragment.appendChild(opt);
          return fragment;
        });
      });
    },

    // Nota: os selects de grauParentesco dinâmicos (UIRequerentes) têm IDs únicos
    // por card e são alimentados diretamente via CacheDados + fila de pendentes.
    // Este render cobre apenas selects estáticos com id="grauParentesco" fixo.
    renderGrauParentesco: () => {
      ["grauParentesco"].forEach((id) => {
        Utils.populateSelect(id, cache.grauParentesco, (item) => {
          const opt = document.createElement("option");
          opt.value = item.cod;
          opt.textContent = item.descricao;
          if (item.amparoLegal) opt.dataset.amparo = item.amparoLegal;
          return opt;
        });
      });
    },

    // Nota: selects de EstadoCivil dinâmicos alimentados via CacheDados + fila.
    // BUG-API-03: removido "Estado Civil" (string com espaço — nunca casa com getElementById).
    renderEstadoCivil: () => {
      ["estadoCivilReq"].forEach((id) => {
        Utils.populateSelect(id, cache.estadoCivil, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderTiposProcessos: () => {
      ["tipoProcesso"].forEach((id) => {
        Utils.populateSelect(id, cache.tiposProcessos, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod; opt.textContent = item.descricao; return opt;
        });
      });
    },

    renderTiposBancos: () => {
      const dados = [...cache.tiposBancos].sort((a, b) => a.descricao.localeCompare(b.descricao));
      ["tipoBanco"].forEach((id) => {
        Utils.populateSelect(id, dados, (item) => {
          const opt = document.createElement("option"); opt.value = item.cod;
          opt.textContent = item.cod ? `${item.cod} — ${item.descricao}` : item.descricao;
          return opt;
        });
      });
    },
  };

  // ========== INICIALIZAÇÃO ==========

  async function init() {
    const notificacao = globalThis.Notificacao;
    const loading = notificacao ? notificacao.mostrar("🔄 Sincronizando dados...", "loading", 0) : null;

    const apiList = [
      { nome: "Postos/Graduações",        method: Services.carregarPostos           },
      { nome: "Armas/Serviços",           method: Services.carregarArmas             },
      { nome: "Condição do Militar",      method: Services.carregarCondicoesMil      },
      { nome: "Tipo/Motivo de Reforma",   method: Services.carregarTipReforma        },
      { nome: "Contribuição p/ Pensão",   method: Services.carregarContribuicaoPensao},
      { nome: "Adicional de Habilitação", method: Services.carregarAdcHabilitacao    },
      { nome: "Adicional de Permanência", method: Services.carregarAdcPermanencia    },
      { nome: "Adc Compensação Orgânica", method: Services.carregarAdcCOrganica      },
      { nome: "Regiões Militares",        method: Services.carregarRegioes           },
      { nome: "Órgãos/OMs",              method: Services.carregarOrgaos             },
      { nome: "Grau de Parentesco",   method: Services.carregarGrauParentesco       },
      { nome: "Estado Civil",             method: Services.carregarEstadoCivil       },
      { nome: "Tipos de Processos",        method: Services.carregarTiposProcessos     },
      { nome: "Tipos de Banco",           method: Services.carregarTiposBancos       },
    ];

    let sucessos = 0, falhas = 0;
    for (const api of apiList) {
      try { await api.method(); sucessos++; }
      catch (e) { console.warn(`[APIManager] Falha ao carregar "${api.nome}":`, e); falhas++; }
    }

    if (loading && notificacao) notificacao.remover(loading);
    if (falhas === 0 && notificacao) notificacao.mostrar("Dados atualizados com sucesso.", "sucesso", 2000);
    else if (notificacao) notificacao.mostrar("Alguns dados estão operando em modo offline.", "aviso", 4000);

    return { sucessos, falhas };
  }

  return { init, cache, Utils, Helpers, Services, UI, Fallbacks };
})();

globalThis.APIManager = APIManager;
