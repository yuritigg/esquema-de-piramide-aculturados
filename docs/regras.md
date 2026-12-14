# Esquema de Pirâmide: regras do jogo

## 1. O que é o jogo

Esquema de Pirâmide é um jogo de perguntas e respostas para **2 a 6 jogadores**. Todos começam na base de uma pirâmide de **15 níveis**. A cada pergunta respondida, o jogador sobe ou desce na pirâmide. **Vence quem chegar ao topo primeiro**, ou seja, quem acertar a pergunta do nível 15.

As perguntas ficam mais difíceis à medida que o jogador sobe. Quem está na frente enfrenta perguntas cada vez mais complicadas, enquanto quem está atrás recebe perguntas mais fáceis. Por isso a disputa costuma ficar equilibrada, e as posições mudam bastante ao longo da partida.

---

## 2. Componentes

- **Pirâmide:** 15 níveis, numerados de 1 (base) a 15 (topo). Os níveis **6, 9 e 12** são **checkpoints**.
- **Marcador de cada jogador:** mostra em que nível o jogador está.
- **Banco de perguntas:** perguntas de múltipla escolha separadas por nível de dificuldade, de 1 a 15.
- **Ajudas:** cada jogador tem três: **Universitários**, **50/50** e **Pulo**.
- **Apresentador:** lê as perguntas, recebe as respostas e mostra o resultado. Na versão digital, esse papel é do próprio sistema.

---

## 2.1 Formato da versão digital

- O jogo é **local**: todos jogam juntos, na frente de **um único computador**.
- Antes da partida, os jogadores são cadastrados um a um. Cada jogador informa um **nome** e escolhe um **ícone**, que o representa na pirâmide.
- Dois jogadores não podem escolher o mesmo ícone.
- A partida tem **no mínimo 2 e no máximo 6 jogadores**.

---

## 3. As perguntas

- Cada pergunta tem **4 alternativas (A, B, C e D)** e apenas **uma correta**.
- Cada pergunta pertence a um **nível**, de 1 a 15:
  - níveis 1 a 5: perguntas fáceis, de conhecimento geral;
  - níveis 6 a 9: perguntas médias;
  - níveis 10 a 12: perguntas difíceis;
  - níveis 13 a 15: perguntas muito difíceis.
- Os temas são variados: geografia, história, ciência, esportes, cultura pop, música, cinema, língua portuguesa, matemática, culinária etc.
- O jogador sempre recebe uma pergunta **do nível em que está**.
- As alternativas aparecem **em ordem embaralhada**.
- Uma pergunta **nunca se repete** na mesma partida. Entre partidas, o jogo dá preferência às perguntas que ainda não saíram.
- Detalhes do banco de perguntas e de como escrevê-las: ver `docs/banco-de-perguntas.md`.
- As perguntas são **sorteadas**. Ninguém escolhe perguntas para favorecer ou prejudicar um jogador.
- Opcionalmente, todos os jogadores de uma rodada podem receber perguntas da mesma categoria, para equilibrar a partida.

---

## 4. Subindo e descendo na pirâmide

- Todos começam no **nível 1**.
- **Acertou:** sobe **1 nível**.
- **Errou:** desce **1 nível**.
- No nível 1, quem erra continua no nível 1.

### Checkpoints

Os níveis **6, 9 e 12** são checkpoints. Depois de chegar a um checkpoint, o jogador **nunca mais desce abaixo dele**.

- Quem está exatamente no checkpoint e erra **continua no mesmo nível**.
- Quem está acima do checkpoint e erra desce 1 nível normalmente, mas a descida para no checkpoint.

**Exemplos:**
- Um jogador no nível 5 erra e desce para o 4, porque ainda não chegou a nenhum checkpoint.
- Um jogador no nível 5 acerta, sobe para o 6 e garante o checkpoint.
- Um jogador no nível 6 erra e continua no 6.
- Um jogador no nível 8 erra, desce para o 7 e, se errar de novo, vai para o 6. Daí ele não desce mais.
- Um jogador no nível 15 erra e desce para o 14. Se continuar errando, vai até o 12, que é o último checkpoint.

---

## 5. Rodadas e ordem de jogada

A partida é dividida em **rodadas**. Em cada rodada, **todos os jogadores respondem uma pergunta**.

### Quem joga primeiro

- **Quem está no nível mais baixo responde primeiro.** Depois vem o próximo nível, e assim por diante, até o mais alto.
- Com isso, o líder responde sempre **por último**.
- A ordem é definida **no começo da rodada**, com base nos níveis daquele momento, e não muda durante a rodada.
- Depois de responder, o jogador espera os outros terminarem. Ninguém responde duas vezes na mesma rodada.

### Jogadores no mesmo nível

- Jogadores que começam a rodada **no mesmo nível respondem a mesma pergunta, ao mesmo tempo**.
- As respostas são **secretas**: cada um escolhe a sua sem ver a dos outros.
- Quando todos confirmam, as respostas são **reveladas juntas**.
- Cada jogador sobe ou desce de acordo com **a própria resposta**: um pode acertar enquanto o outro erra.

**Como isso funciona no computador:**
1. A pergunta do grupo aparece na tela, e todos do grupo podem lê-la.
2. A tela chama um jogador do grupo por vez ("Vez da Ana. Os outros, não olhem!").
3. Esse jogador usa ajudas, se quiser, e escolhe a resposta. As ajudas e a escolha dele só aparecem enquanto for a vez dele.
4. Ao confirmar, a escolha é escondida e a tela chama o próximo jogador do grupo.
5. Quando todos do grupo tiverem respondido, as respostas são reveladas juntas.

Numa pergunta respondida em grupo, a ajuda **Universitários não pode ser usada**, porque a opinião dada em voz alta seria ouvida pelos outros jogadores do grupo.

---

## 6. Como funciona a vez de um jogador

1. O jogo anuncia de quem é a vez e em que nível ele está.
2. A pergunta aparece na tela, com as quatro alternativas.
3. O jogador pensa e, se quiser, **usa ajudas**.
4. O jogador escolhe uma alternativa e confirma a **resposta final**. Depois da confirmação, não dá para mudar.
5. A resposta certa é revelada.
6. O jogador sobe (se acertou) ou desce (se errou), respeitando os checkpoints.
7. A vez passa para o próximo jogador ou grupo da rodada.
8. Quando todos tiverem respondido, a rodada termina e começa a seguinte.

As alternativas só podem ser escolhidas depois que todas aparecerem na tela.

Opcionalmente, o grupo pode configurar um **tempo limite** para cada resposta (por exemplo, 60 segundos). Se o tempo acabar sem resposta, conta como erro.

---

## 7. Ajudas

Cada jogador tem **três ajudas**, e cada uma pode ser usada **uma única vez na partida inteira**.

- As ajudas **não voltam** quando o jogador desce de nível.
- São usadas **depois de ver a pergunta** e **antes de confirmar a resposta final**.
- É permitido usar **mais de uma ajuda na mesma pergunta**.
- As ajudas valem só para quem as usou. Numa pergunta respondida em grupo, o efeito de uma ajuda aparece apenas para quem a pediu.
- Como as perguntas difíceis estão no alto da pirâmide, costuma valer a pena guardar as ajudas para os níveis altos.

### 7.1 Universitários

O jogador consulta **os outros jogadores da partida**, e cada um diz qual alternativa acha certa.

- Os outros jogadores são **adversários**. Eles podem ajudar de verdade ou **tentar enganar**, e isso faz parte do jogo.
- Ninguém é obrigado a responder.
- A decisão final é sempre de quem pediu a ajuda.

*Na versão digital:* como todos estão no mesmo lugar, os outros jogadores dizem a opinião em voz alta. A tela só mostra que a ajuda foi usada e dá um tempo para a conversa (sugestão: 30 segundos).

### 7.2 50/50

Elimina **duas alternativas erradas**. Sobram a correta e uma errada.

### 7.3 Pulo

O jogador **descarta a pergunta atual** e recebe **outra pergunta do mesmo nível**.

- Pular não faz o jogador subir nem descer.
- A pergunta nova é respondida **na mesma vez**, sem esperar a próxima rodada.
- Depois de pular, o jogador pode usar as ajudas que ainda tiver na pergunta nova.
- A resposta da pergunta descartada é mostrada.
- Numa pergunta respondida em grupo, quem pula sai do grupo e responde sozinho a pergunta nova.

---

## 8. Como vencer

- O primeiro jogador a **acertar a pergunta do nível 15** vence, e a partida **termina na hora**.
- **Empate:** se dois ou mais jogadores acertarem juntos a mesma pergunta do nível 15, eles fazem um **desempate**. Todos eles recebem novas perguntas do nível 15, juntos, até que apenas um acerte. Se todos errarem uma pergunta de desempate, vem outra.
- **Limite de rodadas (opcional):** o grupo pode combinar um número máximo de rodadas. Quando o limite é atingido, vence quem estiver no nível mais alto. Se houver empate no nível, vence quem usou menos ajudas. Se o empate continuar, vale o desempate acima.

---

## 9. Conduta

- Quem não está respondendo pode comentar e brincar, mas **não pode dar a resposta**. A única forma de os adversários opinarem é a ajuda Universitários.
- Numa pergunta respondida em grupo, ninguém pode ver ou revelar a própria resposta antes da revelação.


---

## 10. Exemplo de partida (3 jogadores)

Ana, Bruno e Carla começam no nível 1.

- **Rodada 1:** os três estão no nível 1 e respondem juntos a mesma pergunta. Ana e Carla acertam e vão para o nível 2. Bruno erra e fica no 1.
- **Rodada 2:** Bruno está no nível mais baixo e responde primeiro. Ele acerta e vai para o 2. Depois, Ana e Carla respondem juntas uma pergunta do nível 2: Ana acerta e vai para o 3, Carla erra e volta para o 1.
- **Rodada 3:** a ordem é Carla (1), Bruno (2) e Ana (3), cada um com uma pergunta do seu nível.
- … e assim por diante.

Mais adiante na mesma partida:
- Ana está no nível 6, que é checkpoint, e erra. Ela continua no 6.
- Bruno está no nível 11 e usa o **Pulo**. Ele recebe outra pergunta do nível 11, acerta e chega ao 12, outro checkpoint.
- Carla está no nível 15, usa o **50/50**, fica entre duas alternativas, acerta e **vence a partida**.

---

## 11. Resumo para implementação

```
Estado da partida
  jogadores[]: { id, nome, nivel (1..15), checkpoint (0 | 6 | 9 | 12),
                 ajudas: { universitarios, cinquenta, pulo } (true = disponível) }
  rodada: número
  perguntasUsadas: conjunto de ids
  vencedor: id ou null

INÍCIO
  para cada jogador: nivel = 1, checkpoint = 0, todas as ajudas disponíveis
  rodada = 1

RODADA
  grupos = jogadores agrupados por nivel, em ordem crescente de nivel
  para cada grupo:
      pergunta = sortear do banco[nivel do grupo], sem repetir perguntasUsadas
      VEZ(grupo, pergunta)
      se houver vencedor: FIM
  rodada = rodada + 1 e repetir

VEZ(grupo, pergunta)
  mostrar a pergunta e as alternativas
  cada jogador do grupo, em segredo:
      pode usar ajudas disponíveis (cada uma fica indisponível depois de usada)
        - Pulo: o jogador sai do grupo e recebe outra pergunta do mesmo nível
      confirma a resposta final
  revelar todas as respostas ao mesmo tempo
  para cada jogador:
      se acertou:
          se nivel == 15: vencedor (com 2 ou mais, desempate)
          senão: nivel = nivel + 1
                 se nivel for 6, 9 ou 12: checkpoint = nivel
      se errou:
          nivel = maior valor entre (nivel - 1), checkpoint e 1
```

---

## 12. Exemplos de perguntas por nível

| Nível | Pergunta | Resposta |
|---|---|---|
| 1 | Quem pega praia no Brasil mergulha em qual oceano? | Atlântico |
| 1 | Quantos dias tem um ano bissexto? | 366 |
| 2 | Ao nível do mar, a água ferve a quantos °C? | 100 |
| 2 | Quantos dígitos tem o CPF? | 11 |
| 3 | Bodas de ouro: quantos anos de casamento? | 50 |
| 3 | Quem assinou a Lei Áurea? | Princesa Isabel |
| 4 | Qual era a capital do Brasil antes de Brasília? | Rio de Janeiro |
| 4 | Qual é o coletivo de lobos? | Alcateia |
| 5 | O arquipélago de Fernando de Noronha pertence a qual estado? | Pernambuco |
| 5 | No tênis, depois de 15 e 30, vem qual contagem? | 40 |
| 6 | Quanto vale a letra D em algarismos romanos? | 500 |
| 6 | Até 2017, qual era o limite de caracteres de um tweet? | 140 |
| 7 | Qual órgão produz a insulina? | Pâncreas |
| 7 | Qual é a capital do Canadá? | Ottawa |
| 8 | Qual gás ocupa a maior parte do ar? | Nitrogênio |
| 8 | Qual queijo vai no tiramisù tradicional? | Mascarpone |
| 9 | Quantas peças tem um dominó tradicional (de 0 a 6)? | 28 |
| 9 | Em que ano foi a primeira edição do Rock in Rio? | 1985 |
| 10 | Quem foi o primeiro imperador de Roma? | Augusto |
| 10 | Quem é o autor do Plano Piloto de Brasília? | Lúcio Costa |
| 11 | Qual estado brasileiro faz divisa com mais estados? | Bahia |
| 12 | O Cristo Redentor é revestido por um mosaico de qual pedra? | Pedra-sabão |
| 13 | Einstein ganhou o Nobel por qual descoberta? | Efeito fotoelétrico |
| 14 | Nos anéis olímpicos, qual é a cor do anel do meio da fileira de cima? | Preto |
| 15 | Quem aparece na moeda de 50 centavos do Real (1998)? | Barão do Rio Branco |
