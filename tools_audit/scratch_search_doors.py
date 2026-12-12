with open('app.js', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if 'interactiveDoors' in line:
            print(f'{i+1}: {line.strip()[:80]}')
