# Escopo do site: ESQUEMA DE PIRÂMIDE · ACULTURADOS

## O que é

- Um site que roda no navegador de **um único computador** e funciona sem internet.
- Pode ficar publicado de graça no GitHub Pages, com um link para abrir em qualquer computador.
- Também pode ser aberto direto pelo arquivo `index.html`.
- É feito em HTML, CSS e JavaScript puros, sem servidor, sem login e sem banco de dados.
- As perguntas vêm do `perguntas/perguntas.csv`. Um script converte o CSV para o formato que o site lê.
- A partida é **salva automaticamente** no navegador. Se a página fechar sem querer, dá para continuar de onde parou.
- O navegador lembra quais perguntas já saíram em partidas anteriores.

## Fluxo das telas

```
Tela inicial ──> Como jogar
     │
     v
Cadastro de jogadores
     │
     v
Pirâmide (início da rodada) <────────────────────────────┐
     │                                                     │
     v                                                     │
Chamada da vez (jogador sozinho ou grupo)                  │
     │                                                     │
     ├─ sozinho ──> Pergunta ──> Resposta final            │
     │                                                     │
     └─ grupo ──> Leitura em grupo ──> para cada jogador:  │
                  Passa a vez ──> Pergunta ──> Resposta    │
                  guardada                                 │
     │                                                     │
     v                                                     │
Revelação ──> Pirâmide atualizada ── próxima vez/rodada ───┘
     │
     └─ alguém acertou o nível 15 ──> (Desempate) ──> Vitória ──> Classificação final
```

## As telas, na ordem da jogatina

### 1. Tela inicial
- **Fundo:** armários azuis.
- **Centro:** o nome **ESQUEMA DE PIRÂMIDE** em letras recortadas, com a **logo Aculturados logo abaixo**.
- **Decoração:** adesivos nas bordas (C gótico, mão de rock, aviãozinho, estrelas).
- **Botões:**
  - **JOGAR**;
  - **COMO JOGAR**;
  - **CONTINUAR PARTIDA**, que só aparece se houver uma partida salva.

### 2. Como jogar
- Explica as regras em poucas folhas de caderno, avançando com setas:
  - objetivo;
  - subir e descer;
  - checkpoints;
  - ordem da rodada;
  - pergunta em grupo;
  - ajudas.
- Botão para voltar.

### 3. Cadastro de jogadores
- Título **QUEM VAI JOGAR?**
- **Grade de avatares:** os 9 avatares em cartões. Ao clicar num avatar, aparece o campo para digitar o nome do jogador.
- **Avatares já escolhidos:** ficam acinzentados e riscados.
- **Jogadores cadastrados:** aparecem embaixo, cada um com o botão de remover.
- **Limites:**
  - mínimo de 2 e máximo de 6 jogadores;
  - nomes de até 12 caracteres;
  - não pode haver dois jogadores com o mesmo nome.
- **COMEÇAR** só é liberado com 2 ou mais jogadores.

### 4. Pirâmide (início de cada rodada)
- Folha **PONTUAÇÃO** com a linha "RODADA 1 · ESQUEMA DE PIRÂMIDE".
- **A pirâmide:**
  - 15 faixas coloridas;
  - checkpoints com borda tracejada e bandeirinha;
  - os avatares dos jogadores encaixados no nível de cada um. Na primeira rodada, todos estão no 1.
- **Lateral:** cartão de cada jogador com o nível atual.
- **ORDEM DA RODADA:** do nível mais baixo para o mais alto. Jogadores no mesmo nível aparecem juntos, como grupo.
- Botão **COMEÇAR RODADA**.

### 5. Chamada da vez
- **Jogador sozinho no nível:** avatar grande, "VEZ DA ANA" e "NÍVEL 4".
- **Grupo** (dois ou mais no mesmo nível): os avatares lado a lado, "PERGUNTA EM GRUPO" e "NÍVEL 4".
- Botão **MOSTRAR PERGUNTA**.

### 6A. Pergunta: jogador sozinho
- Folha **PERGUNTA** com a linha "RODADA 3 · ANA" e o selo do nível.
- A pergunta aparece em letra grande, com as 4 alternativas embaralhadas.
- **Ajudas:**
  - ficam embaixo, como 3 ícones de adesivo, cada um com um "i" pequeno;
  - o "i" abre um balão que explica a ajuda sem gastá-la;
  - uma ajuda já usada aparece cinza e riscada.
- **Responder:** o jogador clica numa alternativa, que fica marcada, e aparece o botão **RESPOSTA FINAL?**. Dá para trocar de alternativa antes de confirmar.
- Ao confirmar, vai para a **Revelação** (tela 8).

**O que cada ajuda faz na tela:**
- **50/50:** duas alternativas erradas são riscadas com caneta e não podem mais ser clicadas.
- **Pulo:**
  1. Uma confirmação pergunta "Pular esta pergunta?".
  2. A tela mostra qual era a resposta da pergunta pulada.
  3. Aparece uma pergunta nova do mesmo nível.
- **Universitários:** abre um aviso com os avatares dos outros jogadores e a frase "PERGUNTE AOS OUTROS JOGADORES". Eles opinam em voz alta, sem tempo, e o jogador fecha o aviso quando quiser.

### 6B. Pergunta em grupo
1. **Leitura em grupo:** a pergunta e as alternativas aparecem para todos lerem juntos, mas ainda sem poder responder. Botão **COMEÇAR RESPOSTAS**.
2. **Passa a vez:** tela com o avatar e "VEZ DA ANA. OS OUTROS, NÃO OLHEM". Botão **ESTOU PRONTA**.
3. **Pergunta:** a mesma tela 6A, só para ela.
   - As ajudas funcionam normalmente, mas o efeito aparece só para quem usou.
   - **Universitários fica bloqueado**, com cadeado.
4. **Resposta guardada:** ao confirmar, aparece "RESPOSTA GUARDADA". A escolha some da tela e vem o próximo do grupo (volta ao passo 2).
5. Quando todos do grupo responderem, vai para a **Revelação**.

**Pulo dentro do grupo:** o jogador recebe outra pergunta do mesmo nível e responde na hora, sozinho. A resposta da pergunta pulada **não** é mostrada nesse momento, porque estragaria a pergunta para os outros do grupo. Ela aparece na revelação, junto com as demais.

### 7. (sem tela) Nenhum tempo limite em nenhum momento

### 8. Revelação
- Contagem **3… 2… 1…** na tela.
- **Na pergunta:** a alternativa certa ganha um círculo de caneta verde, desenhado na hora.
- **Para cada jogador que respondeu:**
  - aparecem o avatar, a alternativa que ele escolheu e CERTO ou ERRADO;
  - a resposta errada ganha um risco vermelho;
  - embaixo vem a etiqueta do resultado: **SUBIU +1**, **DESCEU -1** ou **TRAVOU NO CHECKPOINT**;
  - quem chegou a um checkpoint ganha também a etiqueta **CHECKPOINT**.
- **Se alguém do grupo usou o Pulo,** a pergunta dele também aparece com a resposta certa.
- Botão **CONTINUAR**.

### 9. Pirâmide atualizada
- A mesma tela 4, com os avatares se movendo para o novo nível e as etiquetas da última jogada nos cartões.
- Mostra quem joga a seguir, com o botão **PRÓXIMA VEZ**, que volta para a tela 5.
- **Fim da rodada:** quando todos já jogaram, aparece "FIM DA RODADA 3" e o botão **PRÓXIMA RODADA**, que volta para a tela 4 com a nova ordem.

### 10. Desempate (só se necessário)
- Usado se dois ou mais jogadores acertarem juntos a pergunta do nível 15.
- Tela "DESEMPATE!" com os empatados.
- Eles respondem juntos novas perguntas do nível 15, no esquema de grupo, até sobrar só um que acerte.

### 11. Vitória
- **Fundo:** amarelo do nível 15, com confete de papel picado e adesivos (coroa e estrelas).
- **Destaque:** o avatar do vencedor grande, com a coroa, e o título recortado **CAMPEÃO DA PIRÂMIDE**.
- Botão **VER CLASSIFICAÇÃO**.

### 12. Classificação final
- A pirâmide final, com a lista dos jogadores do nível mais alto para o mais baixo.
- **Para cada jogador:** número de rodadas jogadas e ajudas usadas.
- **Botões:**
  - **JOGAR DE NOVO**, com os mesmos jogadores, todos de volta ao nível 1;
  - **NOVOS JOGADORES**;
  - **INÍCIO**.

## Sempre disponível durante a partida

- Um botão discreto no canto abre o **menu**, com estas opções:
  - **Regras**: abre o "Como jogar";
  - **Tela cheia**;
  - **Sair da partida**: pede confirmação. A partida continua salva e pode ser retomada pela tela inicial.

## Fora do escopo (por enquanto)

- Jogo online ou em vários aparelhos.
- Tela para editar perguntas: elas são editadas pelo arquivo CSV.
- Limite de tempo.
- Contas, login e ranking entre partidas.
- Sons e música: podem entrar depois, se quiserem.
- Emojis: em nenhum momento.
