"""Cache existing illustrative photo sources in the static release directory."""
import argparse
import concurrent.futures
import json
import pathlib
import re
import urllib.request
import urllib.error

MAX_BYTES = 2 * 1024 * 1024

def photo_ids(html):
    match = re.search(r"const PRODUCTS=(\[[^\n]+\]);", html)
    if not match:
        raise ValueError("Product catalog not found")
    return sorted({p["photo"] for p in json.loads(match[1])
                   if re.fullmatch(r"photo-[\w-]+", p.get("photo", ""))})

def valid_webp(data):
    return (len(data) >= 20 and len(data) <= MAX_BYTES
            and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
            and int.from_bytes(data[4:8], "little") + 8 == len(data)
            and data[12:16] in (b"VP8 ", b"VP8L", b"VP8X"))

def cache_photo(photo, folder):
    target = folder / (photo + ".webp")
    try:
        if target.is_file() and target.stat().st_size <= MAX_BYTES and valid_webp(target.read_bytes()):
            return photo, "cached"
        url = "https://images.unsplash.com/" + photo + "?fit=crop&w=900&q=80&fm=webp"
        req = urllib.request.Request(url, headers={"User-Agent": "MajalisPreview/1.0", "Accept": "image/webp"})
        with urllib.request.urlopen(req, timeout=12) as response:
            data = response.read(MAX_BYTES + 1)
        if not valid_webp(data):
            raise ValueError("invalid or oversized WebP")
        temp = target.with_suffix(".tmp")
        temp.write_bytes(data)
        temp.replace(target)
        return photo, "downloaded"
    except (OSError, ValueError, urllib.error.URLError) as error:
        return photo, "unavailable: " + str(error)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("store", type=pathlib.Path)
    args = parser.parse_args()
    folder = args.store / "assets" / "photos"
    folder.mkdir(parents=True, exist_ok=True)
    ids = photo_ids((args.store / "index.html").read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = dict(pool.map(lambda photo: cache_photo(photo, folder), ids))
    available = {p: "./assets/photos/" + p + ".webp" for p, result in results.items()
                 if result in ("cached", "downloaded")}
    (folder / "manifest.js").write_text("window.MAJALIS_CACHED_PHOTOS=Object.freeze("
                                        + json.dumps(available) + ");\n", encoding="utf-8")
    print(json.dumps(results, ensure_ascii=False, indent=2))
    print(f"Local photo sources: {len(available)}/{len(ids)}")

if __name__ == "__main__":
    main()
