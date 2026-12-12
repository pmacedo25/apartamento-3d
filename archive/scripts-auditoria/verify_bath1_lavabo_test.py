import asyncio
import os
from playwright.async_api import async_playwright

async def verify_bath1_and_lavabo():
    file_path = os.path.abspath('index.html').replace('\\', '/')
    url = f'file:///{file_path}'
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        
        await page.goto(url)
        await page.wait_for_timeout(2000)
        
        # 1. View inside Lavabo showing full enclosure (facing east wall and south door)
        await page.evaluate('''() => {
            window.camera.position.set(9.0, 1.5, 1.0);
            window.orbitControls.target.set(9.8, 1.2, 1.8);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_lavabo_closure.png')
        print("Captured verify_lavabo_closure.png")
        
        # 2. View from Hall Social looking at Lavabo east wall and Banho 1 north wall
        await page.evaluate('''() => {
            window.camera.position.set(10.8, 1.5, 2.0);
            window.orbitControls.target.set(10.5, 1.2, 2.8);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_hall_walls.png')
        print("Captured verify_hall_walls.png")

        # 3. View inside Banho 1 (Suíte 1) showing full enclosure (north, west, east, south)
        await page.evaluate('''() => {
            window.camera.position.set(11.5, 1.5, 4.4);
            window.orbitControls.target.set(11.2, 1.2, 3.3);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_bath1_closure.png')
        print("Captured verify_bath1_closure.png")
        
        print("JS Errors:", errors)
        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_bath1_and_lavabo())
