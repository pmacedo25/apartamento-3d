import pathlib, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).parent.resolve()
target_url = (root / "index.html").as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True, args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    
    page.goto(target_url)
    page.wait_for_timeout(3000)
    
    # 1. Banho Master looking at Double Vanity (West)
    page.evaluate("""() => {
        teleportTo('banho_master');
        player.pos.set(5.2, player.height, 9.1);
        player.rotY = Math.PI / 2; // Look West at vanity
        player.pitch = -0.15;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_banho_master_double_vanity.png"))

    # 2. Banho Master looking at Shower Box (South)
    page.evaluate("""() => {
        player.pos.set(4.9, player.height, 9.0);
        player.rotY = Math.PI; // Look South
        player.pitch = -0.15;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_banho_master_shower.png"))

    # 3. Banho 2 looking at Vanity & Toilet (West)
    page.evaluate("""() => {
        teleportTo('banho2');
        player.pos.set(6.8, player.height, 9.0);
        player.rotY = Math.PI / 2; // Look West at vanity & toilet
        player.pitch = -0.15;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_banho2_vanity_toilet.png"))

    # 4. Banho 2 looking at Entry Door (North)
    page.evaluate("""() => {
        player.pos.set(6.5, player.height, 9.5);
        player.rotY = 0.0; // Look North at entry door
        player.pitch = 0.0;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_banho2_north_door.png"))

    # 5. Suíte 2 looking at the solid dividing wall with Banho 2 (West)
    page.evaluate("""() => {
        teleportTo('suite2');
        player.pos.set(8.2, player.height, 9.5);
        player.rotY = Math.PI / 2; // Look West at dividing wall with Banho 2
        player.pitch = 0.0;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_suite2_solid_wall.png"))

    print("Errors:", errors)
    browser.close()

sys.exit(1 if errors else 0)
