import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def pt_to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    # Curves in region
    print("=== CURVES ON PAGE 0 IN REGION ===")
    for c in p0.curves:
        x0, y0, x1, y1 = c['x0'], c['top'], c['x1'], c['bottom']
        xm0, zm0 = pt_to_m(x0, y0)
        xm1, zm1 = pt_to_m(x1, y1)
        w_m = abs(xm1 - xm0)
        h_m = abs(zm1 - zm0)
        if 4.5 <= xm0 <= 11.5 and 5.5 <= zm0 <= 11.5:
            # Check if door arc or sanitary fixture
            print(f"Curve: X: {xm0:5.2f}..{xm1:5.2f} (w={w_m:4.2f}), Z: {zm0:5.2f}..{zm1:5.2f} (h={h_m:4.2f}) | pts: ({x0:.1f}, {y0:.1f})")
            
    # Text in region
    print("\n=== WORDS ON PAGE 0 IN REGION ===")
    words = p0.extract_words()
    for w in words:
        xm, zm = pt_to_m(w['x0'], w['top'])
        if 4.5 <= xm <= 11.5 and 5.5 <= zm <= 11.5:
            print(f"Word: '{w['text']:15}' at X={xm:5.2f}m, Z={zm:5.2f}m (pts: {w['x0']:.1f}, {w['top']:.1f})")
