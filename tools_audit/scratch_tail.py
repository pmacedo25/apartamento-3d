with open('apartment_geometry.js', encoding='utf-8') as f:
    lines = f.readlines()
for i, line in enumerate(lines[-30:], len(lines)-29):
    print(f'{i}: {line.strip()[:80]}')
