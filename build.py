# Joins src/*.js into one file, squeezes it together with three.js, and writes public/.
# python3 build.py [out folder] [--dev]     --dev keeps the code readable, for testing
import hashlib, re, subprocess, sys
from pathlib import Path
root = Path(__file__).resolve().parent
src, args = root / "src", [a for a in sys.argv[1:] if a != "--dev"]
out = Path(args[0]).resolve() if args else root / "public"
dev = "--dev" in sys.argv
js = "import * as THREE from 'three';\n" + "\n".join(p.read_text(encoding="utf-8") for p in sorted(src.glob("*.js")))
g = out / "g"; g.mkdir(parents=True, exist_ok=True)
cmd = ["node_modules/.bin/esbuild", "--bundle", "--format=esm", "--target=es2022", "--loader=js", "--legal-comments=eof", "--log-level=error", "--charset=utf8"] + ([] if dev else ["--minify"])
code = subprocess.run(cmd, input=js.encode(), cwd=root, stdout=subprocess.PIPE, check=True).stdout
name = f"game.{hashlib.sha256(code).hexdigest()[:10]}.js"
for old in g.glob("game.*.js"):
    if old.name != name: old.unlink()
(g / name).write_bytes(code)
for f in (root / "fonts").glob("*"): (g / f.name).write_bytes(f.read_bytes())
boot = (src / "boot.html").read_text(encoding="utf-8").replace("GAME_FILE", "g/" + name).replace("GAME_SIZE", str(len(code)))
html = (src / "template.html").read_text(encoding="utf-8").replace("<!--BOOT-->", boot)
(out / "index.html").write_text(html, encoding="utf-8")
print(name, len(code), len(html))
