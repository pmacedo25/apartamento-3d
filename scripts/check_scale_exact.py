import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

# Scale reference:
# Terraço length: CAD X=0.40 to 4.70 (4.30m)
# Cozinha length: CAD X=3.75 to 8.70 (4.95m)
# Let's find exactly the ratio for X and Y in this drawing
with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    # Check words 'LAVABO', 'COZINHA', 'SALA', 'CIRCULAÇÃO', 'SUÍTE 1'
    words = {w['text']: (w['x0'], w['top']) for w in p.extract_words()}
    for k, v in words.items():
        if any(term in k for term in ['CIRCULAÇÃO', 'SALA', 'SUÍTE', 'CLOSET', 'ROUPEIRO', 'LAVABO']):
            print(f"{k}: {v}")
