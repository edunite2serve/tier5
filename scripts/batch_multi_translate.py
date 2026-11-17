import json, time, urllib.request, urllib.parse, sys, os, html
from concurrent.futures import ThreadPoolExecutor

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

unique_en_texts = list(dict.fromkeys(en_base.values()))

CACHE_FILE = "scripts/full_translations_cache.json"
cache = {}
if os.path.exists(CACHE_FILE):
    try:
        with open(CACHE_FILE) as f:
            cache = json.load(f)
    except:
        cache = {}

def translate_one(item):
    lang_code, api_target, text = item
    if f"{lang_code}:{text}" in cache:
        return lang_code, text, cache[f"{lang_code}:{text}"]
    if text in ["FARM STEW", "IMPACT360", "+265 999 000 000", "+265 991 22 33 44", "e.g. FS-MW-2026-001"]:
        return lang_code, text, text
    url = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=" + api_target + "&q=" + urllib.parse.quote(text[:500])
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"})
    try:
        with urllib.request.urlopen(req, timeout=4) as res:
            data = json.loads(res.read().decode("utf-8"))
            val = data[0] if isinstance(data, list) and len(data) > 0 else (data if isinstance(data, str) else None)
            if val:
                return lang_code, text, html.unescape(val)
    except:
        pass
    return lang_code, text, None

TARGET_LANGS = {
    "ar": "ar",
    "tl": "tl",
    "bn": "bn",
    "ur": "ur",
    "mg": "mg",
    "om": "om",
    "rn": "rw"
}

items = []
for lang_code, api_target in TARGET_LANGS.items():
    for t in unique_en_texts:
        if f"{lang_code}:{t}" not in cache:
            items.append((lang_code, api_target, t))

print(f"Total items to translate: {len(items)}")

with ThreadPoolExecutor(max_workers=16) as executor:
    results = executor.map(translate_one, items)
    for lang_code, text, trans in results:
        if trans:
            cache[f"{lang_code}:{text}"] = trans

with open(CACHE_FILE, "w") as f:
    json.dump(cache, f, ensure_ascii=False)

print("Done! Total in cache:", len(cache))
