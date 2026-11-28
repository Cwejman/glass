# The studies of the twenty-seventh session, each a template awaiting Knowledge's parts.
# Build them beside their templates: python3 build.py, then serve this folder and open one.
# knowledge.json is Knowledge's parts and their parts as read from the field on 2026-11-27,
# each with its holon facts (types, flow, parts, births); a snapshot, not the field.
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
k = open(os.path.join(here, "knowledge.json")).read().replace("</", "<\\/")
for t in glob.glob(os.path.join(here, "*.template.html")):
    open(t.replace(".template.html", ".html"), "w").write(open(t).read().replace("__KNOWLEDGE__", k))
