import pypdfium2 as pdfium

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(PDF_PATH)
page = pdf[0]

bitmap = page.render(scale=8.0)
img = bitmap.to_pil()

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

# Crop Banho Master and Banho 2:
# X: 3.8 to 7.8, Z: 8.0 to 11.2
x0_pt = 3.8 * SCALE + X0
z0_pt = 8.0 * SCALE + Z0
x1_pt = 7.8 * SCALE + X0
z1_pt = 11.2 * SCALE + Z0

scale_render = 8.0
crop_box = [int(x0_pt * scale_render), int(z0_pt * scale_render), int(x1_pt * scale_render), int(z1_pt * scale_render)]
cropped = img.crop(crop_box)
cropped.save("highres_banho2_detail.png")
print("Saved highres_banho2_detail.png", cropped.size)
