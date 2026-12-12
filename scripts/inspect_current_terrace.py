import re
import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    text = f.read()

json_str = text.strip()
if json_str.startswith('window.APARTMENT_GEOMETRY ='):
    json_str = json_str[len('window.APARTMENT_GEOMETRY ='):].strip()
if json_str.endswith(';'):
    json_str = json_str[:-1].strip()

data = json.loads(json_str)

print('=== ROOMS ===')
for r in data.get('rooms', []):
    if 'terraco' in r['id']:
        print(json.dumps(r, indent=2))

print('\n=== WALLS around terrace ===')
for w in data.get('walls', []):
    if ((-0.5 <= w['x1'] <= 5.5 and 1.5 <= w['z1'] <= 7.5) or (-0.5 <= w['x2'] <= 5.5 and 1.5 <= w['z2'] <= 7.5)):
        print(f"{w.get('name','wall')}: ({w['x1']}, {w['z1']}) -> ({w['x2']}, {w['z2']}) h={w.get('height', 2.7)} t={w.get('thickness', 0.15)} railing={w.get('is_railing', False)}")

print('\n=== PILLARS ===')
for p in data.get('pillars', []):
    if -0.5 <= p['x'] <= 5.5 and 1.5 <= p['z'] <= 7.5:
        print(json.dumps(p, indent=2))

print('\n=== SHAFTS ===')
for s in data.get('shafts', []):
    if -0.5 <= s['x'] <= 5.5 and 1.5 <= s['z'] <= 7.5:
        print(json.dumps(s, indent=2))

print('\n=== FIXTURES ===')
for fix in data.get('fixtures', []):
    if 'terraco' in fix.get('room', '').lower() or 'gourmet' in fix.get('name', '').lower() or (-0.5 <= fix.get('x', -99) <= 5.5 and 1.5 <= fix.get('z', -99) <= 7.5):
        print(json.dumps(fix, indent=2))

print('\n=== DOORS ===')
for d in data.get('doors', []):
    if 'terraco' in d.get('label', '').lower() or 'gourmet' in d.get('label', '').lower() or (-0.5 <= d['x'] <= 5.5 and 1.5 <= d['z'] <= 7.5):
        print(json.dumps(d, indent=2))
