import json, re, sys, os, time
import urllib.request, urllib.parse

with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

print(f"Loaded {len(en_base)} base English strings")

# Quick test of free Google translate API
def translate_batch(texts, target_lang):
    results = []
    for t in texts:
        if not t or t.strip() == "":
            results.append("")
            continue
        try:
            url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl={target_lang}&dt=t&q=" + urllib.parse.quote(t)
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                translated = "".join([part[0] for part in data[0] if part[0]])
                results.append(translated)
        except Exception as e:
            print(f"err: {e} for {t[:20]}")
            results.append(t)
        time.sleep(0.05)
    return results

test = translate_batch(["Fight Hunger", "Save Lives", "Submit Proposal"], "sw")
print("Swahili test:", test)
