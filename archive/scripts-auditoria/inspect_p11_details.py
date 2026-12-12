import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(PDF_PATH) as pdf:
    # Page 11 is specifically BANHO SUITE 2!
    p11 = pdf.pages[11]
    print("=== PAGE 11 TEXTS WITH COORDS ===")
    for w in p11.extract_words():
        # filter numbers or labels
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
