import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return round((x - X0) / SCALE, 3), round((z - Z0) / SCALE, 3)

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    print("=== BANHO 2 DETAILED FIXTURES ===")
    # Shaft lines with X inside
    for l in p0.lines:
        x1, z1 = to_m(l['x0'], l['top'])
        x2, z2 = to_m(l['x1'], l['bottom'])
        # Shaft is around X: 5.8..6.5, Z: 9.8..10.9
        if 5.8 <= min(x1, x2) and max(x1, x2) <= 6.5 and 9.8 <= min(z1, z2) and max(z1, z2) <= 10.9:
            length = round(((x2-x1)**2 + (z2-z1)**2)**0.5, 3)
            print(f"Shaft/Box line: ({x1:.3f}, {z1:.3f}) -> ({x2:.3f}, {z2:.3f}) len={length:.3f}")

    # Bancada / pia
    print("\n--- Bancada com cuba ---")
    for r in p0.rects:
        x1, z1 = to_m(r['x0'], r['top'])
        x2, z2 = to_m(r['x1'], r['bottom'])
        if 5.9 <= x1 <= 7.3 and 8.4 <= z1 <= 9.3:
            w = round(abs(x2 - x1), 3)
            h = round(abs(z2 - z1), 3)
            print(f"Bancada rect: ({x1:.3f}, {z1:.3f}) -> ({x2:.3f}, {z2:.3f}) size={w:.3f} x {h:.3f}")

    # Toilet / Vaso
    print("\n--- Vaso sanitário ---")
    for c in p0.curves:
        x1, z1 = to_m(c['x0'], c['top'])
        x2, z2 = to_m(c['x1'], c['bottom'])
        if 5.9 <= x1 <= 7.0 and 9.3 <= z1 <= 9.8:
            w = round(abs(x2 - x1), 3)
            h = round(abs(z2 - z1), 3)
            if w > 0.1 or h > 0.1:
                print(f"Vaso curve: ({x1:.3f}, {z1:.3f}) -> ({x2:.3f}, {z2:.3f}) size={w:.3f} x {h:.3f}")

    # Box de vidro & Ducha
    print("\n--- Box e Ducha ---")
    for c in p0.curves:
        x1, z1 = to_m(c['x0'], c['top'])
        x2, z2 = to_m(c['x1'], c['bottom'])
        if 5.9 <= x1 <= 7.3 and 9.8 <= z1 <= 10.9:
            w = round(abs(x2 - x1), 3)
            h = round(abs(z2 - z1), 3)
            if w > 0.05 or h > 0.05:
                print(f"Box/Ducha curve: ({x1:.3f}, {z1:.3f}) -> ({x2:.3f}, {z2:.3f}) size={w:.3f} x {h:.3f}")
