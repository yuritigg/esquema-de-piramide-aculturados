# Banco de perguntas

Todas as perguntas do jogo ficam num único arquivo: **`perguntas/perguntas.csv`**. Para adicionar, corrigir ou apagar perguntas, basta editar esse arquivo. O site não tem tela de edição.

O arquivo já vem com 675 perguntas (45 por nível), que podem ser mantidas, corrigidas, trocadas ou apagadas.

## Meta

**45 perguntas por nível, 675 no total.** Os níveis baixos são os mais usados, porque quem está perdendo fica muito tempo neles. Se der para escrever mais perguntas em algum nível, comece pelos níveis 1 a 5.

## Formato do arquivo

Cada linha é uma pergunta, com 8 colunas nesta ordem:

| Coluna | O que vai nela | Exemplo |
|---|---|---|
| `nivel` | Número de 1 a 15 | `7` |
| `categoria` | Uma das categorias da lista abaixo, escrita igual | `Ciência` |
| `pergunta` | O enunciado | `Qual órgão do corpo humano produz a insulina?` |
| `a` | Alternativa A | `Baço` |
| `b` | Alternativa B | `Pâncreas` |
| `c` | Alternativa C | `Fígado` |
| `d` | Alternativa D | `Tireoide` |
| `correta` | Letra da alternativa certa: A, B, C ou D | `B` |

A primeira linha do arquivo é o cabeçalho e não pode ser alterada.

### Jeito mais fácil de editar

1. Abra o `perguntas.csv` no Google Planilhas ou no Excel. Cada coluna vira uma coluna da planilha.
2. Escreva as perguntas normalmente, uma por linha.
3. Exporte ou salve como **CSV (separado por vírgulas), em UTF-8**. No Google Planilhas: *Arquivo → Fazer download → Valores separados por vírgula (.csv)*.
4. Substitua o arquivo `perguntas/perguntas.csv` pelo novo.

Se for editar o arquivo direto num editor de texto: qualquer campo que tenha **vírgula** precisa ficar **entre aspas**, por exemplo `"Ao nível do mar, a água ferve a quantos graus?"`. A planilha faz isso sozinha.

## Categorias

Use exatamente um destes nomes:

- Geografia
- História
- Ciência
- Esportes
- Entretenimento (cinema, TV, música, famosos, internet)
- Língua portuguesa
- Matemática e lógica
- Tecnologia
- Culinária
- Cultura geral

Para criar uma categoria nova, é preciso adicioná-la também na lista do script de conferência.

## Guia de dificuldade

| Níveis | Dificuldade | Como pensar |
|---|---|---|
| 1 a 3 | Muito fácil | Quase todo mundo sabe. Coisas da escola básica e do dia a dia. |
| 4 a 5 | Fácil | A maioria sabe, mas dá para hesitar. |
| 6 a 9 | Média | Metade das pessoas sabe. Exige ter lido, visto ou estudado o assunto. |
| 10 a 12 | Difícil | Poucas pessoas sabem com certeza. As alternativas erradas são bem plausíveis. |
| 13 a 15 | Muito difícil | Quase ninguém sabe. Curiosidades específicas ou "pegadinhas" honestas. |

Dicas para calibrar:
- A mesma resposta pode virar uma pergunta mais fácil ou mais difícil dependendo das **alternativas erradas**. "Capital do Canadá" com Toronto, Vancouver e Montreal como erradas é bem mais difícil do que com Lima, Roma e Cairo.
- Teste com alguém de fora antes: se a pessoa acerta sem pensar, a pergunta provavelmente é de nível mais baixo.

## Regras para escrever uma boa pergunta

- **Uma única resposta certa**, sem margem para discussão. Confira a resposta antes de adicionar.
- **Quatro alternativas diferentes** e todas do mesmo tipo (quatro cidades, quatro anos, quatro pessoas).
- **As alternativas aparecem embaralhadas** no jogo. Por isso, não use "todas as anteriores" nem "nenhuma das anteriores", e não faça referência a letras dentro da pergunta.
- Evite fatos que mudam com o tempo ("quem é o atual presidente…", "quem é o maior artilheiro…"), ou coloque a data na pergunta ("Em 2015…").
- Enunciados curtos: a pergunta é lida na tela por todos.
- **Não repita perguntas**. O script de conferência avisa quando encontra perguntas iguais.
- Varie as categorias dentro de cada nível.

## Conferindo o arquivo

Depois de editar, rode:

```bash
python3 scripts/validar_perguntas.py
```

O script mostra quantas perguntas existem em cada nível (e quantas faltam para chegar a 45) e aponta erros como nível inválido, categoria escrita errado, campo vazio, alternativas repetidas, letra da resposta inválida e perguntas duplicadas.

## Atualizando o site

Depois de conferir, rode o script que converte o CSV para o arquivo que o site lê (`js/perguntas.js`):

```bash
python3 scripts/gerar_perguntas_js.py
```

Sem esse passo, o jogo continua usando as perguntas antigas.

## Como o jogo usa o banco

- O jogador sempre recebe uma pergunta sorteada **do nível em que está**.
- Na mesma partida, **nenhuma pergunta se repete**.
- **Entre partidas**, o navegador guarda quais perguntas já saíram e dá preferência às que ainda não apareceram. Quando todas as perguntas de um nível já tiverem saído, elas voltam a ser sorteadas.
- Se as perguntas de um nível acabarem no meio de uma partida, o jogo sorteia uma do nível mais próximo (primeiro um abaixo, depois um acima, e assim por diante).
