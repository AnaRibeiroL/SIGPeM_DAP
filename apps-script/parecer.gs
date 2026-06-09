/**
 * SIGPeM-EB — Web App para GERAR e REGISTRAR o número do Parecer.
 *
 * Planilha "PARECER" (colunas):
 *   A = ID (numparecer, ex.: "1ª RM-0001/2026")
 *   B = NUP
 *   C = SVPR
 *   D = DATA
 *   E = TIPO DE PROCESSO
 *
 * COMO PUBLICAR:
 *   1. Abra a planilha → Extensões → Apps Script.
 *   2. Cole este arquivo (substitua o conteúdo padrão) e salve.
 *   3. Implantar → Nova implantação → Tipo "App da Web".
 *        • Executar como: Eu
 *        • Quem pode acessar: Qualquer pessoa
 *   4. Copie a URL terminada em /exec e cole em CONFIG.PARECER.ENDPOINT (js/config.js).
 *
 * Contrato (chamado por JSONP a partir do navegador):
 *   GET .../exec?action=gerarParecer&svpr=..&nup=..&tipo=..&ano=..&callback=cb
 *   resposta:  cb({ "numero": "1ª RM-0001/2026" })   (ou cb({ "erro": "..." }))
 */

var PARECER_SHEET_ID = '1vAmKoNyxFxl31RRq09fytp-Edu-1dXvsKODWvrLLphQ';
var PARECER_ABA = 'PARECER';

function doGet(e) {
  var p = (e && e.parameter) || {};
  var callback = p.callback || '';
  var out;
  try {
    if (p.action === 'gerarParecer') {
      out = { numero: gerarNumeroParecer_(p.svpr, p.nup, p.tipo, p.ano) };
    } else {
      out = { erro: 'Acao desconhecida.' };
    }
  } catch (err) {
    out = { erro: String((err && err.message) || err) };
  }

  var json = JSON.stringify(out);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Gera o próximo número livre para a SVPR/ano e grava a linha de forma atômica.
 * O LockService serializa as chamadas → garante que dois usuários não recebam
 * o mesmo número simultaneamente.
 */
function gerarNumeroParecer_(svpr, nup, tipo, ano) {
  svpr = (svpr || '').toString().trim();
  if (!svpr) throw new Error('SVPR nao informado.');
  ano = (ano || new Date().getFullYear()).toString().trim();

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = SpreadsheetApp.openById(PARECER_SHEET_ID).getSheetByName(PARECER_ABA);
    if (!sh) throw new Error('Aba "' + PARECER_ABA + '" nao encontrada.');

    var ultima = sh.getLastRow();
    var existentes = ultima >= 1 ? sh.getRange(1, 1, ultima, 1).getValues() : [];
    var re = new RegExp('^' + escaparRegex_(svpr) + '-(\\d+)/' + escaparRegex_(ano) + '$');
    var max = 0;
    for (var i = 0; i < existentes.length; i++) {
      var v = (existentes[i][0] || '').toString().trim();
      var m = re.exec(v);
      if (m) {
        var seq = parseInt(m[1], 10);
        if (!isNaN(seq) && seq > max) max = seq;
      }
    }

    var numero = svpr + '-' + ('0000' + (max + 1)).slice(-4) + '/' + ano;
    var tz = Session.getScriptTimeZone() || 'America/Sao_Paulo';
    var data = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy');
    sh.appendRow([numero, nup || '', svpr, data, tipo || '']);
    return numero;
  } finally {
    lock.releaseLock();
  }
}

function escaparRegex_(s) {
  return s.toString().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
