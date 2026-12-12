import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    print(f"Page size: {p.width} x {p.height}")
    # Search for all text words
    found = []
    for w in p.extract_words():
        t = w['text']
        found.append((w['x0'], w['top'], t))
    
    # Sort top to bottom, left to right
    found.sort(key=lambda item: (item[1], item[0]))
    for x, y, text in found:
        # print words related to doors, windows, balconies, terraço
        up = text.upper()
        if any(term in up for term in ['TERRA', 'VARAN', 'SUÍTE', 'SUITE', 'DORM', 'LIVING', 'SALA', 'COZ', 'BANHO', 'LAV', 'ESQ', 'PORTA', 'JANELA', 'CORRER', 'ALUM', 'VIDRO']):
            print(f"{text:20s} at ({x:6.1f}, {y:6.1f})")
