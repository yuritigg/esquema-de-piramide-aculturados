# ESQUEMA DE PIRÂMIDE · ACULTURADOS

Jogo de perguntas e respostas criado pelo canal **Aculturados**, em versão digital para jogar em grupo num único computador.

## Como jogar

- **Direto no computador:** baixe o repositório (botão **Code → Download ZIP**), descompacte e abra o arquivo `index.html` no navegador. Funciona sem internet.
- **Por um link (GitHub Pages):** no GitHub, vá em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve. Em alguns minutos o jogo fica disponível em `https://yuritigg.github.io/esquema-de-piramide-aculturados/`.

Dica: use o botão **MENU → TELA CHEIA** durante a partida, ou ligue o computador numa TV.

## Estrutura

| Pasta / arquivo | O que tem |
|---|---|
| `index.html` | Página do jogo |
| `css/` | Visual, animações e fontes |
| `js/logica.js` | Regras do jogo (subir, descer, checkpoints, sorteio) |
| `js/app.js` | Telas e fluxo da partida |
| `js/perguntas.js` | Perguntas no formato do site (gerado a partir do CSV) |
| `perguntas/perguntas.csv` | Banco de perguntas (é aqui que se edita) |
| `assets/` | Logo, avatares, adesivos e fundo |
| `docs/` | Regras, banco de perguntas, identidade visual e escopo |
| `scripts/` | Conferência e conversão das perguntas |
| `testes/` | Testes das regras |

## Editando as perguntas

1. Edite `perguntas/perguntas.csv` (veja o guia em `docs/banco-de-perguntas.md`).
2. Confira o arquivo:
   ```bash
   python3 scripts/validar_perguntas.py
   ```
3. Atualize o arquivo que o site lê:
   ```bash
   python3 scripts/gerar_perguntas_js.py
   ```

## Testes das regras

```bash
node --test testes/*.test.js
```
