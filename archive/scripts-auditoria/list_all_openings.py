import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    text = f.read()

prefix = 'window.APARTMENT_GEOMETRY = '
if text.startswith(prefix):
    text = text[len(prefix):]
text = text.rstrip(';\n ')

data = json.loads(text)
print(f"Total walls: {len(data['walls'])}")
for w in data['walls']:
    for op in w.get('openings', []):
        print(f"Wall '{w['id']}': {op.get('label', op.get('type'))} (type={op.get('type')}, start={op.get('start')}, w={op.get('width')})")
