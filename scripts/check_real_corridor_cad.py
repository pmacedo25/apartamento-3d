import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

# Living to corridor wall in CAD:
# X in [6.5, 10.5], Z in [6.0, 7.5]
# Let's map to PDF coordinates:
# x_origin = 80.4, z_origin = 135.2, x_ratio = 70.09, z_ratio = 70.13
def c2p(cx, cz):
    return 80.4 + cx * 70.09, 135.2 + cz * 70.13

px1, py1 = c2p(6.5, 6.0)
px2, py2 = c2p(10.5, 7.5)

print(f"Crop box in PDF: ({px1:.1f}, {py1:.1f}) to ({px2:.1f}, {py2:.1f})")

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    crop = p.crop((px1, py1, px2, py2))
    print(f"Found {len(crop.lines)} lines:")
    for l in crop.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 10 or dy > 10:
            print(f"Line: ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")

    print(f"\nFound {len(crop.curves)} curves:")
    for c in crop.curves:
        print(f"Curve: {c.get('pts', [])[:3]}")

    print("\nWords:")
    for w in crop.extract_words():
        print(f"{w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
