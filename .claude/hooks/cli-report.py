#!/usr/bin/env python3
"""Stop フックの本体。標準入力の JSON から最後の報告を取り出して保存する（Python 3.8 以降で動く書き方にしている）"""
import datetime, json, os, subprocess, sys

root, out = sys.argv[1], sys.argv[2]
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)

text = d.get("last_assistant_message") or ""
if not text:
    try:
        lines = open(os.path.expanduser(d.get("transcript_path") or ""), encoding="utf-8").read().splitlines()
    except Exception:
        lines = []
    for line in reversed(lines):
        try:
            e = json.loads(line)
        except Exception:
            continue
        if e.get("type") != "assistant" or e.get("isSidechain"):
            continue
        c = (e.get("message") or {}).get("content")
        if isinstance(c, str):
            parts = [c]
        else:
            parts = [b.get("text", "") for b in (c or []) if isinstance(b, dict) and b.get("type") == "text"]
        t = "\n".join(p for p in parts if p).strip()
        if t:
            text = t
            break
if not text.strip():
    sys.exit(0)


def git(*a):
    try:
        return subprocess.check_output(["git", "-C", root] + list(a), stderr=subprocess.DEVNULL, universal_newlines=True).strip()
    except Exception:
        return ""


now = datetime.datetime.now()
head = "\n".join([
    "<!-- CLI の報告（自動保存）",
    "project: " + os.path.basename(root),
    "saved: " + now.strftime("%Y-%m-%d %H:%M:%S"),
    "branch: " + git("rev-parse", "--abbrev-ref", "HEAD"),
    "head: " + git("log", "-1", "--format=%h %s"),
    "uncommitted: " + str(len([x for x in git("status", "--short").splitlines() if x])),
    "-->", "", "",
])
for p in (os.path.join(out, "latest.md"), os.path.join(out, "history", now.strftime("%Y%m%d-%H%M%S") + ".md")):
    try:
        with open(p, "w", encoding="utf-8") as f:
            f.write(head + text + "\n")
    except OSError:
        pass
