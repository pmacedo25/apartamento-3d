import pypdfium2 as pdfium

pdf_path = r'C:/Users/sport/.gemini/antigravity/brain/0f93f6ea-672c-4358-9aaa-1853d3483ea0/.user_uploaded/media_1795534903218_fc417efc.pdf'
pdf = pdfium.PdfDocument(pdf_path)

for pno in [0, 5, 10]:
    page = pdf[pno]
    textpage = page.get_textpage()
    w, h = page.get_width(), page.get_height()
    print(f'=== Page {pno} (w={w}, h={h}) ===')
    for target in ['SUÍTE 1', 'BANHO 1', 'BANHO SUÍTE 1', 'TÉCNICO', 'CARENAGEM', 'VISTA 1', 'VISTA B']:
        search = textpage.search(target)
        match = search.get_next()
        while match:
            # match is (char_index, count)
            char_index, count = match
            rects = [textpage.get_charbox(char_index + i) for i in range(count)]
            min_x = min(r[0] for r in rects)
            min_y = min(r[1] for r in rects)
            max_x = max(r[2] for r in rects)
            max_y = max(r[3] for r in rects)
            print(f'  Target "{target}": bbox=({min_x:.1f}, {min_y:.1f}, {max_x:.1f}, {max_y:.1f})')
            match = search.get_next()
