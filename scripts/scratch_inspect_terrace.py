import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'
with pdfplumber.open(pdf_path) as pdf:
    p0 = pdf.pages[0]
    words = p0.extract_words()
    print("Page size:", p0.width, p0.height)
    for w in words:
        t = w['text'].lower()
        if any(k in t for k in ['terra', 'gourmet', 'churr', 'bancada', 'duto', 'pia', 'estar', 'jantar']):
            print(f"{w['text']}: x0={w['x0']:.1f}, top={w['top']:.1f}, x1={w['x1']:.1f}, bottom={w['bottom']:.1f}")
