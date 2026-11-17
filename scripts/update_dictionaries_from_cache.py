import json, os

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

cache = {}
if os.path.exists("scripts/full_translations_cache.json"):
    cache = json.load(open("scripts/full_translations_cache.json"))

print(f"Total entries in cache: {len(cache)}")
for l in ["sw", "mg"]:
    count = sum(1 for k in cache if k.startswith(l + ":"))
    print(f"  {l}: {count}")
