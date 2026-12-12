import pdfplumber

# Let's map coordinates:
# x_ratio = 70.09, z_ratio = 70.13, x_origin = 80.4, z_origin = 135.2
# pdf_x = 80.4 + cad_x * 70.09 -> cad_x = (pdf_x - 80.4) / 70.09
# pdf_y = 135.2 + cad_z * 70.13 -> cad_z = (pdf_y - 135.2) / 70.13

def p2c(px, py):
    cx = (px - 80.4) / 70.09
    cz = (py - 135.2) / 70.13
    return cx, cz

print("Wall lines at y=385.1 - 391.1:")
cx1, cz1 = p2c(320.0, 391.1)
cx2, cz2 = p2c(386.5, 391.1)
cx3, cz3 = p2c(424.3, 391.1)
cx4, cz4 = p2c(440.0, 391.1)
print(f"Wall 1: CAD X={cx1:.2f} to {cx2:.2f}, Z={cz1:.2f}")
print(f"Opening: CAD X={cx2:.2f} to {cx3:.2f}, width={cx3-cx2:.2f}m")
print(f"Wall 2: CAD X={cx3:.2f} to {cx4:.2f}, Z={cz3:.2f}")

print("\nDoor swing at (343.1, 391.1) to (349.1, 414.1):")
cx_d1, cz_d1 = p2c(343.1, 391.1)
cx_d2, cz_d2 = p2c(349.1, 414.1)
print(f"Door: CAD X={cx_d1:.2f}, Z={cz_d1:.2f} to X={cx_d2:.2f}, Z={cz_d2:.2f}")
