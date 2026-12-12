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
    
    # 1. Teleport to Terraco and look north at Bancada & Churrasqueira
    page.evaluate("""() => {
        teleportTo('terraco');
        player.pos.set(2.5, player.height, 5.0);
        player.rotY = 0; // Look North
        player.pitch = -0.15;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot1_terraco_north.png"))
    
    # 2. Look east at the 3-panel sliding glass door
    page.evaluate("""() => {
        player.pos.set(2.5, player.height, 4.5);
        player.rotY = -Math.PI / 2; // Look East
        player.pitch = 0.0;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot2_terraco_east_sliding_door.png"))
    
    # 3. Look west at the glass railing & exterior
    page.evaluate("""() => {
        player.pos.set(2.5, player.height, 4.5);
        player.rotY = Math.PI / 2; // Look West
        player.pitch = -0.1;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot3_terraco_west_railing.png"))

    # 4. Teleport to Living and look west towards Terraco
    page.evaluate("""() => {
        teleportTo('sala');
        player.pos.set(6.5, player.height, 4.5);
        player.rotY = Math.PI / 2; // Look West towards Terraco
        player.pitch = 0.0;
        camera.position.copy(player.pos).add(apartmentGroup.position);
        updateCameraRotation();
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot4_living_to_terrace.png"))

    # 5. Switch to Orbit view focused directly on Terraco Gourmet
    page.evaluate("""() => {
        setMode('orbit');
        camera.position.set(-2.0, 8.0, 9.0);
        camera.lookAt(2.5, 1.0, 4.5);
        if (orbitControls) {
            orbitControls.target.set(2.5, 1.0, 4.5);
            orbitControls.update();
        }
    }""")
    page.wait_for_timeout(1000)
    page.screenshot(path=str(root / "shot5_orbit_terrace.png"))

    print("Errors:", errors)
    browser.close()

sys.exit(1 if errors else 0)
