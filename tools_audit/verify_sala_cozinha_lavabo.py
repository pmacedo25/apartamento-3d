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
    
    # 1. Living looking north at Cozinha wall + Lavabo wall
    page.evaluate("""() => {
        teleportTo('sala');
        player.pos.set(7.5, player.height, 4.0);
        player.rotY = 0; // Look North
        player.pitch = -0.1;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_living_to_cozinha_lavabo.png"))
    
    # 2. Cozinha looking south at the passage to Living
    page.evaluate("""() => {
        teleportTo('cozinha');
        player.pos.set(7.5, player.height, 1.2);
        player.rotY = Math.PI; // Look South
        player.pitch = -0.1;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_cozinha_to_living.png"))
    
    # 3. Inside Lavabo looking at toilet & vanity
    page.evaluate("""() => {
        teleportTo('lavabo');
        player.pos.set(9.2, player.height, 1.8);
        player.rotY = 0.0; // Look North
        player.pitch = -0.2;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_inside_lavabo.png"))

    # 4. Orbit view focused on Cozinha/Lavabo/Living
    page.evaluate("""() => {
        setMode('orbit');
        camera.position.set(7.5, 6.0, 6.0);
        camera.lookAt(7.5, 1.0, 1.8);
        if (orbitControls) {
            orbitControls.target.set(7.5, 1.0, 1.8);
            orbitControls.update();
        }
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot_orbit_cozinha_lavabo.png"))

    print("Errors:", errors)
    browser.close()

sys.exit(1 if errors else 0)
