import json, sys, os, time, re
import urllib.request, urllib.parse

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

LANG_MAP = {
    "mg": "mg",     # Malagasy
    "sw": "sw",     # Swahili
    "tl": "tl",     # Tagalog
    "es": "es",     # Español
    "fr": "fr",     # Français
    "pt": "pt",     # Português
    "ar": "ar",     # Arabic
    "bn": "bn",     # Bengali
    "ur": "ur",     # Urdu
    "om": "om",     # Oromo
}

CACHE_FILE = "scripts/full_translations_cache.json"
cache = {}
if os.path.exists(CACHE_FILE):
    try:
        with open(CACHE_FILE) as f:
            cache = json.load(f)
    except:
        cache = {}

def translate_text(text, target_lang):
    if not text or not text.strip():
        return ""
    if text in ["FARM STEW", "IMPACT360", "FARM STEW International", "PDF", "Word", "VSLA", "SODIS", "MUAC", "GPS"]:
        return text
    
    cache_key = f"{target_lang}:{text}"
    if cache_key in cache:
        return cache[cache_key]

    vars_found = re.findall(r"\{[a-zA-Z0-9_]+\}", text)
    temp_text = text
    for i, v in enumerate(vars_found):
        temp_text = temp_text.replace(v, f"__VAR_{i}__")

    try:
        url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl={target_lang}&dt=t&q=" + urllib.parse.quote(temp_text)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            res = "".join([part[0] for part in data[0] if part[0]])
            for i, v in enumerate(vars_found):
                res = re.sub(rf"__\s*VAR_{i}\s*__", v, res, flags=re.IGNORECASE)
            cache[cache_key] = res
            return res
    except Exception as e:
        print(f"Warn: {e} translating to {target_lang}")
        return text

for lang_code, google_code in LANG_MAP.items():
    print(f"Translating for {lang_code} (Google: {google_code})...")
    count = 0
    for k, text in en_base.items():
        ck = f"{google_code}:{text}"
        if ck not in cache:
            translate_text(text, google_code)
            count += 1
            if count % 50 == 0:
                print(f"  {count} translated...")
                with open(CACHE_FILE, "w") as f:
                    json.dump(cache, f, ensure_ascii=False)
                time.sleep(0.3)
    print(f"  Finished {lang_code}, total newly translated: {count}")

with open(CACHE_FILE, "w") as f:
    json.dump(cache, f, ensure_ascii=False, indent=2)

print("Translation cache updated successfully!")
