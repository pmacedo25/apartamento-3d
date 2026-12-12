import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # 1. Suite at (488.3, 361.7) and Terraço at (479.5, 444.3)
    # Let's crop around x: [420, 560], y: [340, 520]
    crop1 = p.crop((420, 340, 560, 520))
    print("=== WORDS IN SUITE / TERRAÇO REGION (420-560, 340-520) ===")
    for w in crop1.extract_words():
        print(f"{w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
        
    print("\n=== CURVES / ARCS IN THIS REGION ===")
    for c in crop1.curves:
        print(f"Curve: {c.get('pts', [])[:3]}")

    print("\n=== LINES IN THIS REGION ===")
    lines_suite = crop1.lines
    print(f"Total lines: {len(lines_suite)}")
    # show horizontal lines between y=400 and 460 (between suite and terraço)
    for l in lines_suite:
        if 390 <= l['top'] <= 450:
            print(f"Line around transition: ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f})")

    # 2. Varanda / Sala at (139.6, 302.2) and (316.2, 288.7)
    # The dividing wall between Sala and Terraço
    crop2 = p.crop((180, 200, 290, 420))
    print("\n=== WORDS BETWEEN SALA AND TERRAÇO (180-290, 200-420) ===")
    for w in crop2.extract_words():
        print(f"{w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
    print(f"Total lines in varanda/sala interface: {len(crop2.lines)}")
    # show vertical lines in this interface
    for l in crop2.lines:
        dy = abs(l['bottom'] - l['top'])
        if dy > 30:
            print(f"Long vertical line: ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dy={dy:.1f}")
