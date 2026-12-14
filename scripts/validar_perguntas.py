"""Confere o banco de perguntas (perguntas/perguntas.csv).

Uso:
    python3 scripts/validar_perguntas.py

Mostra os erros encontrados e quantas perguntas existem em cada nível.
"""

import csv
import sys
from collections import Counter
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent.parent / "perguntas" / "perguntas.csv"
COLUNAS = ["nivel", "categoria", "pergunta", "a", "b", "c", "d", "correta"]
CATEGORIAS = {
    "Geografia",
    "História",
    "Ciência",
    "Esportes",
    "Entretenimento",
    "Língua portuguesa",
    "Matemática e lógica",
    "Tecnologia",
    "Culinária",
    "Cultura geral",
}
META_POR_NIVEL = 45


def main() -> int:
    erros = []
    por_nivel = Counter()
    vistas = {}

    with ARQUIVO.open(encoding="utf-8-sig", newline="") as f:
        leitor = csv.DictReader(f)
        if leitor.fieldnames != COLUNAS:
            print(f"Cabeçalho errado. Esperado: {','.join(COLUNAS)}")
            return 1

        for linha_num, linha in enumerate(leitor, start=2):
            def erro(msg):
                erros.append(f"Linha {linha_num}: {msg}")

            if None in linha or any(v is None for v in linha.values()):
                erro("número de colunas errado (confira as aspas em textos com vírgula)")
                continue

            valores = {k: v.strip() for k, v in linha.items()}

            try:
                nivel = int(valores["nivel"])
                if not 1 <= nivel <= 15:
                    raise ValueError
            except ValueError:
                erro(f"nível inválido '{valores['nivel']}' (deve ser de 1 a 15)")
                nivel = None

            if valores["categoria"] not in CATEGORIAS:
                erro(f"categoria desconhecida '{valores['categoria']}'")

            for campo in COLUNAS[2:7]:
                if not valores[campo]:
                    erro(f"campo '{campo}' vazio")

            alternativas = [valores[x].lower() for x in "abcd"]
            if len(set(alternativas)) < 4:
                erro("há alternativas repetidas")

            if valores["correta"].upper() not in {"A", "B", "C", "D"}:
                erro(f"resposta correta inválida '{valores['correta']}' (use A, B, C ou D)")

            chave = valores["pergunta"].lower()
            if chave in vistas:
                erro(f"pergunta repetida (igual à da linha {vistas[chave]})")
            else:
                vistas[chave] = linha_num

            if nivel is not None:
                por_nivel[nivel] += 1

    print("Perguntas por nível:")
    for nivel in range(1, 16):
        qtd = por_nivel[nivel]
        aviso = "" if qtd >= META_POR_NIVEL else f"  (faltam {META_POR_NIVEL - qtd})"
        print(f"  Nível {nivel:2d}: {qtd:3d}{aviso}")
    print(f"  Total: {sum(por_nivel.values())}")

    if erros:
        print(f"\n{len(erros)} erro(s):")
        for e in erros:
            print(f"  - {e}")
        return 1

    print("\nNenhum erro encontrado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
