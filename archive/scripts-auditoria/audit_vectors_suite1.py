# -*- coding: utf-8 -*-
import fitz

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]
drawings = p0.get_drawings()

print(f"Total drawings on page 0: {len(drawings)}")

# Find all drawings in the region x: [420, 550], y: [220, 500]
target_drawings = []
for d in drawings:
    r = d['rect']
    if r.x0 >= 410 and r.x1 <= 550 and r.y0 >= 220 and r.y1 <= 510:
        target_drawings.append(d)

print(f"Drawings in target region: {len(target_drawings)}")

# Let's inspect colors, lines, rects
by_color = {}
for d in target_drawings:
    col = d.get('color')
    fill = d.get('fill')
    key = (col, fill)
    by_color.setdefault(key, []).append(d)

for k, v in by_color.items():
    print(f"Color: {k[0]}, Fill: {k[1]} -> Count: {len(v)}")
    # Sample first 2
    for item in v[:2]:
        print(f"   rect={item['rect']}, items={item['items']}")
