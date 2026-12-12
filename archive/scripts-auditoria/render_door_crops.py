import pypdfium2 as pdfium
from PIL import Image

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)
page = pdf[0]
# render at 6x scale
scale = 6.0
bitmap = page.render(scale=scale)
pil_image = bitmap.to_pil()

# Crop 1: Suite 1 and Terraço Técnico transition
# In PDF coords: x: [430, 560], y: [380, 480]
# Pixels:
box1 = (int(420 * scale), int(360 * scale), int(560 * scale), int(480 * scale))
crop1 = pil_image.crop(box1)
crop1.save("suite1_esquadria_detail.png")
print("Saved suite1_esquadria_detail.png", crop1.size)

# Crop 2: Sala / Terraço Gourmet sliding doors
# In PDF coords: x: [210, 280], y: [220, 390]
box2 = (int(210 * scale), int(220 * scale), int(280 * scale), int(390 * scale))
crop2 = pil_image.crop(box2)
crop2.save("varanda_gourmet_esquadria_detail.png")
print("Saved varanda_gourmet_esquadria_detail.png", crop2.size)
