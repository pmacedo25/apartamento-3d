with open('apartment_geometry.js', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if 'APARTMENT' in line:
            print(f'{i+1}: {line.strip()[:80]}')
