import json

with open('apartment_geometry.js', 'r', encoding='utf-8') as f:
    data = json.loads(f.read().replace('window.APARTMENT_GEOMETRY = ', '').rstrip(';\n '))

for w in data['walls']:
    wid = w['id']
    if any(k in wid for k in ['bath1', 'lavabo', 'hall']):
        print(f"{wid:30s}: ({w['x1']:5.2f}, {w['z1']:5.2f}) -> ({w['x2']:5.2f}, {w['z2']:5.2f}) len={((w['x2']-w['x1'])**2 + (w['z2']-w['z1'])**2)**0.5:.2f}m")
