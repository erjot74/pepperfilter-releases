"""Refresh the current Beta 1 downloads from package.json, leaving history alone."""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
VERSION = r"[0-9]+\.[0-9]+\.[0-9]+"


def update(text, version, expected):
    current, marker, history = text.partition("<!-- end downloads -->")
    lines = current.splitlines(keepends=True)
    changes = 0
    for i, line in enumerate(lines):
        if ("/releases/download/" in line or "img.shields.io/badge/wersja-" in line
                or line.startswith('zip="$HOME/Downloads/pepperfilter-safari-')):
            lines[i] = re.sub(VERSION, version, line)
            changes += 1
    if not marker or changes != expected:
        raise ValueError("Zmienił się układ README. Sprawdź linki do pobrania.")
    return "".join(lines) + marker + history


if __name__ == "__main__":
    version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    if not re.fullmatch(VERSION, version):
        raise SystemExit("Sprawdź wersję w package.json")
    files = {ROOT / "README.md": 5, ROOT / "safari/README.md": 2}
    outputs = {path: update(path.read_text(encoding="utf-8"), version, count)
               for path, count in files.items()}
    for path, text in outputs.items():
        path.write_text(text, encoding="utf-8")
        print(f"{path.relative_to(ROOT)} → {version} Beta 1")
