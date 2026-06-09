// ============================================================================
// ── JAVA SCRIPT: MODULO - MENSAGEM WHATSAPP
// Gerenciamento de mensagens e links para suporte via WhatsApp
// ============================================================================
// v3.0.0 — VERSÃO FINAL:
//
//  Conformidade: Fortify e SonarQube
// ============================================================================

document.addEventListener('DOMContentLoaded', function () {
  const whatsappLink = document.getElementById('whatsappLink');

  if (whatsappLink) {
    // Número oficial do suporte DAP
    const numeroSuporte = '556120355991';

    // Detecta horário atual
    const hora = new Date().getHours();
    let saudacao;

    if (hora < 12) {
      saudacao = 'Bom dia! Preciso de auxílio sobre o Sistema SIGPeM, poderia me ajudar?';
    } else if (hora < 18) {
      saudacao = 'Boa tarde! Preciso de auxílio sobre o Sistema SIGPeM, poderia me ajudar?';
    } else {
      saudacao = 'Boa noite! Preciso de auxílio sobre o Sistema SIGPeM, poderia me ajudar?';
    }

    // Monta URL segura do WhatsApp com mensagem padrão
    const url = `https://wa.me/${numeroSuporte}?text=${encodeURIComponent(saudacao)}`;

    // Atualiza o link do botão
    whatsappLink.setAttribute('href', url);
  }
});
