import pypdfium2 as pdfium

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
scale = 5.0
bitmap = page.render(scale=scale)
im = bitmap.to_pil()

# Let's crop from Sala to Quartos
# In PDF points:
# x: [250, 480], y: [240, 480]
box = (int(250 * scale), int(240 * scale), int(480 * scale), int(480 * scale))
crop = im.crop(box)
crop.save("crop_sala_to_quartos.png")
print("Saved crop_sala_to_quartos.png", crop.size)
