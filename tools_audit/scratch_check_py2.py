with open('build_perfect_master_geometry.py', encoding='utf-8') as f:
    text = f.read()
for kw in ['terraco', 'terrace', 'gourmet', 'fix_gourmet']:
    print(f'=== KW: {kw} ===')
    for line in text.splitlines():
        if kw in line.lower():
            print(line[:90])
