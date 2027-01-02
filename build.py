"""Build the offline dashboard. Run from any directory with Python 3.10+."""

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def build():
    with (ROOT / "checkout.csv").open(newline="", encoding="utf-8") as source:
        cases = list(csv.DictReader(source))
    data = json.dumps(cases, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    html = (
        read("template.html")
        .replace("/*STYLE*/", read("style.css"))
        .replace("/*RULES*/", read("checkout.js"))
        .replace("/*APP*/", read("app.js"))
        .replace("/*CASES*/[]", data)
    )
    (ROOT / "index.html").write_text(html, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build()
