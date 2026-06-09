# 🎖️ SIGPeM-EB - Sistema Integrado de Gestão de Pensão Militar

**README:** Documentação técnica completa para quem for pegar o projeto no futuro.

> Sistema web desenvolvido para auxiliar no cálculo e gestão de processos de pensão militar do Exército Brasileiro (DAP).

![Versão](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Status](https://img.shields.io/badge/status-stable-green.svg)
![License](https://img.shields.io/badge/license-proprietary-red.svg)

---

## 📋 Índice
1. [Sobre o Projeto](#-sobre-o-projeto)
2. [Estrutura do Projeto](#-estrutura-do-projeto)
3. [Instalação e Execução](#-instalação-e-execução)
4. [Tecnologias Utilizadas](#-tecnologias-utilizadas)
5. [Segurança e Boas Práticas](#-segurança-e-boas-práticas)
6. [Futuras Expansões](#-futuras-expansões)

---

## 🚀 Sobre o Projeto

O **SIGPeM-EB** é uma aplicação *Front-end* (SPA - Single Page Application) projetada para:
- Cadastrar dados de instituidores (militares) e requerentes (pensionistas).
- Realizar cálculos complexos de cotas e proventos baseados na legislação vigente.
- Gerar documentação oficial automaticamente (pareceres, fichas).

O sistema opera totalmente no navegador do cliente, garantindo velocidade, mas está preparado para integração com APIs seguras (Backend).

---

## 📂 Estrutura do Projeto

A organização segue padrões modernos de desenvolvimento web:

```text
/sigpem-eb
│
├── index.html          # Arquivo principal (SPA)
├── README.md           # Documentação técnica
│
└── assets              # Recursos estáticos
    ├── css
    │   └── style.css   # Estilos globais responsivos
    ├── js
    │   └── script.js   # Lógica de negócio modular
    └── img             # Imagens otimizadas
        ├── imgdap.png
        └── imgDGP.png

## 💻 Instalação e Execução
Este é um projeto estático, não requer instalação de dependências via NPM para rodar a versão básica.
Download: Baixe o arquivo .zip ou clone o repositório.
Execução: Abra o arquivo index.html em qualquer navegador moderno (Chrome, Edge, Firefox).
Nota: Para funcionalidades de exportação de arquivos, recomenda-se rodar através de um servidor local (ex: Live Server do VSCode) para evitar bloqueios de CORS.       

## 🛠 Tecnologias Utilizadas
HTML5 Semântico: Estrutura acessível e otimizada.
CSS3 (Moderno): Variáveis CSS, Flexbox, Grid Layout e Media Queries para responsividade total.
JavaScript (ES6+): Modular, com uso de Strict Mode e Namespaces.
FontAwesome 6: Ícones vetoriais.
Google Fonts: Tipografia oficial (Roboto).

## 🔒 Segurança e Boas Práticas
O código foi revisado seguindo diretrizes de desenvolvimento seguro:
Prevenção de XSS (Cross-Site Scripting):
Uso de textContent ao invés de innerHTML onde possível.
Função utilitária sanitizeHTML implementada.
Implementação de Content Security Policy (CSP) no <head>.
Responsividade:
Design Mobile-First.
Adaptável a telas de 320px (celulares antigos) a 4K (monitores grandes).
Modularidade:
Código JS separado em objetos (Navigation, Forms, Masks) para facilitar manutenção.
Evita poluição do escopo global (window).

## 🔮 Futuras Expansões
O projeto está pronto para escalar. Próximos passos recomendados:
Autenticação (Login):
Integrar com OAuth2 ou JWT para acesso restrito.
Criar tela de login antes de carregar o main.
Persistência de Dados:
Conectar a uma API REST (Node.js/Java/Python) para salvar os cadastros em banco de dados (PostgreSQL/Oracle).
Atualmente, os dados são voláteis (perdem-se ao recarregar).
Testes:
Implementar testes unitários (Jest) para as funções de cálculo financeiro.


## Getting started

🌐 HTML: SIGPeM – SISTEMA INTEGRADO DE GESTÃO DE PENSÃO MILITAR - EXÉRCITO BRASILEIRO

# 📁 ABA MENU INICIAL - DOCUMENTAÇÃO

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Arquivos do Projeto](#arquivos-do-projeto)
3. [Como Implementar](#como-implementar)
4. [Funcionalidades](#funcionalidades)
5. [IDs Únicos e Classes](#ids-únicos-e-classes)
6. [Navegação Entre Abas](#navegação-entre-abas)
7. [Sistema de Progresso](#sistema-de-progresso)
8. [Atalhos de Teclado](#atalhos-de-teclado)
9. [Responsividade](#responsividade)

---

## 🎯 Visão Geral

O **Menu Inicial** é a tela principal do SIGPeM-EB, onde o usuário visualiza todas as etapas do processo de pensão militar e navega entre elas.

### **Características:**
- ✅ **4 Cards principais** (Instituidor, Beneficiários, Cálculo, Documentos)
- ✅ **Banner de boas-vindas** com saudação personalizada
- ✅ **Sistema de filtros** por tipo de funcionalidade
- ✅ **Busca em tempo real**
- ✅ **Indicadores visuais** de progresso
- ✅ **Cards informativos** sobre o sistema
- ✅ **Atalhos de teclado** para navegação rápida

---

## 📦 Arquivos do Projeto

### 1️⃣ **HTML** - `menu-inicial.html`
Contém toda a estrutura da aba:
- Banner de boas-vindas
- 4 cards de funcionalidades
- Sistema de filtros e busca
- Cards informativos

### 2️⃣ **CSS** - `menu-inicial.css`
Estilos específicos da aba:
- Design moderno com gradientes
- Animações de entrada nos cards
- Efeitos de hover
- Responsividade completa

### 3️⃣ **JavaScript** - `menu-inicial.js`
Funcionalidades interativas:
- Sistema de filtros
- Busca em tempo real
- Navegação entre abas
- Indicadores de progresso
- Atalhos de teclado

---

## 🚀 Como Implementar

### **Passo 1: Adicionar os arquivos**

```bash
projeto/
├── index.html
├── css/
│   ├── styles.css (existente)
│   └── menu-inicial.css (NOVO)
└── js/
    ├── script.js (existente)
    └── menu-inicial.js (NOVO)
```

### **Passo 2: Linkar no HTML principal**

No `<head>` do seu `index.html`:

```html
<!-- CSS do Menu Inicial -->
<link rel="stylesheet" href="css/menu-inicial.css">
```

Antes do `</body>`:

```html
<!-- JS do Menu Inicial -->
<script src="js/menu-inicial.js"></script>
```

### **Passo 3: Inserir a aba**

Copie o conteúdo do arquivo HTML e cole no local onde deseja o menu no seu projeto.

---

## ⚙️ Funcionalidades

### **1. Navegação Entre Abas**

Cada card navega para sua respectiva aba:

```javascript
// Exemplo de uso
navegarPara('cadastroInstituidor'); // Vai para aba Cadastro do Instituidor
navegarPara('cadastroRequerentes'); // Vai para aba Cadastro dos Beneficiários
navegarPara('calculoPensao');       // Vai para aba Cálculo da Pensão
navegarPara('gerarDocumentos');     // Vai para aba Gerar Documentos
navegarPara('menuInicial');         // Volta para o Menu Inicial
```

### **2. Sistema de Filtros**

Filtra cards por categoria:
- 📋 **Todos** - Mostra todos os cards
- 👤 **Cadastro do Instituidor**
- 👥 **Cadastro dos Beneficiários**
- 🧮 **Cálculo da Pensão Militar**
- 📄 **Documentos Concessão Direito**

```javascript
filtrarPorMenuInicial('cadastroInstituidor');
```

### **3. Busca em Tempo Real**

Busca nos:
- Títulos dos cards
- Descrições
- Itens das listas de funcionalidades

### **4. Indicadores de Progresso**

Marca automaticamente os cards concluídos:

```javascript
// Verifica progresso
const progresso = atualizarProgresso();
console.log(progresso);
// {
//   porcentagem: 50,
//   concluidos: 2,
//   total: 4,
//   dados: { ... }
// }

// Marca cards concluídos
marcarCardsConcluidos();
```

### **5. Saudação Personalizada**

Altera a mensagem do banner baseado no horário:
- 🌅 **05:00 - 11:59**: "Bom dia! Bem-vindo ao SIGPeM-EB"
- ☀️ **12:00 - 17:59**: "Boa tarde! Bem-vindo ao SIGPeM-EB"
- 🌙 **18:00 - 04:59**: "Boa noite! Bem-vindo ao SIGPeM-EB"

### **6. Limpar Dados**

Remove todos os dados salvos:

```javascript
limparTodosDados(); // Exibe confirmação antes de apagar
```

---

## 🆔 IDs Únicos e Classes

### **IDs Principais**

| Elemento | ID | Descrição |
|----------|----|-----------  |
| Seção da Aba | `menuInicialAba` | Container principal |
| Banner | `banner-boas-vindas-menu-inicial` | Banner superior |
| Filtros | `filtrosContainerMenuInicial` | Container dos filtros |
| Busca | `searchInputMenuInicial` | Input de pesquisa |
| Grid | `funcionalidadesGridMenuInicial` | Grid de cards |
| Card 1 | `cardMenu1` | Card Instituidor |
| Card 2 | `cardMenu2` | Card Beneficiários |
| Card 3 | `cardMenu3` | Card Cálculo |
| Card 4 | `cardMenu4` | Card Documentos |

### **Classes CSS Exclusivas**

Todas as classes terminam com `-menu-inicial`:

```css
.aba-menu-inicial
.banner-boas-vindas-menu-inicial
.banner-icone-menu-inicial
.banner-titulo-menu-inicial
.banner-descricao-menu-inicial
.filtros-container-menu-inicial
.search-box-menu-inicial
.filter-btn-menu-inicial
.funcionalidades-grid-menu-inicial
.card-funcionalidade-menu-inicial
.card-header-menu-inicial
.card-body-menu-inicial
.card-footer-menu-inicial
.btn-card-menu-inicial
.info-adicional-menu-inicial
.info-card-menu-inicial
```

---

## 🔀 Navegação Entre Abas

### **Como Funciona**

1. Usuário clica em um card
2. Função `navegarPara()` é chamada
3. Todas as abas são ocultadas
4. Aba de destino é exibida
5. Scroll automático para o topo

### **Estrutura das Abas**

Cada aba deve ter:
- Classe: `.aba`
- ID: `{nomeAba}Aba`
- Exemplo: `cadastroInstituidorAba`, `cadastroRequerentesAba`

### **HTML das Abas**

```html
<section id="menuInicialAba" class="aba aba-menu-inicial visivel">
  <!-- Conteúdo -->
</section>

<section id="cadastroInstituidorAba" class="aba aba-instituidor">
  <!-- Conteúdo -->
</section>

<section id="cadastroRequerentesAba" class="aba aba-requerentes">
  <!-- Conteúdo -->
</section>
```

---

## 📊 Sistema de Progresso

### **Como Funciona**

O sistema verifica no `localStorage` se cada etapa foi concluída:

```javascript
{
  instituidorConcluido: true,   // Cadastro do Instituidor
  requerentesConcluido: false,  // Cadastro dos Beneficiários
  calculoConcluido: false,      // Cálculo da Pensão
  documentosConcluido: false    // Gerar Documentos
}
```

### **Chaves do localStorage**

| Etapa | Chave |
|-------|-------|
| Instituidor | `dadosInstituidor` |
| Beneficiários | `dadosRequerentes` |
| Cálculo | `dadosCalculo` |
| Documentos | `dadosDocumentos` |

### **Indicadores Visuais**

Cards concluídos exibem:
- ✅ Badge "✓ Concluído" (verde)
- 🟢 Borda verde no card

---

## ⌨️ Atalhos de Teclado

### **Navegação Rápida**

| Atalho | Ação |
|--------|------|
| `Ctrl/Cmd + 1` | Cadastro do Instituidor |
| `Ctrl/Cmd + 2` | Cadastro dos Beneficiários |
| `Ctrl/Cmd + 3` | Cálculo da Pensão |
| `Ctrl/Cmd + 4` | Gerar Documentos |
| `Ctrl/Cmd + 0` | Voltar ao Menu Inicial |
| `ESC` | Voltar ao Menu Inicial |

### **Como Usar**

```javascript
// Windows/Linux: Ctrl + número
// Mac: Cmd + número

// Exemplo:
// Ctrl + 1 → Abre Cadastro do Instituidor
// ESC → Volta ao Menu Inicial
```

---

## 📱 Responsividade

### **Desktop (1200px+)**
- Grid com 4 colunas
- Banner horizontal
- Todos os elementos visíveis

### **Tablet (768px - 1200px)**
- Grid com 2 colunas
- Banner horizontal compacto
- Filtros em múltiplas linhas

### **Mobile (< 768px)**
- Grid com 1 coluna
- Banner vertical centralizado
- Filtros em coluna única
- Botões de largura total

---

## 🎨 Paleta de Cores

| Cor | Hex | Uso |
|-----|-----|-----|
| Azul Principal | `#2c68bc` | Botões, headers, destaques |
| Azul Escuro | `#1e4a82` | Hover, gradientes |
| Verde | `#10b981` | Sucesso, cards concluídos |
| Cinza Claro | `#f8f9fa` | Backgrounds |
| Cinza Texto | `#6c757d` | Textos secundários |
| Preto | `#2c3e50` | Títulos |

---

## 🔧 Funções Disponíveis

```javascript
// Navegação
navegarPara(abaDestino)

// Filtros
filtrarPorMenuInicial(tipo)

// Progresso
atualizarProgresso()
marcarCardsConcluidos()
marcarCardConcluido(cardId)
contarCardsVisiveis()

// Dados
limparTodosDados()

// Interface
atualizarSaudacao()
initEfeitosCards()
initAtalhosTeclado()
```

---

## ✨ Animações

### **Cards**
- ✅ Entrada: `fadeInUp` com delay progressivo
- ✅ Hover: Elevação 3D com paralaxe
- ✅ Click: Transição suave

### **Banner**
- ✅ Entrada: `slideInDown`
- ✅ Background: Efeito de brilho rotativo

### **Filtros e Busca**
- ✅ Transições suaves
- ✅ Feedback visual instantâneo

---

## ⚠️ Notas Importantes

1. ✅ **Classes únicas**: Todas com sufixo `-menu-inicial`
2. ✅ **Não interfere**: Em outras abas ou estilos globais
3. ✅ **localStorage**: Usado para persistir progresso
4. ✅ **Atalhos**: Funcionam apenas quando o menu está visível
5. ✅ **Responsivo**: Testado em todas as resoluções

---

## 🐛 Troubleshooting

### **Navegação não funciona?**
- Verifique se as abas têm a classe `.aba`
- Confira se os IDs estão corretos (`{nome}Aba`)
- Veja erros no console (F12)

### **Filtros não funcionam?**
- Confira se os `data-filter` estão corretos
- Verifique se os `data-tipo` dos cards coincidem

### **Progresso não atualiza?**
- Verifique se os dados estão sendo salvos no localStorage
- Use `atualizarProgresso()` no console para debug

### **Atalhos não respondem?**
- Verifique se o menu está visível
- Teste com Ctrl (Windows) ou Cmd (Mac)

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique o console do navegador (F12)
2. Confira se todos os arquivos foram carregados
3. Teste as funções individualmente no console

---

## 🎯 Exemplo de Uso Completo

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SIGPeM-EB</title>
  
  <!-- Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  
  <!-- CSS -->
  <link rel="stylesheet" href="css/menu-inicial.css">
</head>
<body>
  
  <!-- Menu Inicial -->
  <section id="menuInicialAba" class="aba aba-menu-inicial visivel">
    <!-- Conteúdo do menu-inicial.html -->
  </section>
  
  <!-- Outras abas -->
  <section id="cadastroInstituidorAba" class="aba aba-instituidor">
    <!-- Conteúdo -->
  </section>
  
  <!-- JavaScript -->
  <script src="js/menu-inicial.js"></script>
</body>
</html>
```

---

# 📁 ABA CADASTRO DO INSTITUIDOR - DOCUMENTAÇÃO

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Arquivos do Projeto](#arquivos-do-projeto)
3. [Como Implementar](#como-implementar)
4. [Funcionalidades](#funcionalidades)
5. [IDs Únicos e Classes](#ids-únicos-e-classes)
6. [Comportamento dos Cards](#comportamento-dos-cards)
7. [Validações](#validações)
8. [Responsividade](#responsividade)

---

## 🎯 Visão Geral

Esta aba permite o cadastro completo do **Instituidor** (militar falecido) da pensão militar, incluindo:

- ✅ **Passo 1**: Cadastro do Instituidor (dados pessoais e funcionais)
- ✅ **Passo 2**: Tempos de Serviço
- ✅ **Passo 3**: Reserva Remunerada
- ✅ **Passo 4**: Dados de Reforma
- ✅ **Passo 5**: Dados de RBGHI

---

## 📦 Arquivos do Projeto

### 1️⃣ **HTML** - `cadastro-instituidor.html`
Contém toda a estrutura da aba com:
- 5 cards de funcionalidades
- Formulários ocultos por padrão
- Sistema de filtros
- Barra de pesquisa
- Botões de navegação

### 2️⃣ **CSS** - `cadastro-instituidor.css`
Estilos específicos da aba:
- Design moderno com gradientes
- Animações suaves
- Responsividade completa
- Tema de cores azul (#2c68bc)

### 3️⃣ **JavaScript** - `cadastro-instituidor.js`
Funcionalidades interativas:
- Expansão/recolhimento de cards
- Toggles de formulários
- Sistema de filtros
- Busca em tempo real
- Validações
- Salvar/carregar dados

---

## 🚀 Como Implementar

### **Passo 1: Adicionar os arquivos**

```bash
projeto/
├── index.html
├── css/
│   ├── styles.css (existente)
│   └── cadastro-instituidor.css (NOVO)
└── js/
    ├── script.js (existente)
    └── cadastro-instituidor.js (NOVO)
```

### **Passo 2: Linkar no HTML principal**

No `<head>` do seu `index.html`:

```html
<!-- CSS da aba Cadastro do Instituidor -->
<link rel="stylesheet" href="css/cadastro-instituidor.css">
```

Antes do `</body>`:

```html
<!-- JS da aba Cadastro do Instituidor -->
<script src="js/cadastro-instituidor.js"></script>
```

### **Passo 3: Inserir a aba**

Copie o conteúdo do arquivo HTML e cole no local onde deseja a aba no seu projeto.

---

## ⚙️ Funcionalidades

### **1. Expansão de Cards**

Ao clicar em um card:
- ✅ O card **ocupa toda a largura** da tela
- ✅ Os outros cards **ficam ocultos**
- ✅ Scroll automático para o card expandido
- ✅ Clicar novamente ou pressionar **ESC** recolhe o card

```javascript
// Exemplo de uso
expandirCardInstituidor('cardInstituidor1');
```

### **2. Toggle de Formulários**

Cada card possui um botão toggle:
- ✅ Exibe/oculta o formulário com **animação suave**
- ✅ Ícone muda de ⬇️ para ⬆️
- ✅ Atributo `aria-expanded` para acessibilidade

```javascript
// Exemplos
toggleCadastroInstituidor();
toggleTemposServico();
toggleReservaRemunerada();
toggleReforma();
toggleRBGHI();
```

### **3. Sistema de Filtros**

Filtra cards por categoria:
- 📋 **Todos**
- 👤 **Informações Pessoais**
- ⏱️ **Tempos de Serviço**
- 📄 **Reserva Remunerada**
- 📝 **Dados de Reforma**
- 💰 **Dados de RBGHI**

```javascript
filtrarPorTipoInstituidor('temposServico');
```

### **4. Busca em Tempo Real**

Busca nos:
- Títulos dos cards
- Descrições
- Itens das listas

### **5. Validação de Formulários**

```javascript
// Valida todos os campos obrigatórios
const valido = validarCadastroInstituidor();

if (valido) {
  alert('✅ Todos os campos estão preenchidos!');
} else {
  alert('❌ Preencha os campos obrigatórios');
}
```

### **6. Salvar e Carregar Dados**

```javascript
// Salvar dados no localStorage
salvarDadosInstituidor();

// Carregar dados salvos
carregarDadosInstituidor();
```

---

## 🆔 IDs Únicos e Classes

### **IDs Principais**

| Elemento | ID | Descrição |
|----------|----|-----------  |
| Seção da Aba | `cadastroInstituidorAba` | Container principal |
| Título | `tituloAbaInstituidor` | Título da aba |
| Filtros | `filtrosContainerInstituidor` | Container dos filtros |
| Busca | `searchInputInstituidor` | Input de pesquisa |
| Grid | `funcionalidadesGridInstituidor` | Grid de cards |
| Card 1 | `cardInstituidor1` | Card Cadastro |
| Card 2 | `cardInstituidor2` | Card Tempos Serviço |
| Card 3 | `cardInstituidor3` | Card Reserva |
| Card 4 | `cardInstituidor4` | Card Reforma |
| Card 5 | `cardInstituidor5` | Card RBGHI |

### **Classes CSS Exclusivas**

Todas as classes terminam com `-instituidor` para evitar conflitos:

```css
.aba-instituidor
.titulo-aba-instituidor
.filtros-container-instituidor
.search-box-instituidor
.filter-btn-instituidor
.funcionalidades-grid-instituidor
.card-funcionalidade-instituidor
.card-header-instituidor
.card-body-instituidor
.card-footer-instituidor
.btn-card-exibir-ocultar-instituidor
.botoes-navegacao-instituidor
```

---

## 🎴 Comportamento dos Cards

### **Estado Normal**
```css
grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
```

### **Estado Expandido**
```css
grid-template-columns: 1fr; /* Ocupa toda a largura */
```

### **Atributo `data-expanded`**
```html
<div data-expanded="false"> <!-- Recolhido -->
<div data-expanded="true">  <!-- Expandido -->
```

---

## ✅ Validações

### **Campos Obrigatórios**

Todos os campos com `required` são validados:

```javascript
// Adiciona classe 'error' se vazio
campo.classList.add('error');

// Remove quando preenchido
campo.classList.remove('error');
```

### **CSS para Erro**

```css
.campo-flutuante input.error {
  border-color: #ef4444;
  background: #fef2f2;
}
```

---

## 📱 Responsividade

### **Desktop (1200px+)**
- Grid com múltiplas colunas
- Todos os elementos lado a lado

### **Tablet (768px - 1200px)**
- Grid com 2 colunas
- Filtros em linha

### **Mobile (< 768px)**
- Grid com 1 coluna
- Filtros verticais
- Botões de largura total

---

## 🎨 Paleta de Cores

| Cor | Hex | Uso |
|-----|-----|-----|
| Azul Principal | `#2c68bc` | Botões, headers, destaques |
| Azul Escuro | `#1e4a82` | Hover, gradientes |
| Verde | `#10b981` | Sucesso, confirmações |
| Cinza Claro | `#f8f9fa` | Backgrounds |
| Cinza Texto | `#6c757d` | Textos secundários |
| Preto | `#2c3e50` | Títulos |

---

## 🔧 Funções Disponíveis

```javascript
// Expansão
expandirCardInstituidor(cardId)

// Toggles
toggleCadastroInstituidor()
toggleTemposServico()
toggleReservaRemunerada()
toggleReforma()
toggleRBGHI()

// Filtros
filtrarPorTipoInstituidor(tipo)

// Validação
validarCadastroInstituidor()

// Dados
salvarDadosInstituidor()
carregarDadosInstituidor()
```

---

## ⚠️ Notas Importantes

1. ✅ **Não alterar** os IDs dos elementos
2. ✅ **Manter** os atributos `data-*`
3. ✅ **Usar** campos flutuantes (CSS existente)
4. ✅ **Testar** em diferentes resoluções
5. ✅ **Validar** formulários antes de salvar

---

## 🐛 Troubleshooting

### **Card não expande?**
- Verifique se o ID está correto
- Confira se o CSS foi carregado
- Teste `expandirCardInstituidor('cardInstituidor1')` no console

### **Toggle não funciona?**
- Verifique se os IDs dos formulários estão corretos
- Confira se o JavaScript foi carregado
- Veja erros no console (F12)

### **Filtros não funcionam?**
- Confira se os `data-filter` estão corretos
- Verifique se os `data-tipo` dos cards coincidem

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique o console do navegador (F12)
2. Confira se todos os arquivos foram carregados
3. Teste as funções individualmente no console

---

## ✨ Versão
**v1.0.0** - Novembro 2025

---

**Desenvolvido para o SIGPeM-EB** 🇧🇷