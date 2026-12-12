import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    data = json.loads(f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n '))

print("Walls touching Z between 3.0 and 3.3:")
for w in data['walls']:
    if any(3.0 <= z <= 3.3 for z in [w['z1'], w['z2']]):
        print(f"'{w['id']}': ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']}) thick={w['thick']} type={w['type']}")
