import pdfplumber

pdf_path = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

# Suíte 1 is around CAD X=10 to 13m, Z=5 to 9m
# Living / Varanda is around CAD X=4 to 7m, Z=1 to 8m
# From inspect_suite1_varanda.py:
# x_ratio = 70.09, z_ratio = 70.13, x_origin = 80.4, z_origin = 135.2
def cad_to_pdf(cad_x, cad_z):
    return 80.4 + cad_x * 70.09, 135.2 + cad_z * 70.13

with pdfplumber.open(pdf_path) as pdf:
    p = pdf.pages[0]
    
    # Check lines near Suite 1 south wall (Z ~ 7.5 to 7.8, X ~ 10 to 13)
    p_x0, p_y0 = cad_to_pdf(9.5, 7.3)
    p_x1, p_y1 = cad_to_pdf(13.5, 9.3)
    
    crop_suite1 = p.crop((p_x0, p_y0, p_x1, p_y1))
    print("=== SUITE 1 / TERRACO TECNICO LINES ===")
    for l in crop_suite1.lines:
        print(f"Line: ({l['x0']:.1f}, {l['top']:.1f}) -> ({l['x1']:.1f}, {l['bottom']:.1f}) width={l.get('width', 0):.2f} height={l.get('height', 0):.2f}")
    
    # Check lines near Varanda Gourmet / Living facade (X ~ 4.4 to 5.0, Z ~ 2.0 to 7.0)
    v_x0, v_y0 = cad_to_pdf(4.2, 1.8)
    v_x1, v_y1 = cad_to_pdf(5.2, 7.0)
    crop_varanda = p.crop((v_x0, v_y0, v_x1, v_y1))
    print("\n=== VARANDA GOURMET / LIVING FACADE LINES ===")
    for l in crop_varanda.lines:
        # filter horizontal vs vertical lines
        dx = abs(l['x1'] - l['x0'])
        dy = abs(l['bottom'] - l['top'])
        if dy > 20: # vertical lines along the wall
            print(f"Vertical line: x={l['x0']:.1f} y={l['top']:.1f} to {l['bottom']:.1f} (len={dy:.1f})")
