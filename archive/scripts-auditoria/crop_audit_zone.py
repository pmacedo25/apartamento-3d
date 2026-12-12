from PIL import Image

scale = 4.0

# In pt:
# x: 200 to 520
# y: 350 to 620
box_pt = (200, 350, 520, 620)
crop_box = [int(v * scale) for v in box_pt]

for p in [0, 6, 11]:
    img = Image.open(f"page_{p}_rendered.png")
    cropped = img.crop(crop_box)
    cropped.save(f"audit_zone_suite2_banho2_circ_p{p}.png")
    print(f"Saved audit_zone_suite2_banho2_circ_p{p}.png size={cropped.size}")
