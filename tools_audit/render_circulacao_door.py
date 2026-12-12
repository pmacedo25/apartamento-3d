import pypdfium2 as pdfium

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
scale = 6.0
bitmap = page.render(scale=scale)
im = bitmap.to_pil()

# Let's crop around:
# SALA at (316.2, 288.7)
# CIRCULAÇÃO at (364.7, 402.1)
# SUÍTE at (377.4, 486.1)
# SUÍTE at (488.3, 361.7)
# In PDF coords: x: [300, 480], y: [260, 440]
box = (int(290 * scale), int(260 * scale), int(460 * scale), int(440 * scale))
crop = im.crop(box)
crop.save("crop_sala_circulacao_quartos.png")
print("Saved crop_sala_circulacao_quartos.png", crop.size)
