import pdfplumber
import json

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(PDF_PATH) as pdf:
    for page_idx in [0, 6, 11]:
        p = pdf.pages[page_idx]
        print(f"\n==================== PAGE {page_idx} ====================")
        words = p.extract_words()
        for w in words:
            t = w['text']
            for kw in ['SUÍTE', 'SUITE', 'BANHO', 'CIRCULA', 'ROUP', 'SHAFT', 'PILAR', 'CLOSET', 'DORM', 'QUARTO', 'P1', 'P2', 'P9', 'P10']:
                if kw in t.upper():
                    print(f"Page {page_idx} | {t:20} at x0={w['x0']:6.1f}, top={w['top']:6.1f}, x1={w['x1']:6.1f}, bottom={w['bottom']:6.1f}")
                    break
