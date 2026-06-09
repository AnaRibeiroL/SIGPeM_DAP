// ===================================================================================
// ── JAVA SCRIPT: MODULO - GERADOR DE DOCUMENTOS
// Gerenciamento de templates Word (.docx) e exportação via docxtemplater + FileSaver
// ==================================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: SonarQube | Fortify (CWE-20/116) | WCAG 2.1 AA
// ==================================================================================
// Responsabilidade Única: Processamento de templates binários (.docx) e download.
//
// Dependências CDN (carregadas no HTML antes deste script):
//   • PizZip          → globalThis.PizZip
//   • Docxtemplater   → globalThis.docxtemplater
//   • FileSaver       → globalThis.saveAs
// =================================================================================

const DocumentGenerator = (function () {
  'use strict';

  // ── Pasta raiz dos modelos Word ──────────────────────────────────────────────
  const PASTA_MODELOS = './docx/';

  // Os modelos atuais usam extensão única .docx (ex.: modelo_tpm_sigpem.docx).
  // Aceita o nome com ou sem a extensão e normaliza para um único .docx.
  function _resolverNomeArquivo(nomeModelo) {
    const base = nomeModelo.endsWith('.docx') ? nomeModelo : nomeModelo + '.docx';
    return PASTA_MODELOS + base;
  }

  // S7756: Blob#arrayBuffer() é mais direto que FileReader#readAsArrayBuffer
  function _lerBlobComoArrayBuffer(blob) {
    return blob.arrayBuffer();
  }

  // ── Validação de dependências CDN ─────────────────────────────────────────────
  function _verificarDependencias() {
    const ausentes = [];
    if (!globalThis.PizZip) ausentes.push('PizZip');
    if (!globalThis.docxtemplater) ausentes.push('docxtemplater');
    if (!globalThis.saveAs) ausentes.push('FileSaver (saveAs)');
    if (ausentes.length > 0) {
      throw new Error(`Dependências CDN ausentes: ${ausentes.join(', ')}.`);
    }
  }

  // ── Sanitização de seções órfãs nos modelos ─────────────────────────────────
  /**
   * Alguns modelos foram autorados com seções {#tag} (ou {^tag}) sem o
   * fechamento {/tag} — geralmente porque a intenção era um campo simples {tag},
   * mas o autor digitou o "#" de seção dentro de um campo de formulário do Word.
   * O docxtemplater rejeita "loops" não fechados e aborta toda a geração.
   *
   * Estratégia conservadora: para cada parte do documento (corpo, cabeçalhos,
   * rodapés) que NÃO contém nenhum fechamento "{/", convertemos as aberturas
   * "{#tag}"/"{^tag}" em tags simples "{tag}". Modelos com loops corretamente
   * fechados (que contêm "{/...}") são preservados intactos.
   *
   * @param {PizZip} zip - Instância PizZip do .docx carregado.
   */
  function _sanitizarSecoesOrfas(zip) {
    const partes = Object.keys(zip.files).filter((nome) =>
      /word\/(document|header\d*|footer\d*)\.xml$/.test(nome)
    );
    partes.forEach((nome) => {
      const arquivo = zip.file(nome);
      if (!arquivo) return;
      const xml = arquivo.asText();
      if (xml.includes('{/')) return; // há fechamentos → respeita loops legítimos
      if (!/\{[#^]/.test(xml)) return; // nada a sanitizar nesta parte
      // Remove o marcador de seção/condição imediatamente após a chave de abertura.
      zip.file(nome, xml.replace(/\{[#^]\s*/g, '{'));
    });
  }

  // ── Nome do arquivo final para download ──────────────────────────────────────
  function _montarNomeDownload(nomeModelo, payload) {
    const base = nomeModelo.replace(/\.docx(\.docx)?$/, '');
    // nup pode vir como sentinela "Não se aplica" (de coletarPayload*) — trata como ausente.
    const nupBruto = payload?.nup ? String(payload.nup).trim() : '';
    const nupValido = nupBruto && nupBruto.toLowerCase() !== 'não se aplica';
    // S7781: replaceAll() > replace(/regex/g)
    const sufixo = nupValido ? `_NUP_${nupBruto.replaceAll('/', '-')}` : '_SIGPeM';
    return `${base}${sufixo}.docx`;
  }

  // ── API PÚBLICA ───────────────────────────────────────────────────────────────

  /**
   * Carrega um modelo Word da pasta ./docx/, injeta o payload via docxtemplater
   * e dispara o download pelo FileSaver — tudo de forma assíncrona.
   *
   * @param {string} nomeModelo - Nome do arquivo na pasta de modelos.
   *   Exemplos aceitos:
   *     'modelo_nota_sigpem'          → resolve para modelo_nota_sigpem.docx.docx
   *     'modelo_nota_sigpem.docx'     → resolve para modelo_nota_sigpem.docx.docx
   *     'modelo_nota_sigpem.docx.docx'→ usa diretamente
   *
   * @param {Object} payload - Objeto com os dados para substituição nas tags do template.
   *   Propriedade especial: payload.nup (string) — usada como sufixo no nome do arquivo.
   *
   * @returns {Promise<void>}
   */
  async function exportarParaWord(nomeModelo, payload) {
    try {
      _verificarDependencias();

      const caminho = _resolverNomeArquivo(nomeModelo);

      // 1. Busca o template binário no servidor
      const resposta = await fetch(caminho);
      if (!resposta.ok) {
        throw new Error(`Modelo não encontrado: [${caminho}] — HTTP ${resposta.status}`);
      }
      const blob = await resposta.blob();

      // 2. Leitura assíncrona sem travar a thread visual
      const buffer = await _lerBlobComoArrayBuffer(blob);

      // 3. Instancia o motor de templates com as opções recomendadas
      const zip = new globalThis.PizZip(buffer);

      // Corrige seções {#tag} órfãs (sem {/tag}) antes de instanciar o motor.
      _sanitizarSecoesOrfas(zip);

      const doc = new globalThis.docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        // CWE-20 / robustez: qualquer tag do modelo sem dado correspondente vira
        // string vazia em vez de lançar exceção e abortar a geração. Garante que
        // o documento sempre seja produzido, mesmo com modelos parcialmente preenchidos.
        nullGetter: () => '',
      });

      // 4. Executa a fusão dos dados (render pode lançar exceção por tag inválida)
      doc.render(payload ?? {});

      // 5. Gera o Blob final do documento preenchido
      const arquivoFinal = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

      // 6. Dispara o download nativo via FileSaver
      const nomeDownload = _montarNomeDownload(nomeModelo, payload);
      globalThis.saveAs(arquivoFinal, nomeDownload);

      globalThis.Notificacao?.mostrar?.('Documento exportado com sucesso!', 'sucesso', 3000);
    // S7718: catch param deve se chamar 'error' (convenção da regra)
    } catch (error) {
      console.error('[DocumentGenerator] Erro ao exportar Word:', error.message);
      globalThis.Notificacao?.mostrar?.(`Falha ao gerar o documento: ${error.message}`, 'erro', 5000);
    }
  }

  // ── CSS do contracheque com variáveis CSS resolvidas para Word ───────────────
  // Word não interpreta CSS custom properties (--var); valores fixos são necessários.
  function _cssContrachequeWord() {
    return `
      body {
        font-family: 'Roboto', Arial, sans-serif;
        font-size: 13px;
        color: #1f2937;
        margin: 0;
        padding: 0;
      }
      .contracheque-wrap {
        width: 100%;
        border: 1.5px solid #d1d5db;
        border-radius: 8px;
        overflow: hidden;
        font-size: 13px;
        font-family: 'Roboto', Arial, sans-serif;
        background: #ffffff;
      }
      .cc-cabecalho {
        display: flex;
        align-items: stretch;
        border-bottom: 1.5px solid #d1d5db;
        background: #f8f9fc;
        min-height: 72px;
      }
      .cc-titulo-area {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 10px 16px;
        text-align: center;
        border-right: 1px solid #f3f4f6;
      }
      .cc-org {
        font-size: 12px;
        font-weight: 600;
        color: #1f2937;
        text-transform: uppercase;
        letter-spacing: 0.3px;
        line-height: 1.4;
      }
      .cc-doc-titulo {
        margin-top: 6px;
        font-size: 14px;
        font-weight: 600;
        color: #1f2937;
        border: 1.5px solid #d1d5db;
        padding: 3px 12px;
        border-radius: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      .cc-periodo-area {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 12px 16px;
        min-width: 110px;
        text-align: center;
      }
      .cc-periodo-label {
        font-size: 11px;
        font-weight: 500;
        text-transform: uppercase;
        color: #6b7280;
        letter-spacing: 0.4px;
      }
      .cc-periodo-val {
        font-size: 14px;
        font-weight: 600;
        color: #1f2937;
        margin-top: 3px;
        text-transform: uppercase;
      }
      .cc-tabela-info {
        width: 100%;
        border-collapse: collapse;
        border-bottom: 1.5px solid #d1d5db;
      }
      .cc-info-label {
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        color: #6b7280;
        border: 0.5px solid #f3f4f6;
        background: #f0f4fb;
        white-space: nowrap;
      }
      .cc-info-val {
        padding: 5px 10px;
        font-size: 13px;
        color: #1f2937;
        border: 0.5px solid #f3f4f6;
      }
      .cc-info-nome {
        font-weight: 600;
        font-size: 14px;
        text-transform: uppercase;
        letter-spacing: 0.3px;
      }
      .cc-tabela-rendimentos {
        width: 100%;
        border-collapse: collapse;
      }
      .cc-thead-tr {
        background: #f0f4fb;
      }
      .cc-th {
        padding: 6px 10px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.3px;
        color: #6b7280;
        border: 0.5px solid #e5e7eb;
        text-align: left;
      }
      .cc-td {
        padding: 5px 10px;
        font-size: 13px;
        color: #1f2937;
        border: 0.5px solid #f3f4f6;
        vertical-align: middle;
      }
      .cc-td-cod  { width: 8%;  font-family: Consolas, monospace; font-size: 12px; color: #6b7280; }
      .cc-td-desc { width: 32%; font-weight: 500; }
      .cc-td-info { width: 14%; text-align: center; color: #6b7280; font-size: 12px; }
      .cc-td-val  { width: 15%; text-align: right; color: #0f6e56; font-weight: 500; }
      .cc-tfoot-tr {
        background: #f8f9fc;
        border-top: 1.5px solid #d1d5db;
      }
      .cc-td-total {
        font-weight: 600;
        font-size: 13px;
        text-transform: uppercase;
        letter-spacing: 0.3px;
        color: #1f2937;
      }
      .cc-td-total-val {
        font-weight: 600;
        font-size: 14px;
        color: #1e5fa8;
        text-align: right;
      }
      .cc-tabela-rendimentos tbody tr:nth-child(even) {
        background: #f0f4fb;
      }
      .cc-rodape {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-top: 1px solid #f3f4f6;
        font-size: 11px;
        color: #9ca3af;
        background: #f8f9fc;
        font-style: italic;
      }
      .cc-linha-rendimento td.cc-td-val:last-child {
        color: #0f6e56;
        font-weight: 500;
      }
      .no-print { display: none; }
    `;
  }

  // ── Monta o documento HTML completo no formato Word ───────────────────────────
  function _montarDocumentoWordHtml(htmlConteudo, css) {
    const dataGeracao = new Date().toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

    return `
<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40"
      lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="Generator" content="SIGPeM-EB v3.0.0">
  <title>Contracheque da Pensão Militar — SIGPeM-EB</title>
  <!--[if gte mso 9]><xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>90</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml><![endif]-->
  <style>${css}</style>
</head>
<body>
  <div style="font-family:'Roboto',Arial,sans-serif;font-size:11px;color:#6b7280;
              margin-bottom:12px;text-align:right;">
    SIGPeM-EB — Gerado em: ${dataGeracao}
  </div>
  ${htmlConteudo}
  <div style="margin-top:20px;font-family:'Roboto',Arial,sans-serif;font-size:10px;
              color:#9ca3af;text-align:center;border-top:1px solid #e5e7eb;
              padding-top:10px;">
    Documento gerado pelo SIGPeM-EB — Sistema Integrado de Gestão de Pensão Militar
    do Exército Brasileiro | DAP — Diretoria de Assistência ao Pessoal
  </div>
</body>
</html>`.trim();
  }

  // ── Exporta o contracheque como arquivo Word (.doc) ──────────────────────────
  /**
   * Lê o HTML renderizado do contracheque via ID do elemento, remove elementos
   * decorativos não imprimíveis e gera um arquivo Word (.doc) via Blob.
   *
   * @param {string} elementId  - ID do elemento contracheque no DOM (ex: 'contrachequeImpressao').
   * @param {Object} [opcoes]   - Opções opcionais: { nomeInstituidor, nup }.
   * @returns {void}
   */
  function exportarContrachequeWord(elementId, opcoes) {
    try {
      const el = document.getElementById(elementId);
      if (!el) {
        throw new Error(`Elemento #${elementId} não encontrado. Preencha o cálculo primeiro.`);
      }

      // Clona o nó para não modificar o DOM original
      const clone = el.cloneNode(true);

      // Remove elementos decorativos que não devem aparecer no Word
      clone.querySelectorAll('.no-print').forEach((n) => n.remove());

      // Substitui ícones FontAwesome por caracteres alternativos (Word não carrega FA)
      clone.querySelectorAll('span[class*="fa-"]').forEach((icon) => {
        const cls = icon.className || '';
        let alt = '';
        if (cls.includes('fa-info-circle'))  alt = '★';
        else if (cls.includes('fa-clock'))   alt = '⏱';
        icon.replaceWith(document.createTextNode(alt));
      });

      const htmlConteudo = clone.outerHTML;
      const css          = _cssContrachequeWord();
      const docHtml      = _montarDocumentoWordHtml(htmlConteudo, css);

      // Monta o nome do arquivo
      const nup        = opcoes?.nup         || '';
      const instituidor = opcoes?.nomeInstituidor
        ? `_${String(opcoes.nomeInstituidor).replaceAll(' ', '_').substring(0, 30)}`
        : '';
      const sufixoNup   = nup ? `_NUP_${nup.replaceAll('/', '-')}` : '';
      const nomeArquivo = `SIGPeM_Contracheque${instituidor}${sufixoNup}.doc`;

      // Cria Blob no formato Word HTML (BOM UTF-8 obrigatório para Word reconhecer acentos)
      const blob = new Blob(['﻿', docHtml], { type: 'application/msword' });

      if (globalThis.saveAs) {
        globalThis.saveAs(blob, nomeArquivo);
      } else {
        // Fallback nativo sem FileSaver
        const link = document.createElement('a');
        link.href     = URL.createObjectURL(blob);
        link.download = nomeArquivo;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 15000);
      }

      globalThis.Notificacao?.mostrar?.(
        'Contracheque exportado para Word com sucesso!',
        'sucesso',
        3000,
      );
    } catch (error) {
      console.error('[DocumentGenerator] Erro ao exportar contracheque Word:', error);
      globalThis.Notificacao?.mostrar?.(
        `Falha ao gerar o arquivo Word: ${error.message}`,
        'erro',
        5000,
      );
    }
  }

  // ── Registro global ───────────────────────────────────────────────────────────
  return { exportarParaWord, exportarContrachequeWord };
})();

globalThis.DocumentGenerator = DocumentGenerator;
