import asyncio
import os
from playwright.async_api import async_playwright

async def verify_service_railing():
    file_path = os.path.abspath('index.html').replace('\\', '/')
    url = f'file:///{file_path}'
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 800})
        
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        
        await page.goto(url)
        await page.wait_for_timeout(2000)
        
        # 1. View looking at Área de Serviço from outside looking into north facade railing
        await page.evaluate('''() => {
            window.camera.position.set(2.35, 2.0, -1.8);
            window.orbitControls.target.set(2.35, 1.0, 1.2);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_service_railing_exterior.png')
        print("Captured verify_service_railing_exterior.png")
        
        # 2. View from inside Área de Serviço looking towards the north balcony railing
        await page.evaluate('''() => {
            window.camera.position.set(2.35, 1.5, 1.8);
            window.orbitControls.target.set(2.35, 1.0, 0.44);
            window.orbitControls.update();
        }''')
        await page.wait_for_timeout(1000)
        await page.screenshot(path='verify_service_railing_interior.png')
        print("Captured verify_service_railing_interior.png")
        
        print("JS Errors:", errors)
        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_service_railing())
