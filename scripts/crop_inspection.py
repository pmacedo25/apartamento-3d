import pypdfium2 as pdfium
from PIL import Image

pdf_path = r'C:/Users/sport/.gemini/antigravity/brain/0f93f6ea-672c-4358-9aaa-1853d3483ea0/.user_uploaded/media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)

# Page 0 crop
img0 = Image.open('page_0_render.png')
# PDF: x from 400 to 570, y from 330 to 620
# image scale is 4.0, height is 3368
# img_y = (842 - pdf_y) * 4
crop_box_p0 = (
    int(380 * 4),
    int((842 - 620) * 4),
    int(570 * 4),
    int((842 - 330) * 4)
)
crop0 = img0.crop(crop_box_p0)
crop0.save('crop_page0_suite1_banho1_tecnico.png')
print('crop0 saved:', crop0.size)

# Page 5 crop
img5 = Image.open('page_5_render.png')
# let's save full page 5 or crops
crop_box_p5_top = (int(50 * 4), int((842 - 800) * 4), int(550 * 4), int((842 - 450) * 4))
crop_box_p5_bot = (int(50 * 4), int((842 - 450) * 4), int(550 * 4), int((842 - 50) * 4))
img5.crop(crop_box_p5_top).save('crop_page5_top.png')
img5.crop(crop_box_p5_bot).save('crop_page5_bot.png')
print('crop5 saved')

# Page 10 crop
img10 = Image.open('page_10_render.png')
crop_box_p10_top = (int(50 * 4), int((842 - 800) * 4), int(550 * 4), int((842 - 450) * 4))
crop_box_p10_bot = (int(50 * 4), int((842 - 450) * 4), int(550 * 4), int((842 - 50) * 4))
img10.crop(crop_box_p10_top).save('crop_page10_top.png')
img10.crop(crop_box_p10_bot).save('crop_page10_bot.png')
print('crop10 saved')
