import pdfplumber

with pdfplumber.open(r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf') as pdf:
    for page_idx in [6, 11]:
        p = pdf.pages[page_idx]
        print(f"\n==================== PAGE {page_idx} TEXTS ====================")
        for w in p.extract_words():
            print(f"{w['text']} ({w['x0']:.1f}, {w['top']:.1f})", end="  ")
        print()
