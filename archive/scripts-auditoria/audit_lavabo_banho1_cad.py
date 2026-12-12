import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Crop around Lavabo (x: [380, 460], y: [160, 240])
    crop_lav = p.crop((380, 160, 460, 240))
    print("=== WORDS IN LAVABO ===")
    for w in crop_lav.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== LINES IN LAVABO ===")
    for l in crop_lav.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 10 or dy > 10:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")

    # Crop around Banho 1 (x: [440, 560], y: [240, 360])
    crop_b1 = p.crop((440, 240, 560, 360))
    print("\n=== WORDS IN BANHO 1 ===")
    for w in crop_b1.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== LINES IN BANHO 1 ===")
    for l in crop_b1.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 10 or dy > 10:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")
            
    print("\n=== CURVES (DOOR SWINGS) IN BOTH ===")
    for c in p.crop((380, 160, 560, 360)).curves:
        pts = c.get('pts', [])
        xs = [pt[0] for pt in pts]
        ys = [pt[1] for pt in pts]
        if max(xs) - min(xs) > 10 or max(ys) - min(ys) > 10:
            print(f"Curve bbox: ({min(xs):.1f}, {min(ys):.1f}) -> ({max(xs):.1f}, {max(ys):.1f})")
