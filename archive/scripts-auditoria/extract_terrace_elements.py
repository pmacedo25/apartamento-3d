import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    
    print("=== RECTANGLES IN TERRACO (X: -0.5 to 5.0, Z: 1.5 to 7.5) ===")
    rects = []
    for r in p.rects:
        xm = (r['x0'] - X0) / SCALE
        zm = (r['top'] - Z0) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if -0.5 <= xm <= 5.0 and 1.5 <= zm <= 7.5:
            rects.append((xm, zm, wm, hm, r.get('non_stroking_color'), r.get('stroking_color')))
    
    # Sort by zm, xm
    rects.sort(key=lambda x: (round(x[1], 2), round(x[0], 2)))
    for r in rects:
        print(f"Rect at X={r[0]:.3f}m, Z={r[1]:.3f}m | w={r[2]:.3f}m, h={r[3]:.3f}m | fill={r[4]} | stroke={r[5]}")

    print("\n=== CURVES (DOOR ARCS / SINKS) IN TERRACO ===")
    for c in p.curves:
        xm = (c['x0'] - X0) / SCALE
        zm = (c['top'] - Z0) / SCALE
        wm = c['width'] / SCALE
        hm = c['height'] / SCALE
        if -0.5 <= xm <= 5.0 and 1.5 <= zm <= 7.5:
            print(f"Curve at X={xm:.3f}m, Z={zm:.3f}m | w={wm:.3f}m, h={hm:.3f}m | pts={len(c.get('pts', []))}")

    print("\n=== LINES (WALLS / BALCONY / RAILING) ===")
    long_lines = []
    for l in p.lines:
        x0 = (l['x0'] - X0) / SCALE
        z0 = (l['top'] - Z0) / SCALE
        x1 = (l['x1'] - X0) / SCALE
        z1 = (l['bottom'] - Z0) / SCALE
        length = ((x1 - x0)**2 + (z1 - z0)**2)**0.5
        if -0.5 <= min(x0, x1) and max(x0, x1) <= 5.0 and 1.5 <= min(z0, z1) and max(z0, z1) <= 7.5:
            if length > 0.4:
                long_lines.append((x0, z0, x1, z1, length))
    print(f"Total long lines (>0.4m): {len(long_lines)}")
    # Print vertical and horizontal main lines
    for l in long_lines:
        print(f"Line: ({l[0]:.2f}, {l[1]:.2f}) -> ({l[2]:.2f}, {l[3]:.2f}) | len={l[4]:.2f}m")
