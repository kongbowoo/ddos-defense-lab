from pathlib import Path
import os
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
OUT = ROOT / "docs" / "screenshots"
BASE = "http://127.0.0.1:8765"

subprocess.run([sys.executable, "build_pages.py"], cwd=ROOT, check=True)
server = subprocess.Popen(
    [sys.executable, "-m", "http.server", "8765", "--directory", str(DIST)],
    cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
)
try:
    for _ in range(40):
        try:
            import urllib.request
            urllib.request.urlopen(BASE, timeout=1)
            break
        except Exception:
            time.sleep(0.5)
    else:
        raise RuntimeError("Static preview server did not start")

    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        pages = [
            ("classroom", "/", "desktop", 1440, 1000),
            ("classroom", "/", "mobile", 390, 844),
            ("architecture", "/architecture.html", "desktop", 1440, 1000),
            ("architecture", "/architecture.html", "mobile", 390, 844),
            ("report", "/dashboard.html", "desktop", 1440, 1000),
            ("report", "/dashboard.html", "mobile", 390, 844),
        ]
        for name, route, device, width, height in pages:
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.goto(BASE + route, wait_until="networkidle", timeout=45000)
            page.wait_for_timeout(1800)
            page.screenshot(path=str(OUT / f"{name}-{device}.png"), full_page=True, animations="disabled")
            page.close()
        browser.close()
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()
