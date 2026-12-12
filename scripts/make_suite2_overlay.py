import pdfplumber
from PIL import Image, ImageDraw, ImageFont

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

def to_img_px(xm, zm, scale=4.0):
    x_pt = xm * SCALE + X0
    y_pt = zm * SCALE + Z0
    # box_pt was (200, 350, 520, 620)
    # in crop, px = (pt - offset) * scale
    px = (x_pt - 200.0) * scale
    py = (y_pt - 350.0) * scale
    return px, py

base_img = Image.open("audit_zone_suite2_banho2_circ_p0.png").convert("RGBA")
overlay = Image.new("RGBA", base_img.size, (255, 255, 255, 0))
draw = ImageDraw.Draw(overlay)

# Let's load lines and rects from pdfplumber
with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    # Draw rects in blue
    for r in p0.rects:
        xm0, zm0 = to_m(r['x0'], r['top'])
        xm1, zm1 = to_m(r['x1'], r['bottom'])
        if 5.0 <= xm0 <= 11.0 and 6.0 <= zm0 <= 11.5:
            p1 = to_img_px(xm0, zm0)
            p2 = to_img_px(xm1, zm1)
            draw.rectangle([p1, p2], outline=(0, 0, 255, 200), width=3)
            # text label
            w_m = abs(xm1 - xm0)
            h_m = abs(zm1 - zm0)
            draw.text((p1[0]+5, p1[1]+5), f"[{xm0:.2f},{zm0:.2f}] {w_m:.2f}x{h_m:.2f}", fill=(0, 0, 255, 255))
            
    # Draw significant lines in red
    for l in p0.lines:
        xm0, zm0 = to_m(l['x0'], l['top'])
        xm1, zm1 = to_m(l['x1'], l['bottom'])
        if 5.0 <= min(xm0, xm1) and max(xm0, xm1) <= 11.0 and 6.0 <= min(zm0, zm1) and max(zm0, zm1) <= 11.5:
            length = ((xm1-xm0)**2 + (zm1-zm0)**2)**0.5
            if length > 0.3:
                p1 = to_img_px(xm0, zm0)
                p2 = to_img_px(xm1, zm1)
                draw.line([p1, p2], fill=(255, 0, 0, 180), width=2)

combined = Image.alpha_composite(base_img, overlay)
combined.save("debug_overlay_suite2.png")
print("Saved debug_overlay_suite2.png")
