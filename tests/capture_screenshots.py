from pathlib import Path
import subprocess
import sys
import time
import urllib.request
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
            urllib.request.urlopen(BASE, timeout=1)
            break
        except Exception:
            time.sleep(0.5)
    else:
        raise RuntimeError("Static preview server did not start")

    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*-mobile.png"):
        old.unlink()
    for old in OUT.glob("*-desktop.png"):
        old.unlink()

    pages = [
        ("classroom", "/", "zh", 1440, 1000),
        ("classroom", "/", "en", 1440, 1000),
        ("architecture", "/architecture.html", "zh", 1440, 1000),
        ("architecture", "/architecture.html", "en", 1440, 1000),
        ("report", "/dashboard.html", "zh", 1440, 1000),
        ("report", "/dashboard.html", "en", 1440, 1000),
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        for name, route, language, width, height in pages:
            page = browser.new_page(
                viewport={"width": width, "height": height},
                device_scale_factor=1,
                locale="en-US" if language == "en" else "zh-CN",
            )
            url = BASE + route + ("#en" if name == "architecture" and language == "en" else "")
            page.goto(url, wait_until="networkidle", timeout=45000)
            page.wait_for_timeout(500)
            if name != "architecture" and language == "en":
                page.locator("#lang").click()
            expected = "en" if language == "en" else "zh-CN"
            page.wait_for_function("(expected) => document.documentElement.lang === expected", arg=expected, timeout=10000)
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(1400)
            page.screenshot(
                path=str(OUT / f"{name}-{language}-desktop.png"),
                full_page=True,
                animations="disabled",
            )
            page.close()
        browser.close()
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()
