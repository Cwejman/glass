# The brief, brief.md, as the patches author/rewrite.ts takes, written in three steps, since
# each step names what the one before brought in:
#   1. Session 35, its first paragraph, brought in under Sessions;
#   2. its matters, each brought in under it, written last first, since each comes first;
#   3. Sessions' flow again, Session 35 placed as a face first, above Session 34.
# Usage: python3 patches.py <step> [the id of Session 35] [Sessions' flow, as its ids, comma-joined]
import json, os, re, sys

here = os.path.dirname(__file__)
sessions = "1M8E3RXDGRWN001"
text = open(os.path.join(here, "brief.md")).read()

# The brief's parts: its first paragraph, then each matter, by its heading.
parts = re.split(r"^#### ", text, flags=re.M)
head = [p.strip() for p in parts[0].split("\n\n") if p.strip() and not p.startswith("###")]
matters = []
for part in parts[1:]:
    title, _, body = part.partition("\n")
    flow, items = [], None
    for block in [b.strip() for b in body.strip().split("\n\n") if b.strip()]:
        if block.startswith("- "):
            flow.append({"list": [re.sub(r"\s+", " ", line[2:]).strip() for line in re.split(r"\n(?=- )", block)]})
        else:
            flow.append(re.sub(r"\s+", " ", block))
    matters.append((title.strip(), flow))

step = sys.argv[1]
if step == "1":
    patch = [
        {"new": "Session 35", "under": sessions, "flow": head},
        {"says": "Session 35, the brief of the thirty-fifth session, brought in under Sessions"},
    ]
elif step == "2":
    session = sys.argv[2]
    patch = [{"new": title, "under": session, "flow": flow} for title, flow in reversed(matters)]
    patch.append({"says": "The matters of Session 35, the thirty-fifth session's brief, beneath it"})
elif step == "3":
    session, flow = sys.argv[2], sys.argv[3].split(",")
    patch = [
        {"id": sessions, "flow": [{"keep": 0}, {"mount": session}, *({"mount": id} for id in flow[1:])]},
        {"says": "Session 35 placed in Sessions' flow as a face, newest first, above Session 34"},
    ]
out = os.path.join(here, f"patch{step}.json")
json.dump(patch, open(out, "w"), indent=1, ensure_ascii=False)
print(out, len(patch))
