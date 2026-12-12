import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    for c in p0.curves:
        xm0, zm0 = to_m(c['x0'], c['top'])
        xm1, zm1 = to_m(c['x1'], c['bottom'])
        w = abs(xm1 - xm0)
        h = abs(zm1 - zm0)
        if 6.0 <= xm0 <= 8.5 and 8.0 <= zm0 <= 9.5:
            print(f"Curve: ({xm0:.3f}, {zm0:.3f}) -> ({xm1:.3f}, {zm1:.3f}), w={w:.3f}, h={h:.3f}, stroke={c.get('stroke')}, fill={c.get('fill')}")
