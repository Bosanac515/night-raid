from pathlib import Path
root = Path(__file__).resolve().parent
src = root / "src"
js = "\n".join(p.read_text(encoding="utf-8") for p in sorted(src.glob("*.js")))
assert "</script" not in js
(root / "public" / "index.html").write_text((src / "template.html").read_text(encoding="utf-8").replace("/*GAME*/", js), encoding="utf-8")
print(len(js))
