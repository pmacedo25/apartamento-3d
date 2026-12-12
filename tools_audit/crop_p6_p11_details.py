from PIL import Image

scale = 4.0

# Render crops of Page 6 and Page 11
# Let's crop top half (y: 50 to 500) and bottom half (y: 450 to 750)
for p in [6, 11]:
    img = Image.open(f"page_{p}_rendered.png")
    # crop planta part
    crop_planta = img.crop((int(100*scale), int(80*scale), int(500*scale), int(350*scale)))
    crop_planta.save(f"detail_p{p}_planta.png")
    
    # crop vista part
    crop_vista = img.crop((int(100*scale), int(350*scale), int(500*scale), int(650*scale)))
    crop_vista.save(f"detail_p{p}_vista.png")
    print(f"Page {p} crops saved.")
