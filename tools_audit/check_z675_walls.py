import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    text = f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n ')
data = json.loads(text)

for w in data['walls']:
    z_vals = [w['z1'], w['z2']]
    if any(6.50 <= z <= 6.85 for z in z_vals):
        print(f"ID: {w['id']:30s} ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']}) thick={w['thick']} type={w['type']}")
