import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Let's inspect x in [420, 520], y in [180, 280]
    # This covers the Lavabo east wall / Hall Social / Banho 1 north wall!
    crop = p.crop((420, 180, 520, 280))
    print("=== WORDS in (420-520, 180-280) ===")
    for w in crop.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== LINES in (420-520, 180-280) ===")
    for l in crop.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 8 or dy > 8:
            print(f"Line from ({l['x0']:.1f}, {l['top']:.1f}) to ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")
            
    print("\n=== CURVES (Arcs/doors) in (420-520, 180-280) ===")
    for c in crop.curves:
        pts = c.get('pts', [])
        xs = [pt[0] for pt in pts]
        ys = [pt[1] for pt in pts]
        if max(xs) - min(xs) > 8 or max(ys) - min(ys) > 8:
            print(f"Curve bbox: ({min(xs):.1f}, {min(ys):.1f}) to ({max(xs):.1f}, {max(ys):.1f})")
