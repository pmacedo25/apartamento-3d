import json
with open('apartment_geometry.js', encoding='utf-8') as f:
    text = f.read().strip()
if text.startswith('window.APARTMENT_GEOMETRY ='):
    text = text[len('window.APARTMENT_GEOMETRY ='):].strip()
if text.endswith(';'):
    text = text[:-1].strip()
d = json.loads(text)
print('TOTAL WALLS:', len(d.get('walls', [])))
for i, w in enumerate(d.get('walls', [])):
    if ((-0.5 <= w['x1'] <= 5.5 and 1.5 <= w['z1'] <= 7.5) or (-0.5 <= w['x2'] <= 5.5 and 1.5 <= w['z2'] <= 7.5)):
        print(f'{i}: {json.dumps(w)}')
