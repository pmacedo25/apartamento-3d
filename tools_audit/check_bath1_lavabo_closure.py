import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    data = json.loads(f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n '))

print("=== BANHO 1 BOUNDING WALLS ===")
# Banho 1 box is [10.15, 3.18, 12.86, 4.81]
# North boundary: Z = 3.18 from X = 10.15 to 12.86
# South boundary: Z = 4.81 from X = 10.15 to 12.86
# West boundary: X = 10.15 from Z = 3.18 to 4.81
# East boundary: X = 12.86 from Z = 3.18 to 4.81
for w in data['walls']:
    wid = w['id']
    if any(k in wid for k in ['bath1', 'hall_to_bath', 'suite1_west']):
        print(f"Wall {wid}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']})")

print("\n=== LAVABO BOUNDING WALLS ===")
# Lavabo box is [8.70, 0.44, 9.95, 2.13]
# North boundary: Z = 0.44 from X = 8.70 to 9.95
# South boundary: Z = 2.13 from X = 8.70 to 9.95
# West boundary: X = 8.70 from Z = 0.44 to 2.13
# East boundary: X = 9.95 from Z = 0.44 to 2.13
for w in data['walls']:
    wid = w['id']
    if any(k in wid for k in ['lavabo', 'hall_recess']):
        print(f"Wall {wid}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']})")
