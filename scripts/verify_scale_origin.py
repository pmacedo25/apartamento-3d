# -*- coding: utf-8 -*-
import fitz

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]

SCALE = 37.795275590551185
X_ORIG = 50.0
Y_ORIG = 135.0

def to_m(pt):
    return ((pt[0] - X_ORIG) / SCALE, (pt[1] - Y_ORIG) / SCALE)

print("=== CHECK TEXT POSITIONS IN METERS ===")
for b in p0.get_text("blocks"):
    if b[0] >= 350 and b[1] >= 200 and b[3] <= 520:
        xm1, zm1 = to_m((b[0], b[1]))
        xm2, zm2 = to_m((b[2], b[3]))
        txt = b[4].strip().replace('\n', ' ')
        print(f"X: [{xm1:5.2f}, {xm2:5.2f}] | Z: [{zm1:5.2f}, {zm2:5.2f}] -> {txt}")
