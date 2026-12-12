# -*- coding: utf-8 -*-
import re, subprocess, pathlib
html = pathlib.Path("apartamento-3d-compartilhavel.html").read_text(encoding="utf-8")
scripts = re.findall(r"<script(?![^>]*src)[^>]*>(.*?)</script>", html, re.S)
for i, s in enumerate(scripts):
    p = pathlib.Path(f"_inline_{i}.js"); p.write_text(s, encoding="utf-8")
    r = subprocess.run(["node", "-c", str(p)], capture_output=True, text=True)
    print(i, len(s), "OK" if r.returncode == 0 else r.stderr[:600])
    if r.returncode == 0: p.unlink()
