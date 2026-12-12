import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # In PDF, this opening is:
    # x between 386.2 and 424.7 (width = 38.5 points)
    # y = 385.1 to 391.1
    
    # Let's check where the right wall (x=424.7 to 444.0) connects
    # x=444.0 has a vertical wall going up (to the living/bath1) or down (to suite 1)!
    # Let's inspect vertical lines at x ~ 443 to 452
    for l in p.lines:
        if 442 <= l['x0'] <= 453 and 350 <= l['top'] <= 450:
            print(f"V-line: x={l['x0']:.1f} y={l['top']:.1f} to {l['bottom']:.1f}")
