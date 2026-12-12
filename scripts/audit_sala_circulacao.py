import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Crop exactly in [290, 260, 460, 440]
    crop = p.crop((290, 260, 460, 440))
    print(f"Total lines: {len(crop.lines)}")
    print(f"Total curves: {len(crop.curves)}")
    print(f"Total words: {len(crop.extract_words())}")
    
    print("\n--- WORDS ---")
    for w in crop.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n--- CURVES (looking for door arcs) ---")
    for c in crop.curves:
        # print bounding box of curve
        pts = c.get('pts', [])
        xs = [pt[0] for pt in pts]
        ys = [pt[1] for pt in pts]
        print(f"Curve bbox: ({min(xs):.1f}, {min(ys):.1f}) to ({max(xs):.1f}, {max(ys):.1f}) pts_count={len(pts)}")

    print("\n--- LONG LINES (length > 15) ---")
    for l in crop.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 15 or dy > 15:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")
