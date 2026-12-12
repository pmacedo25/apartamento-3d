import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    print("=== ALL CURVES IN ZOOM AREA ===")
    for c in p0.curves:
        xm0, zm0 = to_m(c['x0'], c['top'])
        xm1, zm1 = to_m(c['x1'], c['bottom'])
        if 7.0 <= xm0 <= 10.5 and 7.0 <= zm0 <= 9.0:
            print(f"Curve: X: {xm0:.3f}..{xm1:.3f}, Z: {zm0:.3f}..{zm1:.3f} | w={abs(xm1-xm0):.3f}, h={abs(zm1-zm0):.3f} | fill={c.get('fill')} stroke={c.get('stroke')} pts_len={len(c.get('pts', []))}")

    print("\n=== ALL LINES IN ZOOM AREA ===")
    lines_in_area = []
    for l in p0.lines:
        xm0, zm0 = to_m(l['x0'], l['top'])
        xm1, zm1 = to_m(l['x1'], l['bottom'])
        if 7.0 <= min(xm0, xm1) and max(xm0, xm1) <= 10.5 and 7.0 <= min(zm0, zm1) and max(zm0, zm1) <= 9.0:
            lines_in_area.append((xm0, zm0, xm1, zm1, l))
            
    # Sort by Z
    for xm0, zm0, xm1, zm1, l in sorted(lines_in_area, key=lambda x: (round(min(x[1], x[3]), 2), round(min(x[0], x[2]), 2))):
        length = ((xm1-xm0)**2 + (zm1-zm0)**2)**0.5
        print(f"Line: ({xm0:.3f}, {zm0:.3f}) -> ({xm1:.3f}, {zm1:.3f}) | len={length:.3f}m | stroke={l.get('stroke')}")
