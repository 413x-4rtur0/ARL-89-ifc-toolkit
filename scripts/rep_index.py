#!/usr/bin/env python3
"""Build a machine-readable REP-2021 clause index from the OCR markdown.

Parses reference/normativa_REP/REP-2021_GacetaOficial_29594-A/pages/page-*/markdown.md
(clauses are markdown headings like "# 7.3.7 Title") into config/rep-clauses.json.
Reproducible: same OCR -> same index. Reference/education aid, not certified compliance.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OCR = ROOT / "reference" / "normativa_REP" / "REP-2021_GacetaOficial_29594-A" / "pages"
OUT = ROOT / "config" / "rep-clauses.json"

HEADING = re.compile(r"^(#{1,6})\s+(.*)$")
CLAUSE = re.compile(r"^(C?\d+(?:\.\d+)*\.?|CAPÍTULO\s+\d+)\s*[-–:]?\s*(.*)$")
IMG = re.compile(r"!\[[^\]]*\]\([^)]*\)")


def page_num(p: Path) -> int:
    m = re.search(r"page-(\d+)", p.name)
    return int(m.group(1)) if m else 0


def gaceta_page(p: Path):
    meta = p / "page-metadata.json"
    if not meta.exists():
        return None
    try:
        blocks = json.loads(meta.read_text(encoding="utf-8")).get("blocks", [])
    except Exception:
        return None
    for b in blocks:
        if b.get("type") == "header":
            c = (b.get("content") or "").strip()
            if re.fullmatch(r"\d{1,3}", c):
                return int(c)
    return None


def clean(text: str) -> str:
    text = IMG.sub("", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def main() -> int:
    if not OCR.exists():
        print(f"OCR not found: {OCR}", file=sys.stderr)
        return 1
    pages = sorted([p for p in OCR.iterdir() if p.is_dir()], key=page_num)
    clauses = []
    chapter = ""
    for p in pages:
        md = p / "markdown.md"
        if not md.exists():
            continue
        gp = gaceta_page(p)
        lines = md.read_text(encoding="utf-8").splitlines()
        # split into (heading, body) sections
        sections = []
        cur = None
        for ln in lines:
            h = HEADING.match(ln)
            if h:
                if cur:
                    sections.append(cur)
                cur = {"level": len(h.group(1)), "title": h.group(2).strip(), "body": []}
            elif cur is not None:
                cur["body"].append(ln)
        if cur:
            sections.append(cur)
        for s in sections:
            m = CLAUSE.match(s["title"])
            if not m:
                continue
            number = m.group(1).strip().rstrip(".")
            title = m.group(2).strip()
            if number.upper().startswith("CAPÍTULO"):
                chapter = f"{number} - {title}".strip(" -")
                kind = "chapter"
            else:
                kind = "commentary" if number.startswith("C") else "clause"
            body = clean("\n".join(s["body"]))
            clauses.append({
                "number": number,
                "title": title,
                "kind": kind,
                "level": s["level"],
                "chapter": chapter,
                "page": page_num(p),
                "gacetaPage": gp,
                "text": body,
                "source": f"reference/normativa_REP/REP-2021_GacetaOficial_29594-A/pages/{p.name}/markdown.md",
            })
    doc = {
        "schema": "rep-clause-index/1",
        "code": "REP-2021",
        "title": "Reglamento para el Diseño Estructural de la República de Panamá",
        "publication": "Gaceta Oficial 29594-A (Resolución JTIA 020-2022)",
        "source": "OCR markdown (derivative reference; authoritative source is Gaceta Oficial)",
        "generatedBy": "scripts/rep_index.py",
        "count": len(clauses),
        "clauses": clauses,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Wrote {OUT} — {len(clauses)} clauses/chapters from {len(pages)} pages")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
