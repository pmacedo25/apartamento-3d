# -*- coding: utf-8 -*-
import pdfplumber

SCALE = 37.795275590551185
X_ORIG = 50.0
Y_ORIG = 135.0

with pdfplumber.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf') as pdf:
    p0 = pdf.pages[0]
    
    print("=== DOOR ARCS (CURVES) IN X:[9.5, 13.5], Y:[2.5, 9.5] ===")
    for c in p0.curves:
        xm = (c['x0'] - X_ORIG) / SCALE
        zm = (c['top'] - Y_ORIG) / SCALE
        wm = c['width'] / SCALE
        hm = c['height'] / SCALE
        if 9.5 <= xm <= 13.5 and 2.5 <= zm <= 9.5:
            if 0.5 <= wm <= 1.1 or 0.5 <= hm <= 1.1:
                print(f"Arc at X={xm:5.2f}m, Z={zm:5.2f}m | w={wm:4.2f}m, h={hm:4.2f}m | pts={len(c.get('pts', []))}")
                
    print("\n=== RECTS (PILAR, SHAFT, ETC) IN X:[9.5, 13.5], Y:[2.5, 9.5] ===")
    seen_rects = set()
    for r in p0.rects:
        xm = (r['x0'] - X_ORIG) / SCALE
        zm = (r['top'] - Y_ORIG) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 9.5 <= xm <= 13.5 and 2.5 <= zm <= 9.5:
            key = (round(xm, 2), round(zm, 2), round(wm, 2), round(hm, 2))
            if key not in seen_rects and (wm > 0.1 and hm > 0.1):
                seen_rects.add(key)
                print(f"Rect at X={xm:5.2f}m, Z={zm:5.2f}m | w={wm:4.2f}m, h={hm:4.2f}m | color={r.get('non_stroking_color')}")
