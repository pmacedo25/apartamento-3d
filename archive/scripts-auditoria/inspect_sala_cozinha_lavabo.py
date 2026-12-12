import pypdfium2 as pdfium
import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

# 1. Render high-res crop
pdf = pdfium.PdfDocument(PDF_PATH)
page = pdf[0]
scale_render = 8.0 # 576 DPI
bitmap = page.render(scale=scale_render)
img = bitmap.to_pil()

# Region: Cozinha, Lavabo, Hall, Living transition: X: 3.5 to 11.5, Z: 0.2 to 3.5
x0_pt = 3.5 * SCALE + X0
z0_pt = 0.2 * SCALE + Z0
x1_pt = 11.5 * SCALE + X0
z1_pt = 3.5 * SCALE + Z0

crop_box = [int(x0_pt * scale_render), int(z0_pt * scale_render), int(x1_pt * scale_render), int(z1_pt * scale_render)]
cropped = img.crop(crop_box)
cropped.save("highres_sala_cozinha_lavabo.png")
print("Saved highres_sala_cozinha_lavabo.png", cropped.size)

# 2. Extract words in this area
with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    words = p.extract_words()
    print("\n=== WORDS IN SALA / COZINHA / LAVABO REGION ===")
    for w in words:
        if x0_pt - 10 <= w['x0'] <= x1_pt + 10 and z0_pt - 10 <= w['top'] <= z1_pt + 10:
            xm = (w['x0'] - X0) / SCALE
            zm = (w['top'] - Z0) / SCALE
            print(f"'{w['text']}' at X={xm:5.2f}m, Z={zm:5.2f}m")
