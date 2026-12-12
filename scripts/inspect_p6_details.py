import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(PDF_PATH) as pdf:
    p6 = pdf.pages[6]
    print("=== PAGE 6 TEXTS ===")
    for w in p6.extract_words():
        print(f"'{w['text']}' at ({w['x0']:.1f}, {w['top']:.1f})")
