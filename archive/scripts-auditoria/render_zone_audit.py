import pypdfium2 as pdfium
from PIL import Image

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(PDF_PATH)

# Render pages at 300 DPI (approx 4.166x scale: 595 * 4.166 = 2480px)
for page_idx in [0, 6, 11]:
    page = pdf[page_idx]
    # scale = 4 means 288 DPI
    bitmap = page.render(scale=4.0)
    img = bitmap.to_pil()
    img.save(f"page_{page_idx}_rendered.png")
    print(f"Page {page_idx} rendered: {img.size}")
