import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Corridor / Sala transition is roughly:
    # X in [6.5, 9.0] meters, Z in [5.5, 7.5] meters
    # In PDF coordinates:
    # x_pdf: ~ [300, 420], y_pdf: ~ [260, 380]
    crop = p.crop((280, 240, 420, 360))
    print("=== WORDS IN SALA -> CIRCULAÇÃO / QUARTOS ===")
    for w in crop.extract_words():
        print(f"{w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== LINES IN TRANSITION ZONE ===")
    for l in crop.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 15 or dy > 15:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")

    print("\n=== CURVES / ARCS (DOOR SWINGS) ===")
    for c in crop.curves:
        print(f"Curve: {c.get('pts', [])[:3]}")
