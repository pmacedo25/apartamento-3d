import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path('.').resolve()
with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True, args=['--use-gl=swiftshader', '--enable-webgl'])
    page = browser.new_page()
    page.goto((root / 'index.html').as_uri())
    page.wait_for_timeout(2500)
    doors = page.evaluate('() => interactiveDoors.map(d => ({ id: d.id, label: d.label, isOpen: d.isOpen }))')
    print('INTERACTIVE DOORS:', len(doors))
    for d in doors:
        print(' -', d)
    browser.close()
