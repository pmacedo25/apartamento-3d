import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # CIRCULAÇÃO is at x: ~ 364.7, y: ~ 402.1
    # Let's inspect x in [320, 440], y in [340, 440]
    crop = p.crop((320, 340, 440, 440))
    print("=== WORDS AROUND CIRCULAÇÃO ===")
    for w in crop.extract_words():
        print(f"{w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== CURVES (ARCS) AROUND CIRCULAÇÃO ===")
    for c in crop.curves:
        print(f"Curve: {c.get('pts', [])[:3]}")

    print("\n=== LINES AROUND CIRCULAÇÃO ===")
    for l in crop.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 8 or dy > 8:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")
