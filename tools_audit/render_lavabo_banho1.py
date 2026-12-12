import pypdfium2 as pdfium

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
scale = 6.0
bitmap = page.render(scale=scale)
im = bitmap.to_pil()

# Let's crop Lavabo, Hall, Banho 1, and Suite 1
# In PDF coords:
# LAVABO is at (401.5, 179.1)
# BANHO 1 is at (481.9, 294.1)
# SUITE 1 is at (488.3, 361.7)
# Let's crop x: [360, 560], y: [140, 360]
box = (int(360 * scale), int(140 * scale), int(560 * scale), int(360 * scale))
crop = im.crop(box)
crop.save("crop_lavabo_hall_banho1.png")
print("Saved crop_lavabo_hall_banho1.png", crop.size)
