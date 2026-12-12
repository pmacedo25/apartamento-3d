import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    text = f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n ')
data = json.loads(text)

print("=== ROOMS: LAVABO AND BANHO 1 ===")
for r in data['rooms']:
    if r['id'] in ['lavabo', 'banho1', 'suite1', 'hall']:
        print(f"Room {r['id']}: box={r['box']}")

print("\n=== WALLS AROUND LAVABO (X ~ 8.7 to 10.5, Z ~ 0.4 to 3.5) ===")
for w in data['walls']:
    # Check if wall is near Lavabo
    xs = [w['x1'], w['x2']]
    zs = [w['z1'], w['z2']]
    if any(8.5 <= x <= 10.5 for x in xs) and any(0.3 <= z <= 3.5 for z in zs):
        print(f"Wall {w['id']}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']}) thick={w['thick']} type={w['type']} openings={len(w.get('openings', []))}")

print("\n=== WALLS AROUND BANHO 1 (X ~ 10.0 to 13.0, Z ~ 3.0 to 5.2) ===")
for w in data['walls']:
    xs = [w['x1'], w['x2']]
    zs = [w['z1'], w['z2']]
    if any(9.8 <= x <= 13.0 for x in xs) and any(3.0 <= z <= 5.2 for z in zs):
        print(f"Wall {w['id']}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']}) thick={w['thick']} type={w['type']} openings={len(w.get('openings', []))}")
