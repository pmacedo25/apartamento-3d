import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # In audit_sala_circulacao.py, we saw:
    # Line (290.0, 385.1) -> (386.5, 385.1) dx=96.5 dy=0.0
    # Line (424.3, 385.1) -> (443.5, 385.1) dx=19.2 dy=0.0
    # Notice the gap between x=386.5 and x=424.3!
    # 424.3 - 386.5 = 37.8 points!
    # In CAD: 37.8 points / 70.09 = 0.54m? Wait, what is the scale in this zone?
    
    # Let's inspect all lines in y in [380, 400]
    crop = p.crop((280, 380, 460, 400))
    print("=== LINES in Y [380, 400] ===")
    for l in crop.lines:
        print(f"Line from ({l['x0']:.1f}, {l['top']:.1f}) to ({l['x1']:.1f}, {l['bottom']:.1f})")
