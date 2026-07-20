from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "logo.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"


def save_png(image: Image.Image, path: Path, size: tuple[int, int]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.resize(size, Image.Resampling.LANCZOS).save(path, optimize=True)


logo = Image.open(SOURCE).convert("RGB")
(ROOT / "public").mkdir(exist_ok=True)
logo.save(ROOT / "public" / "logo.png", optimize=True)
save_png(logo, ROOT / "public" / "icon-192.png", (192, 192))
save_png(logo, ROOT / "public" / "icon-512.png", (512, 512))

launcher_sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for density, size in launcher_sizes.items():
    folder = RES / f"mipmap-{density}"
    save_png(logo, folder / "ic_launcher.png", (size, size))
    save_png(logo, folder / "ic_launcher_round.png", (size, size))
    save_png(logo, folder / "ic_launcher_foreground.png", (size, size))
    Image.new("RGB", (size, size), "black").save(folder / "ic_launcher_background.png", optimize=True)

# Preserve each Capacitor splash canvas and center the definitive mark within it.
for splash in RES.glob("drawable*/splash.png"):
    with Image.open(splash) as current:
        width, height = current.size
    canvas = Image.new("RGB", (width, height), "black")
    mark_size = max(1, round(min(width, height) * 0.82))
    mark = logo.resize((mark_size, mark_size), Image.Resampling.LANCZOS)
    canvas.paste(mark, ((width - mark_size) // 2, (height - mark_size) // 2))
    canvas.save(splash, optimize=True)

print("Logo assets generated from", SOURCE)
