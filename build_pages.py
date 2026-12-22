"""Build the static edition with local synthetic samples. No dependencies."""
from pathlib import Path
import shutil
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "frontend"
PAGES = ("index.html", "architecture.html", "dashboard.html")


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = set()

    def handle_starttag(self, tag, attrs):
        if tag not in ("script", "link", "a"):
            return
        url = urlsplit(dict(attrs).get("src" if tag == "script" else "href", ""))
        if url.scheme or url.netloc or url.path in ("", "./"):
            return
        path = Path(url.path)
        if path.is_absolute() or ".." in path.parts or not (SRC / path).is_file():
            raise ValueError(f"Invalid Pages asset: {url.path}")
        self.files.add(path)


def build(out):
    assets = Assets()
    for page in PAGES:
        assets.feed((SRC / page).read_text(encoding="utf8"))
    out.mkdir(parents=True, exist_ok=True)
    for path in sorted(assets.files | set(map(Path, PAGES))):
        dest = out / path
        dest.parent.mkdir(parents=True, exist_ok=True)
        if path.name == "dashboard.html":
            body = (SRC / path).read_text(encoding="utf8")
            if body.count('data-sampling="api"') != 1:
                raise ValueError("Expected one dashboard sampling mode")
            dest.write_text(body.replace('data-sampling="api"', 'data-sampling="local"'), encoding="utf8")
        else:
            shutil.copyfile(SRC / path, dest)
        print(path)


if __name__ == "__main__":
    build(ROOT / "dist")

