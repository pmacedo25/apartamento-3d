import pdfplumber
import json

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return round((x - X0) / SCALE, 3), round((z - Z0) / SCALE, 3)

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    # 1. Banho 2 lines and fixtures
    # Banho 2 is roughly X: 5.7 to 7.5, Z: 8.3 to 11.1
    b2_lines = []
    for l in p0.lines:
        x1, z1 = to_m(l['x0'], l['top'])
        x2, z2 = to_m(l['x1'], l['bottom'])
        if 5.7 <= min(x1, x2) and max(x1, x2) <= 7.5 and 8.3 <= min(z1, z2) and max(z1, z2) <= 11.1:
            length = round(((x2-x1)**2 + (z2-z1)**2)**0.5, 3)
            b2_lines.append((x1, z1, x2, z2, length))
            
    print(f"=== BANHO 2 LINES (count={len(b2_lines)}) ===")
    # Print distinct wall-like lines (length > 0.15)
    for l in sorted([l for l in b2_lines if l[4] > 0.15], key=lambda x: (x[1], x[0])):
        print(f"({l[0]:.3f}, {l[1]:.3f}) -> ({l[2]:.3f}, {l[3]:.3f}) | len={l[4]:.3f}m")

    # 2. Suite 2 lines
    # Suite 2 is roughly X: 7.2 to 10.3, Z: 7.5 to 11.1
    s2_lines = []
    for l in p0.lines:
        x1, z1 = to_m(l['x0'], l['top'])
        x2, z2 = to_m(l['x1'], l['bottom'])
        if 7.2 <= min(x1, x2) and max(x1, x2) <= 10.3 and 7.5 <= min(z1, z2) and max(z1, z2) <= 11.1:
            length = round(((x2-x1)**2 + (z2-z1)**2)**0.5, 3)
            s2_lines.append((x1, z1, x2, z2, length))
            
    print(f"\n=== SUITE 2 LINES (count={len(s2_lines)}) ===")
    for l in sorted([l for l in s2_lines if l[4] > 0.3], key=lambda x: (x[1], x[0])):
        print(f"({l[0]:.3f}, {l[1]:.3f}) -> ({l[2]:.3f}, {l[3]:.3f}) | len={l[4]:.3f}m")

    # 3. Circulacao & Roupeiro lines
    # Circulacao is roughly X: 7.0 to 10.3, Z: 6.5 to 8.5
    circ_lines = []
    for l in p0.lines:
        x1, z1 = to_m(l['x0'], l['top'])
        x2, z2 = to_m(l['x1'], l['bottom'])
        if 7.0 <= min(x1, x2) and max(x1, x2) <= 10.3 and 6.5 <= min(z1, z2) and max(z1, z2) <= 8.5:
            length = round(((x2-x1)**2 + (z2-z1)**2)**0.5, 3)
            circ_lines.append((x1, z1, x2, z2, length))
            
    print(f"\n=== CIRCULACAO & ROUPEIRO LINES (count={len(circ_lines)}) ===")
    for l in sorted([l for l in circ_lines if l[4] > 0.25], key=lambda x: (x[1], x[0])):
        print(f"({l[0]:.3f}, {l[1]:.3f}) -> ({l[2]:.3f}, {l[3]:.3f}) | len={l[4]:.3f}m")
