from PIL import Image

# Let's crop from page_0_rendered.png at 10x or maximum resolution:
# The page was rendered at scale 4.0.
# Let's render page 0 at scale 8.0 (576 DPI) for crystal-clear inspection!
import pypdfium2 as pdfium

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(PDF_PATH)
page = pdf[0]

# Render at scale 8.0
bitmap = page.render(scale=8.0)
img = bitmap.to_pil()

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

# Crop region: X: 6.8 to 10.3, Z: 6.4 to 9.2
x0_pt = 6.8 * SCALE + X0
z0_pt = 6.4 * SCALE + Z0
x1_pt = 10.3 * SCALE + X0
z1_pt = 9.2 * SCALE + Z0

scale_render = 8.0
crop_box = [int(x0_pt * scale_render), int(z0_pt * scale_render), int(x1_pt * scale_render), int(z1_pt * scale_render)]
cropped = img.crop(crop_box)
cropped.save("highres_corridor_suite2.png")
print("Saved highres_corridor_suite2.png", cropped.size)
