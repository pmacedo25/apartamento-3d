# -*- coding: utf-8 -*-
import fitz

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]

SCALE = 37.795275590551185
X_ORIG = 50.0
Y_ORIG = 135.0

def to_m(x, y):
    return ((x - X_ORIG) / SCALE, (y - Y_ORIG) / SCALE)

drawings = p0.get_drawings()

# Let's collect all lines and rects in X: [10.0, 13.5], Z: [2.8, 9.6]
lines = []
for d in drawings:
    col = d.get('color')
    fill = d.get('fill')
    for item in d['items']:
        if item[0] == 'l':
            p1 = item[1]
            p2 = item[2]
            xm1, zm1 = to_m(p1.x, p1.y)
            xm2, zm2 = to_m(p2.x, p2.y)
            if (10.0 <= xm1 <= 13.5 or 10.0 <= xm2 <= 13.5) and (2.8 <= zm1 <= 9.6 or 2.8 <= zm2 <= 9.6):
                lines.append((xm1, zm1, xm2, zm2, col, fill))

print(f"Total lines in target area: {len(lines)}")

# Let's find door arcs / curves in this area
curves = []
for d in drawings:
    for item in d['items']:
        if item[0] == 'c':
            pts = [to_m(p.x, p.y) for p in item[1:]]
            xs = [p[0] for p in pts]
            zs = [p[1] for p in pts]
            if min(xs) >= 10.0 and max(xs) <= 13.5 and min(zs) >= 2.8 and max(zs) <= 9.6:
                curves.append(pts)

print(f"Total curves in target area: {len(curves)}")
for c in curves:
    print("Curve:", c[0], "to", c[-1], "bbox:", (min(p[0] for p in c), min(p[1] for p in c), max(p[0] for p in c), max(p[1] for p in c)))
