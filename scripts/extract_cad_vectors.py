# -*- coding: utf-8 -*-
import fitz
import json

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]

SCALE = 37.795275590551185
X_ORIG = 50.0
Y_ORIG = 135.0

def to_m_pt(p):
    return ((p.x - X_ORIG) / SCALE, (p.y - Y_ORIG) / SCALE)

def to_m_rect(r):
    return (
        (r.x0 - X_ORIG) / SCALE,
        (r.y0 - Y_ORIG) / SCALE,
        (r.x1 - X_ORIG) / SCALE,
        (r.y1 - Y_ORIG) / SCALE
    )

drawings = p0.get_drawings()

# Let's inspect all major lines/rectangles in X: [9.5, 13.2], Z: [2.5, 9.5]
horizontal_segments = []
vertical_segments = []
rects = []
curves = []

for d in drawings:
    r = d['rect']
    x0, z0, x1, z1 = to_m_rect(r)
    # Check if inside our zone of interest
    if x1 >= 9.5 and x0 <= 13.2 and z1 >= 2.5 and z0 <= 9.5:
        # Check items
        col = d.get('color')
        fill = d.get('fill')
        for item in d['items']:
            kind = item[0]
            if kind == 'l':
                p1 = item[1]
                p2 = item[2]
                xm1, zm1 = to_m_pt(p1)
                xm2, zm2 = to_m_pt(p2)
                # check if horizontal
                if abs(zm1 - zm2) < 0.01 and abs(xm1 - xm2) >= 0.15:
                    horizontal_segments.append({
                        'z': round((zm1 + zm2)/2, 3),
                        'x1': round(min(xm1, xm2), 3),
                        'x2': round(max(xm1, xm2), 3),
                        'len': round(abs(xm1 - xm2), 3),
                        'color': col, 'fill': fill
                    })
                elif abs(xm1 - xm2) < 0.01 and abs(zm1 - zm2) >= 0.15:
                    vertical_segments.append({
                        'x': round((xm1 + xm2)/2, 3),
                        'z1': round(min(zm1, zm2), 3),
                        'z2': round(max(zm1, zm2), 3),
                        'len': round(abs(zm1 - zm2), 3),
                        'color': col, 'fill': fill
                    })
            elif kind == 'c':
                # Bezier curve (door arc?)
                p1, p2, p3, p4 = item[1], item[2], item[3], item[4]
                xm1, zm1 = to_m_pt(p1)
                xm4, zm4 = to_m_pt(p4)
                curves.append({
                    'start': (round(xm1, 3), round(zm1, 3)),
                    'end': (round(xm4, 3), round(zm4, 3)),
                    'color': col
                })
            elif kind == 're':
                rx0, rz0, rx1, rz1 = to_m_rect(item[1])
                rects.append({
                    'x1': round(rx0, 3), 'z1': round(rz0, 3),
                    'x2': round(rx1, 3), 'z2': round(rz1, 3),
                    'w': round(rx1 - rx0, 3), 'h': round(rz1 - rz0, 3),
                    'color': col, 'fill': fill
                })

print(f"Total H segments: {len(horizontal_segments)}, V segments: {len(vertical_segments)}, Rects: {len(rects)}, Curves: {len(curves)}")

# Let's group distinct H line Z-coordinates (rounded to 2 decimals)
from collections import defaultdict
h_by_z = defaultdict(list)
for h in horizontal_segments:
    if h['len'] >= 0.3:
        h_by_z[round(h['z'], 2)].append(h)

print("\n--- DISTINCT HORIZONTAL WALL/ELEMENT LINES (len >= 0.3m) ---")
for z in sorted(h_by_z.keys()):
    items = h_by_z[z]
    min_x = min(i['x1'] for i in items)
    max_x = max(i['x2'] for i in items)
    print(f"Z = {z:5.2f}m : X from {min_x:5.2f} to {max_x:5.2f} (count={len(items)})")

# Distinct V line X-coordinates
v_by_x = defaultdict(list)
for v in vertical_segments:
    if v['len'] >= 0.3:
        v_by_x[round(v['x'], 2)].append(v)

print("\n--- DISTINCT VERTICAL WALL/ELEMENT LINES (len >= 0.3m) ---")
for x in sorted(v_by_x.keys()):
    items = v_by_x[x]
    min_z = min(i['z1'] for i in items)
    max_z = max(i['z2'] for i in items)
    print(f"X = {x:5.2f}m : Z from {min_z:5.2f} to {max_z:5.2f} (count={len(items)})")
