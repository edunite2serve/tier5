import json, time, urllib.request, urllib.parse, sys, os, html

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

unique_en_texts = list(dict.fromkeys(en_base.values()))
print(f"Total keys: {len(en_base)}, Unique texts: {len(unique_en_texts)}")

CACHE_FILE = "scripts/full_translations_cache.json"
cache = {}
if os.path.exists(CACHE_FILE):
    try:
        with open(CACHE_FILE) as f:
            cache = json.load(f)
    except:
        cache = {}

def translate_fast(text, target):
    if not text or not text.strip():
        return text
    url = f"https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl={target}&q=" + urllib.parse.quote(text)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"})
    try:
        with urllib.request.urlopen(req, timeout=5) as res:
            data = json.loads(res.read().decode("utf-8"))
            if isinstance(data, list) and len(data) > 0:
                return data[0]
            elif isinstance(data, str):
                return data
    except Exception as e:
        pass
    return None

TARGET_LANGS = {
    "ar": "ar",
    "tl": "tl",
    "bn": "bn",
    "ur": "ur",
    "mg": "mg",
    "om": "om",
    "rn": "rw", # Kinyarwanda/Kirundi close match for translation API
}

for lang_code, api_target in TARGET_LANGS.items():
    missing = [t for t in unique_en_texts if f"{lang_code}:{t}" not in cache]
    print(f"[{lang_code}] Missing: {len(missing)}")
    added = 0
    for i, t in enumerate(missing):
        # preserve brand name and placeholders
        if t in ["FARM STEW", "IMPACT360"]:
            cache[f"{lang_code}:{t}"] = t
            added += 1
            continue
        res = translate_fast(t, api_target)
        if res:
            cache[f"{lang_code}:{t}"] = html.unescape(res)
            added += 1
        if i % 30 == 0 and i > 0:
            print(f"  {lang_code}: {i}/{len(missing)}")
            with open(CACHE_FILE, "w") as f:
                json.dump(cache, f, ensure_ascii=False)
        time.sleep(0.04)

    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, ensure_ascii=False)
    print(f"[{lang_code}] Done! Added {added}.")

print("ALL TARGET LANGUAGES DONE!")
