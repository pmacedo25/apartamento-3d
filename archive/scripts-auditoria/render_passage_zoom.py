import pypdfium2 as pdfium

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
scale = 8.0
bitmap = page.render(scale=scale)
im = bitmap.to_pil()

# Zoom in on the passage from Living to Circulação
# PDF coords: x: [360, 460], y: [360, 430]
box = (int(360 * scale), int(360 * scale), int(460 * scale), int(430 * scale))
crop = im.crop(box)
crop.save("passage_living_to_corridor.png")
print("Saved passage_living_to_corridor.png", crop.size)
