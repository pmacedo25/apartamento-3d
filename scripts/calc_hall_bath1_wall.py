import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # In audit_hall_lavabo_banho1.py we had:
    # Line from (444.0, 256.2) to (513.8, 256.2) dx=69.8 dy=0.0
    # Line from (443.5, 255.8) to (513.5, 255.8) dx=70.0 dy=0.0
    # Line from (451.1, 261.5) to (511.4, 261.5) dx=60.4 dy=0.0
    # Notice: 513.5 - 443.5 = 70.0 points!
    # And at x=513.5, there is a line from y=180.0 to 255.8! (dx=0, dy=75.8)
    # Let's map coordinates:
    # 443.5 to 513.5 is CAD X ~ 9.95 to 11.80! (11.80 - 9.95 = 1.85m!)
    # And y=255.8 to 261.5 is a horizontal wall running from X=9.95 to 11.80!
    # That is the wall separating Hall Social (north) from Banho 1 / Living (south)!
    print("Horizontal wall at y=255.8 - 261.5:")
    print("X: 443.5 to 513.5 points")
    print(f"CAD X: {(443.5 - 80.4)/70.09:.2f} to {(513.5 - 80.4)/70.09:.2f}")
    print(f"CAD Z: {(255.8 - 135.2)/70.13:.2f} to {(261.5 - 135.2)/70.13:.2f}")
