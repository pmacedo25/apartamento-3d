import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    
    print("=== RECTS IN BANHOS (X: 3.8 to 8.2, Z: 8.0 to 11.2) ===")
    seen = set()
    for r in p.rects:
        xm = (r['x0'] - X0) / SCALE
        zm = (r['top'] - Z0) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 3.8 <= xm <= 8.2 and 8.0 <= zm <= 11.2:
            key = (round(xm, 2), round(zm, 2), round(wm, 2), round(hm, 2))
            if key not in seen and (wm > 0.05 and hm > 0.05):
                seen.add(key)
                print(f"Rect: X={xm:5.3f}m, Z={zm:5.3f}m | w={wm:5.3f}m, h={hm:5.3f}m | stroke={r.get('stroking_color')}")

    print("\n=== CURVES (DOOR ARCS, SINKS, TOILETS) ===")
    for c in p.curves:
        xm = (c['x0'] - X0) / SCALE
        zm = (c['top'] - Z0) / SCALE
        wm = c['width'] / SCALE
        hm = c['height'] / SCALE
        if 3.8 <= xm <= 8.2 and 8.0 <= zm <= 11.2:
            if 0.4 <= wm <= 1.2 or 0.4 <= hm <= 1.2:
                print(f"Arc/Curve: X={xm:5.3f}m, Z={zm:5.3f}m | w={wm:5.3f}m, h={hm:5.3f}m | pts={len(c.get('pts', []))}")

    print("\n=== WALL LINES (X: 3.8 to 8.2, Z: 8.0 to 11.2) ===")
    for l in p.lines:
        x0 = (l['x0'] - X0) / SCALE
        z0 = (l['top'] - Z0) / SCALE
        x1 = (l['x1'] - X0) / SCALE
        z1 = (l['bottom'] - Z0) / SCALE
        length = ((x1 - x0)**2 + (z1 - z0)**2)**0.5
        if 3.8 <= min(x0, x1) and max(x0, x1) <= 8.2 and 8.0 <= min(z0, z1) and max(z0, z1) <= 11.2:
            if length > 0.4:
                print(f"Line: ({x0:5.2f}, {z0:5.2f}) -> ({x1:5.2f}, {z1:5.2f}) | len={length:4.2f}m")
