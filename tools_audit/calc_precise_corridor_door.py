import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # We know in audit_sala_circulacao.py:
    # Wall from x=290 to x=386.5 at y=385.1 and 391.1
    # Wall from x=424.3 to x=443.5 at y=385.1 and 391.1
    # Opening is x: [386.5, 424.3], which is 37.8 points wide.
    # At y=385.1 to 391.1 there is a wall thickness of 6.0 points (which is ~14cm).
    # Then at x=443.5 - 451.6, there is a vertical wall (x=444 to 451) that runs down to Suite 1 and up to Living!
    # And at x=335.5 - 343.1, there is the west wall of circulation / east wall of closet!
    # Let's verify the distance between x=335.5 (closet wall) and x=444 (suite 1 wall):
    # 444 - 335.5 = 108.5 points!
    # 108.5 points / 6 points (14cm wall) = ~18.1 * 14cm = ~2.53 meters!
    # Exactly the width of the corridor + roupeiro (around 2.50 - 2.80m)!
    print("Corridor width in points:", 444.0 - 335.5, "points")
    print("Wall thickness in points:", 391.1 - 385.1, "points")
    print("Opening width in points:", 424.3 - 386.5, "points")
    # Ratio:
    th_m = 0.14
    pts_per_m = (391.1 - 385.1) / th_m
    print(f"Points per meter: {pts_per_m:.1f}")
    print(f"Corridor width: {(444.0 - 335.5) / pts_per_m:.2f} m")
    print(f"Opening width: {(424.3 - 386.5) / pts_per_m:.2f} m")
    print(f"Left wall segment (closet to opening): {(386.5 - 335.5) / pts_per_m:.2f} m")
    print(f"Right wall segment (opening to Suite 1): {(444.0 - 424.3) / pts_per_m:.2f} m")
