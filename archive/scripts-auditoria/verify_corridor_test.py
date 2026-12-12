import asyncio
import os
from playwright.async_api import async_playwright

async def verify_corridor_door():
    file_path = os.path.abspath('index.html').replace('\\', '/')
    url = f'file:///{file_path}'
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        
        await page.goto(url)
        await page.wait_for_timeout(2000)
        
        doors_info = await page.evaluate('''() => {
            return window.interactiveDoors.map(d => ({
                id: d.id,
                label: d.label,
                type: d.type || 'swing',
                isOpen: d.isOpen
            }));
        }''')
        print(f"Interactive doors ({len(doors_info)}):")
        for d in doors_info:
            print(f" - {d['label']} ({d['type']}, open={d['isOpen']})")
            
        # 1. View from Living looking at the new door to the corridor
        # Door is around X = 8.8, Z = 6.75
        # Camera in Living at X = 8.5, Z = 4.8, looking towards (8.8, 1.2, 6.75)
        await page.evaluate('''() => {
            window.camera.position.set(8.5, 1.5, 4.8);
            window.orbitControls.target.set(8.8, 1.2, 6.75);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_corridor_door_closed.png')
        print("Captured verify_corridor_door_closed.png")
        
        # 2. Open the door to the bedrooms
        await page.evaluate('''() => {
            const door = window.interactiveDoors.find(d => d.label === 'Porta Acesso Quartos');
            if (door) window.toggleDoor(door);
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_corridor_door_opened.png')
        print("Captured verify_corridor_door_opened.png")

        # 3. View from inside the corridor looking back to the living
        await page.evaluate('''() => {
            window.camera.position.set(8.7, 1.5, 7.5);
            window.orbitControls.target.set(8.7, 1.2, 6.75);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_corridor_from_inside.png')
        print("Captured verify_corridor_from_inside.png")
        
        print("JS Errors:", errors)
        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_corridor_door())
