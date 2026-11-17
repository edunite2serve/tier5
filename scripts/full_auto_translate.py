import json, time, urllib.request, urllib.parse, sys, os, re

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

def clean_html(text):
    # temporarily replace html tags
    tags = re.findall(r'<[^>]+>', text)
    clean = re.sub(r'<[^>]+>', '___TAG___', text)
    return clean, tags

def restore_html(translated, tags):
    for tag in tags:
        translated = translated.replace('___TAG___', tag, 1)
    return translated

def fetch_mymemory(text, target):
    if not text or not text.strip():
        return text
    clean_txt, tags = clean_html(text)
    q = urllib.parse.quote(clean_txt[:450])
    url = f"https://api.mymemory.translated.net/get?q={q}&langpair=en|{target}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    try:
        with urllib.request.urlopen(req, timeout=6) as res:
            data = json.loads(res.read().decode("utf-8"))
            val = data.get("responseData", {}).get("translatedText")
            if val and "MYMEMORY WARNING" not in val and not val.startswith("QUERY LENGTH"):
                # unescape html entities like &#39;
                import html
                val = html.unescape(val)
                return restore_html(val, tags)
    except Exception as e:
        pass
    return None

TARGET_LANGS = ["ar", "tl", "bn", "ur", "mg", "om", "rn"]

for lang in TARGET_LANGS:
    missing = [t for t in unique_en_texts if f"{lang}:{t}" not in cache]
    print(f"[{lang}] Missing from cache: {len(missing)} texts")
    count = 0
    for t in missing:
        # short strings or numbers
        if len(t.strip()) <= 2 and t.strip().isdigit():
            cache[f"{lang}:{t}"] = t
            continue
        trans = fetch_mymemory(t, lang)
        if trans:
            cache[f"{lang}:{t}"] = trans
            count += 1
        time.sleep(0.08)
        if count % 25 == 0 and count > 0:
            with open(CACHE_FILE, "w") as f:
                json.dump(cache, f, ensure_ascii=False)
            print(f"[{lang}] Progress: {count}/{len(missing)}")
    
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, ensure_ascii=False)
    print(f"[{lang}] Finished! Saved {count} new translations.")

print("All translations fetched!")
