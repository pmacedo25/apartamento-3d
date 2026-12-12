import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    
    print("=== LINES IN ZONE X: [4.5, 10.5], Z: [0.3, 3.2] ===")
    lines = []
    for l in p.lines:
        x0 = (l['x0'] - X0) / SCALE
        z0 = (l['top'] - Z0) / SCALE
        x1 = (l['x1'] - X0) / SCALE
        z1 = (l['bottom'] - Z0) / SCALE
        length = ((x1 - x0)**2 + (z1 - z0)**2)**0.5
        if 4.0 <= min(x0, x1) and max(x0, x1) <= 10.5 and 0.3 <= min(z0, z1) and max(z0, z1) <= 3.2:
            if length > 0.15:
                lines.append((round(x0, 2), round(z0, 2), round(x1, 2), round(z1, 2), round(length, 2)))
    
    lines.sort(key=lambda x: (x[1], x[0]))
    for l in lines:
        print(f"Line: ({l[0]:5.2f}, {l[1]:5.2f}) -> ({l[2]:5.2f}, {l[3]:5.2f}) | len={l[4]:4.2f}m")

    print("\n=== CURVES (DOOR ARCS) IN ZONE ===")
    for c in p.curves:
        xm = (c['x0'] - X0) / SCALE
        zm = (c['top'] - Z0) / SCALE
        wm = c['width'] / SCALE
        hm = c['height'] / SCALE
        if 4.0 <= xm <= 10.5 and 0.3 <= zm <= 3.2:
            if 0.5 <= wm <= 1.2 or 0.5 <= hm <= 1.2:
                print(f"Arc at X={xm:5.2f}m, Z={zm:5.2f}m | w={wm:4.2f}m, h={hm:4.2f}m | pts={len(c.get('pts', []))}")

    print("\n=== RECTS (PILAR / SHAFTS / FIXTURES) IN ZONE ===")
    seen = set()
    for r in p.rects:
        xm = (r['x0'] - X0) / SCALE
        zm = (r['top'] - Z0) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 4.0 <= xm <= 10.5 and 0.3 <= zm <= 3.2:
            key = (round(xm, 2), round(zm, 2), round(wm, 2), round(hm, 2))
            if key not in seen and (wm > 0.1 and hm > 0.1):
                seen.add(key)
                print(f"Rect at X={xm:5.2f}m, Z={zm:5.2f}m | w={wm:4.2f}m, h={hm:4.2f}m | fill={r.get('non_stroking_color')}")
