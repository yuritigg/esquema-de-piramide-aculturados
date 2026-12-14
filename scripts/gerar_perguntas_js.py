"""Converte perguntas/perguntas.csv em js/perguntas.js, o arquivo que o site lê.

Rode sempre que editar o CSV:
    python3 scripts/gerar_perguntas_js.py
"""

import csv
import hashlib
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CSV = RAIZ / "perguntas" / "perguntas.csv"
SAIDA = RAIZ / "js" / "perguntas.js"


def main() -> None:
    perguntas = []
    with CSV.open(encoding="utf-8-sig", newline="") as f:
        for linha in csv.DictReader(f):
            texto = linha["pergunta"].strip()
            alternativas = [linha[x].strip() for x in "abcd"]
            correta = "ABCD".index(linha["correta"].strip().upper())
            # id estável: muda só se o texto da pergunta mudar
            pid = hashlib.sha1(texto.lower().encode("utf-8")).hexdigest()[:10]
            perguntas.append({
                "id": pid,
                "nivel": int(linha["nivel"]),
                "categoria": linha["categoria"].strip(),
                "pergunta": texto,
                "alternativas": alternativas,
                "correta": correta,
            })
    js = (
        "// Arquivo gerado por scripts/gerar_perguntas_js.py a partir de perguntas/perguntas.csv.\n"
        "// Não edite à mão: edite o CSV e rode o script de novo.\n"
        "window.PERGUNTAS = "
        + json.dumps(perguntas, ensure_ascii=False, indent=0)
        + ";\n"
    )
    SAIDA.write_text(js, encoding="utf-8")
    print(f"{len(perguntas)} perguntas gravadas em {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
