# Guia de Supressão Pontual — NOSONAR

> Use `NOSONAR` **na linha exata do problema**, nunca no `settings.json`.  
> Assim a regra continua protegendo o restante do projeto.

---

## Regra de ouro

```
código problemático  <!-- NOSONAR: justificativa obrigatória -->
```

Sem justificativa, o time não sabe por que a supressão existe.  
O SonarQube e o SonarLint respeitam qualquer linha que contenha `NOSONAR`
(maiúsculo), independente de linguagem.

---

## Casos do seu projeto — copie e cole

---

### S125 — Comentário de documentação/auditoria (não é código morto)

**Problema:** SonarLint reclama de blocos `<!-- ... -->` com texto explicativo.  
**Solução:** Marque o comentário de abertura com `NOSONAR`.

```html
<!-- NOSONAR S125: comentário de auditoria intencional — não é código morto -->
<!-- CORRIGIDO POR ASP ANA CRISTINA DAP:
     Elemento vazio usa hidden ao invés de style inline (SonarQube S1940).
     aria-hidden="true" mantido pois é intencionalmente oculto.
-->
```

---

### S1940 — `hidden` vs `style="display:none"`

**Problema:** Sonar prefere um ou outro dependendo do contexto.  
**Solução:** Suprima na tag que usa a forma escolhida intencionalmente.

```html
<!-- Uso de hidden intencional: semântica HTML5 + compatível com aria-hidden -->
<div id="area-usuario-futuro" hidden aria-hidden="true"></div> <!-- NOSONAR S1940 -->
```

---

### S6819 — `<div role="button">` sem evento de teclado declarado no HTML

**Problema:** Sonar exige `onkeydown`, `onkeyup` ou `onkeypress` no próprio elemento.  
**Solução:** Se o evento está no JS (addEventListener), suprima e documente.

```html
<!-- Eventos de teclado (Enter/Space) tratados via addEventListener em menu.js -->
<div class="dropdown-btn"
     data-dropdown="menuNavegacao"
     role="button"
     tabindex="0"> <!-- NOSONAR S6819: acessibilidade de teclado gerenciada em menu.js -->
```

> ⚠️ **Só use esta supressão se o JS realmente tratar Enter e Space.**  
> Se não tratar, o aviso é legítimo — corrija o JS em vez de suprimir.

---

### S5256 — `<table>` usada para layout / relatório (não dados tabulares)

**Problema:** Sonar exige `<caption>` e estrutura semântica em toda `<table>`.  
**Solução:** Suprima tabelas de layout; corrija tabelas de dados adicionando `<caption>`.

```html
<!-- Tabela usada para layout de formulário — não representa dados tabulares -->
<table> <!-- NOSONAR S5256: layout, não dados — sem necessidade de caption -->
  <tr>
    <td>Label</td>
    <td><input type="text"></td>
  </tr>
</table>
```

---

### S1541 — Função JS com complexidade ciclomática alta

**Problema:** Função com muitos caminhos de execução (ifs, loops, casos).  
**Solução:** Suprima apenas em funções legadas que não podem ser refatoradas agora.

```javascript
// Função de orquestração legada — refatoração planejada para Sprint 12
// NOSONAR S1541: complexidade justificada por múltiplos casos de negócio
function processarFormulario(dados) {
  // ...
}
```

---

## Supressão de múltiplas regras na mesma linha

```html
<div role="button" tabindex="0"> <!-- NOSONAR S6819, S1040 -->
```

---

## O que NÃO fazer

```html
<!-- ERRADO: NOSONAR sem justificativa — ninguém sabe o motivo -->
<div hidden></div> <!-- NOSONAR -->

<!-- ERRADO: desativar a regra inteira no settings.json só para
     evitar um aviso em um arquivo específico -->
```

---

## Verificar supressões ativas no projeto

No terminal, dentro da pasta do projeto:

```bash
# Lista todos os NOSONAR do projeto com arquivo e linha
grep -rn "NOSONAR" --include="*.html" --include="*.js" --include="*.css" .
```

---

## Referência rápida — regras do seu projeto

| Código | O que detecta | Suprimir quando |
|---|---|---|
| `S125` | Código/comentário morto | Comentário é documentação de auditoria intencional |
| `S1940` | `hidden` vs `style` inline | Uso de `hidden` é semântico e intencional |
| `S6819` | `<div role="button">` sem teclado no HTML | Evento tratado via `addEventListener` no JS |
| `S5256` | `<table>` sem semântica de dados | Tabela de layout / relatório sem dados tabulares |
| `S1541` | Função muito complexa | Código legado — refatoração agendada |
| `S3776` | Complexidade cognitiva alta | Nunca suprima — refatore a função |
| `S5131` | XSS por reflexão | Nunca suprima |
| `S5122` | CORS permissivo | Nunca suprima |
