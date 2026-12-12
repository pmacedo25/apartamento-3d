with open('apartment_geometry.js', encoding='utf-8') as f:
    lines = f.readlines()
for i, line in enumerate(lines):
    if any(k in line for k in ['terraco', 'terrace', 'gourmet']):
        print(f'{i+1}: {line.strip()[:80]}')
