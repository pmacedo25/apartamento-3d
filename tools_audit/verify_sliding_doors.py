import asyncio
import os
from playwright.async_api import async_playwright

async def verify_sliding_doors():
    file_path = os.path.abspath('index.html').replace('\\', '/')
    url = f'file:///{file_path}'
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('console', lambda msg: print(f"[CONSOLE {msg.type}] {msg.text}"))
        
        await page.goto(url)
        await page.wait_for_timeout(2000)
        
        # Check interactive doors count and names
        doors_info = await page.evaluate('''() => {
            return window.interactiveDoors.map(d => ({
                id: d.id,
                label: d.label,
                type: d.type || 'swing',
                isOpen: d.isOpen
            }));
        }''')
        print(f"Interactive doors loaded ({len(doors_info)}):")
        for d in doors_info:
            print(f" - {d['label']} ({d['type']}, open={d['isOpen']})")
            
        # 1. Capture Varanda Gourmet sliding glass door from Living
        await page.evaluate('''() => {
            window.camera.position.set(2.8, 1.4, 4.5);
            window.orbitControls.target.set(4.7, 1.2, 4.5);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_sliding_varanda_closed.png')
        print("Captured verify_sliding_varanda_closed.png")
        
        # Test opening the Varanda Gourmet door
        await page.evaluate('''() => {
            const door = window.interactiveDoors.find(d => d.type === 'sliding_telescopic');
            if (door) window.toggleDoor(door);
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_sliding_varanda_opened.png')
        print("Captured verify_sliding_varanda_opened.png")

        # 2. Capture Suite 1 sliding door to Varanda Técnica
        await page.evaluate('''() => {
            window.camera.position.set(11.5, 1.4, 6.2);
            window.orbitControls.target.set(11.5, 1.2, 7.65);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_sliding_suite1_closed.png')
        print("Captured verify_sliding_suite1_closed.png")
        
        # Test opening Suite 1 sliding door
        await page.evaluate('''() => {
            const door = window.interactiveDoors.find(d => d.type === 'sliding_2f');
            if (door) window.toggleDoor(door);
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_sliding_suite1_opened.png')
        print("Captured verify_sliding_suite1_opened.png")
        
        print("Page JS Errors:", errors)
        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_sliding_doors())
