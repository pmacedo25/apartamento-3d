import pdfplumber
from PIL import Image, ImageDraw

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

# Zoom into:
# X: 6.5 to 10.5
# Z: 7.0 to 9.5
zoom_box_m = (6.5, 7.0, 10.5, 9.5)

# In pt:
# x_pt = xm * SCALE + X0
# y_pt = zm * SCALE + Z0
x0_pt = zoom_box_m[0] * SCALE + X0
z0_pt = zoom_box_m[1] * SCALE + Z0
x1_pt = zoom_box_m[2] * SCALE + X0
z1_pt = zoom_box_m[3] * SCALE + Z0

# Crop from page_0_rendered (scale=4.0)
img = Image.open("page_0_rendered.png")
scale = 4.0
crop_box = [int(x0_pt * scale), int(z0_pt * scale), int(x1_pt * scale), int(z1_pt * scale)]
cropped = img.crop(crop_box)

overlay = Image.new("RGBA", cropped.size, (255, 255, 255, 0))
draw = ImageDraw.Draw(overlay)

def to_crop_px(xm, zm):
    x_pt = xm * SCALE + X0
    y_pt = zm * SCALE + Z0
    px = (x_pt - x0_pt) * scale
    py = (y_pt - z0_pt) * scale
    return px, py

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    for l in p0.lines:
        xm0, zm0 = to_m(l['x0'], l['top'])
        xm1, zm1 = to_m(l['x1'], l['bottom'])
        if 6.4 <= min(xm0, xm1) and max(xm0, xm1) <= 10.6 and 6.9 <= min(zm0, zm1) and max(zm0, zm1) <= 9.6:
            p1 = to_crop_px(xm0, zm0)
            p2 = to_crop_px(xm1, zm1)
            draw.line([p1, p2], fill=(255, 0, 0, 200), width=2)
            
    # Draw curves
    for c in p0.curves:
        xm0, zm0 = to_m(c['x0'], c['top'])
        xm1, zm1 = to_m(c['x1'], c['bottom'])
        if 6.4 <= xm0 <= 10.6 and 6.9 <= zm0 <= 9.6:
            p1 = to_crop_px(xm0, zm0)
            p2 = to_crop_px(xm1, zm1)
            draw.rectangle([p1, p2], outline=(0, 200, 0, 200), width=2)

combined = Image.alpha_composite(cropped.convert("RGBA"), overlay)
combined.save("zoom_doors_roupeiro.png")
print("Saved zoom_doors_roupeiro.png")
