import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # 1. Inspect lines around Lavabo east boundary:
    # Lavabo word is at (401.5, 179.1).
    # What are the vertical lines to the east of Lavabo (x in [420, 460], y in [150, 240])?
    print("=== LINES EAST OF LAVABO (x: 420-460, y: 150-240) ===")
    for l in p.crop((420, 150, 460, 240)).lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dy > 15:
            print(f"V-line: x={l['x0']:.1f} to {l['x1']:.1f}, y={l['top']:.1f} to {l['bottom']:.1f}")

    # 2. Inspect lines around Banho 1 boundaries:
    # Banho 1 word is at (481.9, 294.1).
    # North of Banho 1: y in [240, 270], x in [440, 560]
    # West of Banho 1: x in [440, 470], y in [250, 340]
    # South of Banho 1: y in [305, 330], x in [440, 560]
    # East of Banho 1: x in [540, 560], y in [250, 340]
    print("\n=== LINES NORTH OF BANHO 1 (y: 240-270, x: 440-560) ===")
    for l in p.crop((440, 240, 560, 270)).lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 15:
            print(f"H-line: y={l['top']:.1f} to {l['bottom']:.1f}, x={l['x0']:.1f} to {l['x1']:.1f}")
            
    print("\n=== LINES WEST OF BANHO 1 (x: 440-475, y: 250-340) ===")
    for l in p.crop((440, 250, 475, 340)).lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dy > 15:
            print(f"V-line: x={l['x0']:.1f} to {l['x1']:.1f}, y={l['top']:.1f} to {l['bottom']:.1f}")
