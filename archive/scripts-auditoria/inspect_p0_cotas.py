import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    print("=== NUMBERS / COTAS ON PAGE 0 ===")
    for w in p0.extract_words():
        t = w['text']
        if any(c.isdigit() for c in t) or 'm' in t.lower():
            xm, zm = to_m(w['x0'], w['top'])
            print(f"'{t:15}' at ({xm:5.2f}m, {zm:5.2f}m) | pt: ({w['x0']:.1f}, {w['top']:.1f})")
