import json

with open('apartment_geometry.js', encoding='utf-8') as f:
    text = f.read().strip()
if text.startswith('window.APARTMENT_GEOMETRY ='):
    text = text[len('window.APARTMENT_GEOMETRY ='):].strip()
if text.endswith(';'):
    text = text[:-1].strip()
d = json.loads(text)
for w in d.get('walls', []):
    if any(k in w.get('id', '') for k in ['master', 'terrace', 'service', 'living', 'kitchen']):
        print(f"{w['id']}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']})")
