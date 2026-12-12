with open('app.js', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if any(k in line.lower() for k in ['railing', 'esquadria', 'guarda-corpo', 'glassmaterial', 'sliding', 'churrasqu']):
            print(f'{i+1}: {line.strip()[:90]}')
