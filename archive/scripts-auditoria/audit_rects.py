import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    # Let's inspect all rects in the target area
    print("=== RECTANGLES ON PAGE 0 IN REGION ===")
    for r in p0.rects:
        xm0, zm0 = to_m(r['x0'], r['top'])
        xm1, zm1 = to_m(r['x1'], r['bottom'])
        w = abs(xm1 - xm0)
        h = abs(zm1 - zm0)
        if 5.0 <= xm0 <= 11.0 and 6.0 <= zm0 <= 11.5:
            print(f"Rect: X={xm0:5.2f}..{xm1:5.2f} (w={w:4.2f}m), Z={zm0:5.2f}..{zm1:5.2f} (h={h:4.2f}m) | fill={r.get('fill')} stroke={r.get('stroke')}")
