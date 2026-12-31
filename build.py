"""Regenerate the offline dashboard from the project files."""

import json
from pathlib import Path


def read(name):
    return Path(name).read_text(encoding="utf8")


def encode(obj):
    return json.dumps(obj).replace("<", r"\u003c")


html = read("template.html")
import csv

with open("checkout.csv", newline="", encoding="utf8") as f:
    cases = list(csv.DictReader(f))
html = html.replace("/*RULES*/", read("checkout.js")).replace(
    "/*CASES*/[]", encode(cases)
)
Path("index.html").write_text(html, encoding="utf8")
