import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    # Let's inspect all words on the page and their coords
    all_rooms = ['LIVING', 'SALA', 'CIRCULAÇÃO', 'SUÍTE', 'DORMITÓRIO', 'BANHO', 'COZINHA', 'LAVABO', 'TERRAÇO']
    for w in p.extract_words():
        t = w['text'].upper()
        if any(r in t for r in all_rooms):
            print(f"{w['text']:20s} at ({w['x0']:6.1f}, {w['top']:6.1f})")
