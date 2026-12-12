import pypdfium2 as pdfium
import pdfplumber

PDF_PATH = r'C:\Users\sport\.gemini\antigravity\brain\0f93f6ea-672c-4358-9aaa-1853d3483ea0\.user_uploaded\media_1795534903218_fc417efc.pdf'

SCALE = 37.77777777777778
X0 = 68.0
Z0 = 136.0

with pdfplumber.open(PDF_PATH) as plum:
    p = plum.pages[0]
    
    print("=== EXACT BOUNDARIES & MEASUREMENTS FOR TERRACO GOURMET ===")
    
    # Let's inspect the bancada and churrasqueira rects
    print("\n--- BANCADA & CHURRASQUEIRA ---")
    for r in p.rects:
        xm = (r['x0'] - X0) / SCALE
        zm = (r['top'] - Z0) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 0.3 <= xm <= 4.0 and 1.8 <= zm <= 3.0:
            print(f"Rect: X={xm:5.3f}m, Z={zm:5.3f}m | w={wm:5.3f}m, h={hm:5.3f}m | fill={r.get('non_stroking_color')}")
            
    print("\n--- ESQUADRIA LIVING / TERRACO (EAST) ---")
    for r in p.rects:
        xm = (r['x0'] - X0) / SCALE
        zm = (r['top'] - Z0) / SCALE
        wm = r['width'] / SCALE
        hm = r['height'] / SCALE
        if 4.4 <= xm <= 5.0 and 2.0 <= zm <= 7.0:
            print(f"Glass/Track Rect: X={xm:5.3f}m, Z={zm:5.3f}m | w={wm:5.3f}m, h={hm:5.3f}m | fill={r.get('non_stroking_color')}")
            
    print("\n--- GUARDA-CORPO (WEST) ---")
    for l in p.lines:
        x0 = (l['x0'] - X0) / SCALE
        z0 = (l['top'] - Z0) / SCALE
        x1 = (l['x1'] - X0) / SCALE
        z1 = (l['bottom'] - Z0) / SCALE
        if -0.2 <= min(x0, x1) <= 0.6 and 1.8 <= min(z0, z1) <= 7.0 and abs(z1 - z0) > 1.0:
            print(f"Railing line: ({x0:.3f}, {z0:.3f}) -> ({x1:.3f}, {z1:.3f}) | len={abs(z1-z0):.3f}m")
