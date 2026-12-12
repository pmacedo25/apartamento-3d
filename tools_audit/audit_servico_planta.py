import pypdfium2 as pdfium
import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

# Area de servico is at top-left:
# X ~ 0.4 to 4.0, Z ~ 0.4 to 2.5
# Let's crop in PDF points:
# x: [100, 260], y: [130, 240]
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
scale = 6.0
bitmap = page.render(scale=scale)
im = bitmap.to_pil()

box = (int(80 * scale), int(120 * scale), int(280 * scale), int(260 * scale))
crop = im.crop(box)
crop.save("crop_servico_lavanderia.png")
print("Saved crop_servico_lavanderia.png", crop.size)

with pdfplumber.open(pdf_path) as p:
    page_plumb = p.pages[0]
    crop_p = page_plumb.crop((80, 120, 280, 260))
    print("\n=== WORDS IN SERVIÇO ===")
    for w in crop_p.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")

    print("\n=== LINES IN SERVIÇO ===")
    for l in crop_p.lines:
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dx > 15 or dy > 15:
            print(f"Line ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) dx={dx:.1f} dy={dy:.1f}")

    print("\n=== CURVES IN SERVIÇO ===")
    for c in crop_p.curves:
        pts = c.get('pts', [])
        xs = [pt[0] for pt in pts]
        ys = [pt[1] for pt in pts]
        if max(xs) - min(xs) > 10 or max(ys) - min(ys) > 10:
            print(f"Curve bbox: ({min(xs):.1f}, {min(ys):.1f}) -> ({max(xs):.1f}, {max(ys):.1f})")
