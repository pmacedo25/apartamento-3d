import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

def pt_to_m(x, z):
    return (x - X0) / SCALE, (z - Z0) / SCALE

with pdfplumber.open(PDF_PATH) as pdf:
    p0 = pdf.pages[0]
    
    # Let's find all lines in the bounding region:
    # x_pt: 250 to 480 (x_m: 4.8 to 10.9)
    # y_pt: 350 to 570 (z_m: 5.6 to 11.5)
    
    print("=== LINES IN REGION ===")
    lines = []
    for l in p0.lines:
        x0, y0, x1, y1 = l['x0'], l['top'], l['x1'], l['bottom']
        if 250 <= min(x0, x1) and max(x0, x1) <= 490 and 350 <= min(y0, y1) and max(y0, y1) <= 570:
            xm0, zm0 = pt_to_m(x0, y0)
            xm1, zm1 = pt_to_m(x1, y1)
            # length
            length_m = ((xm1 - xm0)**2 + (zm1 - zm0)**2)**0.5
            lines.append((xm0, zm0, xm1, zm1, length_m, l))
            
    print(f"Total lines found: {len(lines)}")
    
    # Separate horizontal and vertical lines
    h_lines = []
    v_lines = []
    other_lines = []
    
    for xm0, zm0, xm1, zm1, length_m, raw in lines:
        if abs(zm0 - zm1) < 0.02 and length_m > 0.10:
            h_lines.append((min(xm0, xm1), max(xm0, xm1), (zm0 + zm1)/2, length_m))
        elif abs(xm0 - xm1) < 0.02 and length_m > 0.10:
            v_lines.append(((xm0 + xm1)/2, min(zm0, zm1), max(zm0, zm1), length_m))
        else:
            other_lines.append((xm0, zm0, xm1, zm1, length_m))
            
    print(f"\n--- Horizontal lines (count={len(h_lines)}) ---")
    h_lines.sort(key=lambda x: (round(x[2], 2), round(x[0], 2)))
    for x_min, x_max, z, length in h_lines:
        print(f"Z = {z:6.3f}m | X: {x_min:6.3f} -> {x_max:6.3f}m | len = {length:5.3f}m")
        
    print(f"\n--- Vertical lines (count={len(v_lines)}) ---")
    v_lines.sort(key=lambda x: (round(x[0], 2), round(x[1], 2)))
    for x, z_min, z_max, length in v_lines:
        print(f"X = {x:6.3f}m | Z: {z_min:6.3f} -> {z_max:6.3f}m | len = {length:5.3f}m")
