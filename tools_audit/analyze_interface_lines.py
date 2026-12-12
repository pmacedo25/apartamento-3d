import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Analyze lines around Suite 1 transition: x in [440, 550], y in [420, 436]
    c_s1 = p.crop((440, 420, 550, 436))
    print(f"Suite 1 interface lines: {len(c_s1.lines)}")
    # Print distinct horizontal lines sorted by y
    h_lines = []
    for l in c_s1.lines:
        if abs(l['bottom'] - l['top']) < 1.0:
            h_lines.append((round(l['top'], 2), round(l['x0'], 1), round(l['x1'], 1)))
    h_lines.sort()
    for y, x0, x1 in h_lines:
        print(f"H-line at y={y}: x={x0} to {x1} (len={x1-x0:.1f})")

    # Analyze lines in Varanda Gourmet / Living interface: x in [240, 250], y in [240, 380]
    c_vg = p.crop((240, 240, 250, 380))
    print(f"\nVaranda Gourmet interface lines: {len(c_vg.lines)}")
    v_lines = []
    for l in c_vg.lines:
        if abs(l['x1'] - l['x0']) < 1.0:
            v_lines.append((round(l['x0'], 2), round(l['top'], 1), round(l['bottom'], 1)))
    v_lines.sort()
    for x, y0, y1 in v_lines:
        print(f"V-line at x={x}: y={y0} to {y1} (len={y1-y0:.1f})")
