import json, urllib.request, urllib.parse, time, os, concurrent.futures

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

# Unique values that need translation
unique_texts = list(set([v for v in en_base.values() if v and v.strip()]))
print(f"Total unique texts to translate: {len(unique_texts)}")

CACHE_FILE = "scripts/full_translations_cache.json"
cache = {}
if os.path.exists(CACHE_FILE):
    try:
        with open(CACHE_FILE) as f:
            cache = json.load(f)
    except:
        cache = {}

print(f"Existing cached entries: {len(cache)}")

def fetch_one(pair):
    lang, text = pair
    ck = f"{lang}:{text}"
    if ck in cache:
        return ck, cache[ck]
    if text in ["FARM STEW", "IMPACT360", "FARM STEW International", "PDF", "Word", "VSLA", "SODIS", "MUAC", "GPS"]:
        return ck, text
    try:
        url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl={lang}&dt=t&q=" + urllib.parse.quote(text)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            res = "".join([part[0] for part in data[0] if part[0]])
            return ck, res
    except Exception as e:
        return ck, text

# We need: sw (Swahili), tl (Tagalog), mg (Malagasy), om (Oromo), ar (Arabic), bn (Bengali), ur (Urdu)
TARGET_LANGS = ["sw", "tl", "mg", "om", "ar", "bn", "ur"]

for target in TARGET_LANGS:
    needed = [(target, t) for t in unique_texts if f"{target}:{t}" not in cache]
    print(f"Translating for {target}: {len(needed)} items needed")
    if not needed:
        continue
    # Run with small threadpool
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        results = list(ex.map(fetch_one, needed))
        for ck, val in results:
            cache[ck] = val
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, ensure_ascii=False)
    print(f"Done {target}. Total cache size: {len(cache)}")
    time.sleep(1)

print("Batch translation complete!")
