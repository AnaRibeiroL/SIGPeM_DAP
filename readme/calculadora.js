// ============================================================================
// 🧮 CALCULADORA - Cálculo da Pensão Militar
// ============================================================================

const Calculadora = (function() {
    'use strict';
    
    /**
     * Converte string monetária para número
     */
    function parseMoeda(valorStr) {
        if (!valorStr) return 0;
        const limpo = valorStr.replace(/[^\d,]/g, '').replace(',', '.');
        return parseFloat(limpo) || 0;
    }
    
    /**
     * Formata número para moeda
     */
    function formatarMoeda(valor) {
        return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    
    /**
     * Obtém valor de um campo
     */
    function getValorCampo(id) {
        const el = document.getElementById(id);
        if (!el) return 0;
        return parseMoeda(el.value);
    }
    
    /**
     * Obtém percentual de um campo
     */
    function getPercentualCampo(id) {
        const el = document.getElementById(id);
        if (!el) return 0;
        let val = el.value.replace('%', '').replace(',', '.');
        return parseFloat(val) || 0;
    }
    
    /**
     * Calcula o soldo base baseado no posto e ano
     */
    function calcularSoldoBase(posto, ano) {
        // Busca nos dados de cache
        if (window.APIManager && window.APIManager.cache && window.APIManager.cache.postos) {
            const postoData = window.APIManager.cache.postos.find(p => p.descricao === posto);
            if (postoData) {
                if (ano === '2024') return parseMoeda(postoData.soldo2024);
                if (ano === '2025') return parseMoeda(postoData.soldo2025);
                if (ano === '2026') return parseMoeda(postoData.soldo2026);
            }
        }
        return 0;
    }
    
    /**
     * Função principal de cálculo
     */
    function calcular() {
        try {
            // Obter valores dos campos
            const postoCalculo = document.getElementById('postoCalculoPensaoMil')?.value || '';
            const anoSoldo = document.getElementById('anoSoldo')?.value || '2025';
            const percentualSoldo = getPercentualCampo('percentualSoldo') || 100;
            const adicionalTempo = getPercentualCampo('adicionalTempo') || 0;
            
            // Calcular soldo base
            let soldoBase = calcularSoldoBase(postoCalculo, anoSoldo);
            
            // Aplicar proporcional
            const soldoProporcional = soldoBase * (percentualSoldo / 100);
            
            // Calcular adicionais
            const valorAdicionalTempo = soldoProporcional * (adicionalTempo / 100);
            
            // Total bruto
            const totalBruto = soldoProporcional + valorAdicionalTempo;
            
            // Atualizar interface
            atualizarContracheque(soldoProporcional, valorAdicionalTempo, totalBruto);
            
            // Salvar no estado global
            if (window.EstadoApp) {
                window.EstadoApp.calculo = {
                    soldoBase,
                    soldoProporcional,
                    percentualSoldo,
                    adicionalTempo,
                    valorAdicionalTempo,
                    totalBruto,
                    data: new Date().toISOString()
                };
                salvarLocal();
            }
            
            if (window.Notificacao) {
                window.Notificacao.mostrar("Cálculo atualizado com sucesso!", "sucesso", 2000);
            }
            
            return totalBruto;
            
        } catch (e) {
// console.error removed
            if (window.Notificacao) {
                window.Notificacao.mostrar("Erro ao calcular valores. Verifique os campos.", "erro");
            }
            return 0;
        }
    }
    
    /**
     * Atualiza o contracheque na interface
     */
    function atualizarContracheque(soldo, adicionalTempo, total) {
        const container = document.getElementById('contrachequeConteudo');
        if (!container) return;
        
        const html = `
            <div style="overflow-x: auto;">
                <table class="tabela-calculo" style="width:100%; border-collapse:collapse; margin-top:20px;">
                    <thead>
                        <tr style="background:#f8f9fa; border-bottom:2px solid #dee2e6;">
                            <th style="padding:12px; text-align:left;">Descrição</th>
                            <th style="padding:12px; text-align:right;">Valor (R$)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style="padding:10px; border-bottom:1px solid #eee;">Soldo Proporcional</td>
                            <td style="padding:10px; text-align:right; border-bottom:1px solid #eee;">${formatarMoeda(soldo)}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px; border-bottom:1px solid #eee;">Adicional de Tempo de Serviço</td>
                            <td style="padding:10px; text-align:right; border-bottom:1px solid #eee;">${formatarMoeda(adicionalTempo)}</td>
                        </tr>
                        <tr style="background:#e8f5e9; font-weight:bold;">
                            <td style="padding:12px;">TOTAL BRUTO</td>
                            <td style="padding:12px; text-align:right;">${formatarMoeda(total)}</td>
                        </tr>
                    </tbody>
                </table>
                <div style="margin-top:15px; padding:10px; background:#f0f7ff; border-radius:8px;">
                    <small><i class="fas fa-info-circle"></i> Este é um valor estimado. O cálculo final pode variar conforme legislação aplicável.</small>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
    }
    
    /**
     * Salva no localStorage
     */
    function salvarLocal() {
        try {
            if (window.EstadoApp && window.EstadoApp.calculo) {
                localStorage.setItem('sigpem_calculo', JSON.stringify(window.EstadoApp.calculo));
            }
        } catch (e) {
// console.warn removed
        }
    }
    
    /**
     * Restaura dados salvos
     */
    function restaurarLocal() {
        try {
            const salvo = localStorage.getItem('sigpem_calculo');
            if (salvo && window.EstadoApp) {
                window.EstadoApp.calculo = JSON.parse(salvo);
            }
        } catch (e) {
// console.warn removed
        }
    }
    
    /**
     * Atualiza campos de posto dinamicamente
     */
    function atualizarPostoCalculo() {
        const pgReal = document.getElementById('pgRealCalculo')?.value;
        const postoProventos = document.getElementById('postoCalculoProventos')?.value;
        const postoRBGHI = document.getElementById('postoCalculoRBGHI')?.value;
        const acordao631 = document.getElementById('acordao631')?.value;
        const acordao2225 = document.getElementById('acordao2225')?.value;
        const contribuicao = document.getElementById('contribuicaoPensaoMil')?.value;
        
        const campoDestino = document.getElementById('postoCalculoPensaoMil');
        if (!campoDestino) return;
        
        // Lógica simplificada para definir o posto de cálculo
        let postoFinal = '';
        
        if (postoRBGHI && acordao2225 === 'aplicou') {
            postoFinal = postoRBGHI;
        } else if (contribuicao === 'um-posto-acima') {
            // Buscar posto acima (simplificado - em produção, consultar API)
            postoFinal = postoProventos ? `${postoProventos} (1º acima)` : pgReal;
        } else if (contribuicao === 'dois-postos-acima') {
            postoFinal = postoProventos ? `${postoProventos} (2º acima)` : pgReal;
        } else {
            postoFinal = postoProventos || pgReal;
        }
        
        campoDestino.value = postoFinal;
        
        // Dispara cálculo automático
        calcular();
    }
    
    /**
     * Configura listeners para cálculo automático
     */
    function configurarListeners() {
        const campos = [
            'pgRealCalculo', 'postoCalculoProventos', 'postoCalculoRBGHI',
            'acordao631', 'acordao2225', 'contribuicaoPensaoMil',
            'anoSoldo', 'percentualSoldo', 'adicionalTempo'
        ];
        
        campos.forEach(campoId => {
            const campo = document.getElementById(campoId);
            if (campo) {
                campo.addEventListener('change', atualizarPostoCalculo);
                campo.addEventListener('input', atualizarPostoCalculo);
            }
        });
    }
    
    /**
     * Inicializa o módulo
     */
    function init() {
        restaurarLocal();
        configurarListeners();
        atualizarPostoCalculo();
// console.log removed
    }
    
    // API Pública
    return {
        init,
        calcular,
        atualizarPostoCalculo,
        parseMoeda,
        formatarMoeda,
        restaurarLocal
    };
    
})();

// Exporta para uso global
if (typeof window !== 'undefined') {
    window.Calculadora = Calculadora;
    window.atualizarContracheque = Calculadora.calcular;
// console.log removed
}