import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    words = p.extract_words()
    print("=== ALL WORDS NEAR TERRACO GOURMET ===")
    for w in words:
        xm = (w['x0'] - X0) / SCALE
        zm = (w['top'] - Z0) / SCALE
        if -1.0 <= xm <= 5.5 and 1.0 <= zm <= 7.5:
            print(f"'{w['text']}' at X={xm:5.2f}m, Z={zm:5.2f}m")
