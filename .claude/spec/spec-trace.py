#!/usr/bin/env python3
"""spec の受け入れ条件（AC）とテスト・タスクの対応を機械的に確かめる。

  python3 .claude/spec/spec-trace.py                 # 全 spec の一覧と対応表
  python3 .claude/spec/spec-trace.py --spec 003      # 1つだけ
  python3 .claude/spec/spec-trace.py --spec 003 --strict   # 状態に関係なく完了条件を確かめる（/spec-check 用）
  python3 .claude/spec/spec-trace.py --ci            # status: done の spec だけ完了条件を確かめる（CI 用）
  python3 .claude/spec/spec-trace.py --active        # いまのブランチの spec の状態を1〜数行で（フック用）

完了条件: (1) 全 R に AC が1つ以上 (2) 全 AC に、テスト名の `[NNN/ACx.y]` か手動確認の記録がある (3) タスクが全てチェック済み
標準ライブラリだけで動く。
"""
import os, re, subprocess, sys

SKIP_DIRS = {"node_modules", ".git", ".next", "dist", "build", "coverage", "vendor", "ios", "android",
             ".expo", "Pods", "tmp", "log", ".venv", "specs", ".claude"}
TEST_HINT = re.compile(r"(\.test\.|\.spec\.|_spec\.rb$|_test\.(go|py|rb)$|^test_.*\.py$|\.maestro\.ya?ml$)")
TEST_DIRS = ("__tests__", "/spec/", "/test/", "/tests/", "/e2e/", "/.maestro/")
FM = re.compile(r"\A---\n(.*?)\n---\n", re.S)
AC_ROW = re.compile(r"^\|\s*(AC\d+\.\d+)\s*([（(]\s*手動\s*[)）])?\s*\|(.*)$")
R_LINE = re.compile(r"^\s*[-*]\s*\*\*(R\d+)\*\*")
TASK = re.compile(r"^\s*[-*]\s*\[( |x|X)\]\s+(.*)$")


def root():
    try:
        return subprocess.check_output(["git", "rev-parse", "--show-toplevel"], stderr=subprocess.DEVNULL, text=True).strip()
    except Exception:
        return os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()


def branch(r):
    try:
        return subprocess.check_output(["git", "-C", r, "rev-parse", "--abbrev-ref", "HEAD"], stderr=subprocess.DEVNULL, text=True).strip()
    except Exception:
        return ""


def frontmatter(text):
    m = FM.match(text)
    out = {}
    if m:
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                out[k.strip()] = v.split("#", 1)[0].strip().strip('"\'')
    return out


def section(text, title):
    """`## title` から次の `## ` までを返す"""
    m = re.search(r"^##\s+" + re.escape(title) + r"\s*$(.*?)(?=^##\s|\Z)", text, re.S | re.M)
    return m.group(1) if m else ""


def strip_comments(text):
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def load_spec(d):
    sid = os.path.basename(d).split("-", 1)[0]
    spec_path = os.path.join(d, "spec.md")
    raw = open(spec_path, encoding="utf-8").read()
    fm = frontmatter(raw)
    text = strip_comments(raw)
    rs = [m.group(1) for line in section(text, "仕様").splitlines() if (m := R_LINE.match(line))]
    acs, manual = [], set()
    for line in section(text, "受け入れ条件").splitlines():
        m = AC_ROW.match(line)
        if m and m.group(3).replace("|", "").strip():   # 中身が空の行（テンプレートのまま）は数えない
            acs.append(m.group(1))
            if m.group(2):
                manual.add(m.group(1))
    tasks_text = section(text, "タスク")
    manual_text = section(text, "手動確認の記録")
    tp = os.path.join(d, "tasks.md")
    if os.path.exists(tp):
        t = strip_comments(open(tp, encoding="utf-8").read())
        tasks_text += "\n" + t
        manual_text += "\n" + section(t, "手動確認の記録")
    tasks = [(m.group(1).lower() == "x", m.group(2)) for line in tasks_text.splitlines() if (m := TASK.match(line))]
    confirmed = set()
    for line in manual_text.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 4 and re.fullmatch(r"AC\d+\.\d+", cells[0]) and cells[-1]:
            confirmed.add(cells[0])
    return {"id": sid, "dir": d, "name": os.path.basename(d), "fm": fm, "status": fm.get("status", "?"),
            "size": fm.get("size", "?"), "rs": rs, "acs": acs, "manual": manual, "confirmed": confirmed, "tasks": tasks}


def test_refs(r):
    """{ 'NNN/ACx.y': [file, ...] } をテストファイルから集める"""
    refs = {}
    pat = re.compile(r"(\d{3})/(AC\d+\.\d+)")
    for base, dirs, files in os.walk(r):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith(".")]
        rel = os.path.relpath(base, r).replace(os.sep, "/") + "/"
        for f in files:
            if not (TEST_HINT.search(f) or any(t in "/" + rel for t in TEST_DIRS)):
                continue
            p = os.path.join(base, f)
            try:
                if os.path.getsize(p) > 2_000_000:
                    continue
                txt = open(p, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            for m in pat.finditer(txt):
                refs.setdefault(f"{m.group(1)}/{m.group(2)}", []).append(os.path.relpath(p, r))
    return refs


def problems(s, refs):
    out = []
    if not s["rs"]:
        out.append("仕様（R）が1つも無い")
    if not s["acs"]:
        out.append("受け入れ条件（AC）が1つも無い")
    for rr in s["rs"]:
        n = rr[1:]
        if not any(a.startswith(f"AC{n}.") for a in s["acs"]):
            out.append(f"{rr} に受け入れ条件が無い")
    for a in s["acs"]:
        if a.split(".")[0].replace("AC", "R") not in s["rs"]:
            out.append(f"{a} に対応する R が無い")
        if a in s["manual"]:
            if a not in s["confirmed"]:
                out.append(f"{a}（手動）の確認の記録が無い")
        elif f"{s['id']}/{a}" not in refs:
            out.append(f"{a} を確かめるテストが無い（テスト名に [{s['id']}/{a}] を入れる）")
    if not s["tasks"]:
        out.append("タスクが無い")
    left = [t for done, t in s["tasks"] if not done]
    if left:
        out.append(f"未完了のタスクが {len(left)} 件（次: {left[0][:60]}）")
    return out


def main():
    args = sys.argv[1:]
    r = root()
    sdir = os.path.join(r, "specs")
    only = args[args.index("--spec") + 1] if "--spec" in args and args.index("--spec") + 1 < len(args) else None
    dirs = sorted(os.path.join(sdir, d) for d in (os.listdir(sdir) if os.path.isdir(sdir) else [])
                  if re.match(r"\d{3}-", d) and os.path.exists(os.path.join(sdir, d, "spec.md")))
    specs = [load_spec(d) for d in dirs]

    if "--active" in args:
        b = branch(r)
        m = re.search(r"(?:^|/)(\d{3})-", b)
        cur = next((s for s in specs if m and s["id"] == m.group(1)), None)
        if cur:
            left = [t for done, t in cur["tasks"] if not done]
            print(f"[spec] いまのブランチの spec: specs/{cur['name']}/（status: {cur['status']}、タスク {len(cur['tasks']) - len(left)}/{len(cur['tasks'])}）")
            if cur["status"] == "draft":
                print("[spec] 未承認。実装ファイルは編集できない。/spec で仕上げて承認をもらう")
            for t in left[:3]:
                print(f"[spec]   次: {t[:80]}")
        open_specs = [s for s in specs if s["status"] in ("draft", "approved", "building") and s is not cur]
        for s in open_specs[:5]:
            print(f"[spec] 進行中: specs/{s['name']}/（{s['status']}）")
        if specs or os.path.isdir(sdir):
            print("[spec] 進め方は .claude/rules/spec-driven.md。新しい機能は /spec から始める")
        return 0

    if only:
        specs = [s for s in specs if s["id"] == only.zfill(3)]
        if not specs:
            print(f"specs/{only.zfill(3)}-*/spec.md が見つからない"); return 2
    if not specs:
        print("spec はまだ無い（specs/NNN-<slug>/spec.md）"); return 0

    refs = test_refs(r)
    failed = False
    for s in specs:
        ps = problems(s, refs)
        gate = "--strict" in args or ("--ci" in args and s["status"] == "done")
        done_tasks = sum(1 for d, _ in s["tasks"] if d)
        mark = ("NG" if ps else "OK") if gate else ("  " if not ps else "..")
        print(f"{mark} {s['name']}  status={s['status']} size={s['size']}  R {len(s['rs'])} / AC {len(s['acs'])}（手動 {len(s['manual'])}）/ タスク {done_tasks}/{len(s['tasks'])}")
        if only or gate or "--verbose" in args:
            for a in s["acs"]:
                key = f"{s['id']}/{a}"
                where = "手動: " + ("記録あり" if a in s["confirmed"] else "記録なし") if a in s["manual"] else ", ".join(sorted(set(refs.get(key, [])))[:3]) or "テストなし"
                print(f"     {a:8} {where}")
        for p in ps:
            print(f"     - {p}")
        if gate and ps:
            failed = True
    # どの spec にも無い AC を指しているテスト
    known = {f"{s['id']}/{a}" for s in [load_spec(d) for d in dirs] for a in s["acs"]}
    orphans = sorted(k for k in refs if k not in known)
    if orphans and not only:
        print("spec に無い受け入れ条件を指すテスト: " + ", ".join(orphans[:10]))
        if "--ci" in args or "--strict" in args:
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
