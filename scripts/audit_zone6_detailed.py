# -*- coding: utf-8 -*-
import fitz
import pdfplumber

SCALE = 37.795275590551185
X_ORIG = 50.0
Y_ORIG = 135.0

doc = fitz.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf')
p0 = doc[0]

with pdfplumber.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf') as pdf:
    plumb0 = pdf.pages[0]
    
    # Let's inspect all rects in plumb0 with colors in this area
    print("=== ALL RECTANGLES DETAILED ===")
    for r in plumb0.rects:
        xm = (r['x0'] - X_ORIG) / SCALE
        zm = (r['top'] - Y_ORIG) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 10.0 <= xm <= 13.5 and 2.5 <= zm <= 9.5:
            col = r.get('non_stroking_color')
            scol = r.get('stroking_color')
            print(f"X=[{xm:5.2f} - {xm+wm:5.2f}], Z=[{zm:5.2f} - {zm+hm:5.2f}] | w={wm:4.2f}, h={hm:4.2f} | fill={col} stroke={scol}")

    # Inspect all lines in plumb0 in this area
    print("\n=== MAJOR LINES (length >= 0.5m) ===")
    for l in plumb0.lines:
        x0m = (l['x0'] - X_ORIG) / SCALE
        z0m = (l['top'] - Y_ORIG) / SCALE
        x1m = (l['x1'] - X_ORIG) / SCALE
        z1m = (l['bottom'] - Y_ORIG) / SCALE
        dx = x1m - x0m
        dz = z1m - z0m
        length = (dx*dx + dz*dz)**0.5
        if length >= 0.5:
            if (10.0 <= x0m <= 13.5 or 10.0 <= x1m <= 13.5) and (2.5 <= z0m <= 9.5 or 2.5 <= z1m <= 9.5):
                print(f"Line ({x0m:5.2f}, {z0m:5.2f}) -> ({x1m:5.2f}, {z1m:5.2f}) | len={length:4.2f} | stroke={l.get('stroking_color')}")
