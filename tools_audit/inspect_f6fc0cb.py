# -*- coding: utf-8 -*-
import subprocess, json

output = subprocess.check_output(['git', 'show', 'f6fc0cb:apartment_geometry.js'], text=True, encoding='utf-8')
start = output.find('{')
end = output.rfind('}') + 1
data = json.loads(output[start:end])

print(f"=== ROOMS in f6fc0cb ({len(data['rooms'])}) ===")
for r in data['rooms']:
    print(f"  {r['id']:15s} | {r['name']:25s} | box={r['box']} | area={r['area']}m2")

print(f"\n=== TOTAL WALLS in f6fc0cb: {len(data['walls'])} ===")
for w in data['walls']:
    ops = [f"{op['type']}(start={op.get('start')}, w={op.get('width')})" for op in w.get('openings', [])]
    print(f"  {w['id']:30s} | ({w['x1']:5.2f}, {w['z1']:5.2f}) -> ({w['x2']:5.2f}, {w['z2']:5.2f}) | thick={w['thick']} | ops={ops}")
