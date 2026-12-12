import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    text = f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n ')
data = json.loads(text)

# Check all walls around X in [8.5, 13.0], Z in [0.0, 5.0]
print("All walls in this quadrant:")
for w in data['walls']:
    xs = [w['x1'], w['x2']]
    zs = [w['z1'], w['z2']]
    if any(x >= 8.5 for x in xs) and any(z <= 5.0 for z in zs):
        print(f"'{w['id']}': ({w['x1']:.2f}, {w['z1']:.2f}) -> ({w['x2']:.2f}, {w['z2']:.2f}) thick={w['thick']} type={w['type']}")
        for op in w.get('openings', []):
            print(f"    Opening: {op.get('label', op.get('type'))} start={op.get('start')} w={op.get('width')}")
