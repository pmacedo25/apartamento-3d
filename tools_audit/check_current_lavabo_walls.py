import json

with open('apartment_geometry.js', encoding='utf-8') as f:
    text = f.read().strip()
if text.startswith('window.APARTMENT_GEOMETRY ='):
    text = text[len('window.APARTMENT_GEOMETRY ='):].strip()
if text.endswith(';'):
    text = text[:-1].strip()
d = json.loads(text)

print("=== CURRENT WALLS IN ZONE (X: 4.5 to 10.5, Z: 0.0 to 3.5) ===")
for i, w in enumerate(d.get('walls', [])):
    x_mid = (w['x1'] + w['x2']) / 2
    z_mid = (w['z1'] + w['z2']) / 2
    if 4.5 <= x_mid <= 10.5 and 0.0 <= z_mid <= 3.5:
        print(f"Wall {i} ({w.get('id')}): ({w['x1']:.2f}, {w['z1']:.2f}) -> ({w['x2']:.2f}, {w['z2']:.2f}) h={w.get('height')} t={w.get('thick')} type={w.get('type')}")
        if w.get('openings'):
            for op in w['openings']:
                print(f"   Opening: {op}")

print("\n=== CURRENT DOORS IN THIS ZONE ===")
for d_item in d.get('doors', []):
    if 4.5 <= d_item.get('x', -99) <= 10.5 and 0.0 <= d_item.get('z', -99) <= 3.5:
        print(d_item)

print("\n=== CURRENT FIXTURES IN LAVABO ===")
for fix in d.get('fixtures', []):
    if fix.get('room') == 'Lavabo':
        print(fix)
