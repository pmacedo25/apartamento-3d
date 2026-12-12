import pdfplumber

pdf_path = r'C:\Users\sport\Documents\apartamento\media_1795534903218_fc417efc.pdf' if False else r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    # Search for texts near circulation
    for w in p.extract_words():
        text = w['text'].upper()
        if any(k in text for k in ['CIRC', 'ROUP', 'CORREDOR', 'HALL', 'ÍNTIM', 'INTIM']):
            print(f"Word: {w['text']} at ({w['x0']:.1f}, {w['top']:.1f})")
