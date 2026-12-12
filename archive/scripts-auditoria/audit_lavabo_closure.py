import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Let's inspect x in [390, 460], y in [150, 230]
    crop = p.crop((390, 150, 460, 230))
    print(f"Lines in Lavabo/Hall boundary ({len(crop.lines)}):")
    for l in crop.lines:
        print(f"Line from ({l['x0']:.1f}, {l['top']:.1f}) to ({l['x1']:.1f}, {l['bottom']:.1f})")
        
    print(f"\nCurves in Lavabo/Hall boundary ({len(crop.curves)}):")
    for c in crop.curves:
        pts = c.get('pts', [])
        xs = [pt[0] for pt in pts]
        ys = [pt[1] for pt in pts]
        print(f"Curve bbox: ({min(xs):.1f}, {min(ys):.1f}) to ({max(xs):.1f}, {max(ys):.1f})")
