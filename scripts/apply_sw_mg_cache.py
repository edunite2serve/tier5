import json

cache = json.load(open("scripts/full_translations_cache.json"))
with open("src/lib/i18n/en-base.json") as f:
    en_base = json.load(f)

for lang in ["sw", "mg"]:
    file_path = f"src/lib/i18n/{lang}.ts"
    lines = open(file_path).readlines()
    # Read existing dict by evaluating or parsing
    # Or write a clean TS file
    out = [f"// FARM STEW IMPACT360 — {lang} dictionary\n", 'import type { Dict } from "./types";\n\n', f"export const {lang}: Dict = {{\n"]
    for k, en_val in en_base.items():
        ck = f"{lang}:{en_val}"
        trans = cache.get(ck)
        if not trans or not trans.strip():
            # keep existing if possible, or fallback
            trans = en_val
        # Escape string for TS
        escaped = trans.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
        out.append(f'  "{k}": "{escaped}",\n')
    out.append("};\n")
    with open(file_path, "w") as f:
        f.writelines(out)
    print(f"Updated {file_path}")
