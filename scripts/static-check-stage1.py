#!/usr/bin/env python3
"""Static checks for the Stage 1 PR (no node/npm in this container).

Checks:
 1. Bracket balance in every changed/added .ts/.tsx/.mjs file (strings & comments stripped).
 2. '@/' and relative imports resolve to a real file, and named imports exist as exports.
 3. package.json / JSON files parse.
 4. Forbidden leftovers (nickname operator bypass, production dev-secret fallback).
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

failures = []
warnings = []


def changed_files():
    """Union of working-tree changes and commits ahead of origin/main."""
    files = []
    out = subprocess.run(
        ["git", "status", "--porcelain"], capture_output=True, text=True, check=True
    ).stdout
    for line in out.splitlines():
        path = line[3:].strip()
        if " -> " in path:
            path = path.split(" -> ")[-1]
        files.append(path)
    diff = subprocess.run(
        ["git", "diff", "--name-only", "main..HEAD"],
        capture_output=True,
        text=True,
    )
    for line in diff.stdout.splitlines():
        if line.strip() and line.strip() not in files:
            files.append(line.strip())
    return files


def strip_code(text):
    """Remove comments and string/template literals, return (code, error)."""
    out = []
    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if ch == "/" and nxt == "/":
            j = text.find("\n", i)
            i = n if j == -1 else j
            continue
        if ch == "/" and nxt == "*":
            j = text.find("*/", i + 2)
            if j == -1:
                return "".join(out), "unterminated block comment"
            i = j + 2
            continue
        if ch in "'\"`":
            quote = ch
            i += 1
            while i < n:
                c = text[i]
                if c == "\\":
                    i += 2
                    continue
                if c == quote:
                    i += 1
                    break
                if quote != "`" and c == "\n":
                    return "".join(out), "unterminated string literal"
                i += 1
            else:
                return "".join(out), "unterminated string literal"
            out.append(" ")
            continue
        out.append(ch)
        i += 1
    return "".join(out), None


def check_balance(path):
    text = open(path, encoding="utf-8").read()
    code, err = strip_code(text)
    if err:
        failures.append(f"{path}: {err}")
        return
    stack = []
    pairs = {")": "(", "}": "{", "]": "["}
    line = 1
    for ch in code:
        if ch == "\n":
            line += 1
        elif ch in "({[":
            stack.append((ch, line))
        elif ch in ")}]":
            if not stack or stack[-1][0] != pairs[ch]:
                failures.append(f"{path}:{line}: unbalanced '{ch}'")
                return
            stack.pop()
    if stack:
        ch, line = stack[-1]
        failures.append(f"{path}:{line}: unclosed '{ch}'")


def resolve(spec, path):
    if spec.startswith("@/"):
        base = os.path.join(ROOT, spec[2:])
    elif spec.startswith("."):
        base = os.path.normpath(os.path.join(os.path.dirname(path), spec))
    else:
        return None  # package import, not checked
    for cand in (
        base,
        base + ".ts",
        base + ".tsx",
        base + ".mjs",
        base + ".js",
        os.path.join(base, "index.ts"),
        os.path.join(base, "index.tsx"),
    ):
        if os.path.isfile(cand):
            return cand
    return ""


IMPORT_RE = re.compile(
    r"import\s+(type\s+)?(?:([\w*\s{},]+?)\s+from\s+)?['\"]([^'\"]+)['\"]", re.S
)


def exports_of(path):
    text = open(path, encoding="utf-8").read()
    names = set()
    for m in re.finditer(
        r"export\s+(?:async\s+)?(?:function|const|let|var|class|type|interface|enum)\s+([A-Za-z0-9_$]+)",
        text,
    ):
        names.add(m.group(1))
    for m in re.finditer(r"export\s*\{([^}]*)\}", text):
        for part in m.group(1).split(","):
            part = part.strip()
            if not part:
                continue
            if " as " in part:
                part = part.split(" as ")[-1].strip()
            names.add(part.replace("type ", "").strip())
    if re.search(r"export\s+default", text):
        names.add("default")
    return names


def check_imports(path):
    text = open(path, encoding="utf-8").read()
    for m in IMPORT_RE.finditer(text):
        is_type = bool(m.group(1))
        clause = (m.group(2) or "").strip(" ,\n")
        spec = m.group(3)
        target = resolve(spec, path)
        if target is None:
            continue
        if target == "":
            failures.append(f"{path}: import '{spec}' does not resolve")
            continue
        if not clause or clause.startswith("*"):
            continue
        if clause.startswith("{"):
            inner = clause.strip("{}")
            for part in inner.split(","):
                part = part.strip()
                if not part:
                    continue
                name = part.split(" as ")[0].strip().replace("type ", "").strip()
                if not name:
                    continue
                available = exports_of(target)
                if name not in available:
                    failures.append(
                        f"{path}: '{name}' is not exported by {os.path.relpath(target, ROOT)}"
                    )
        else:
            # default import
            available = exports_of(target)
            if "default" not in available:
                warnings.append(
                    f"{path}: default import from {os.path.relpath(target, ROOT)} (no export default found)"
                )


def main():
    files = changed_files()
    code_files = [
        f
        for f in files
        if f.endswith((".ts", ".tsx", ".mjs", ".js")) and os.path.isfile(f)
    ]

    for f in code_files:
        check_balance(f)
    for f in code_files:
        if f.endswith((".ts", ".tsx")):
            check_imports(f)

    for f in files:
        if f.endswith(".json") and os.path.isfile(f):
            try:
                json.load(open(f, encoding="utf-8"))
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{f}: invalid JSON ({exc})")

    # Forbidden leftovers
    grep_targets = [
        "app",
        "lib",
        "components",
        "scripts",
        "hooks",
    ]
    def grep(pattern, extra=None):
        cmd = ["grep", "-rn", "--exclude=static-check-stage1.py", pattern] + (extra or []) + grep_targets
        r = subprocess.run(cmd, capture_output=True, text=True)
        return [l for l in r.stdout.splitlines() if l.strip()]

    dae = grep(r"assertDaejiljuMaster")
    if dae:
        failures.append("assertDaejiljuMaster still referenced:\n" + "\n".join(dae))

    secret = grep(r"dev-pi-session-secret-change-me")
    allowed = [
        l for l in secret if l.startswith("lib/pi-session-server.ts:")
    ]
    unexpected = [l for l in secret if l not in allowed]
    if unexpected:
        failures.append(
            "dev session secret referenced outside pi-session-server.ts:\n"
            + "\n".join(unexpected)
        )
    prod_guard = open("lib/pi-session-server.ts", encoding="utf-8").read()
    if "NODE_ENV === 'production'" not in prod_guard:
        failures.append("pi-session-server.ts: missing production guard for session secret")

    # nickname must not be used as an operator credential in server routes
    for route in [
        "app/api/operator/grant-points/route.ts",
        "app/api/operator/visit-stats/route.ts",
        "app/api/community/post-mutate/route.ts",
        "app/api/community/comment-mutate/route.ts",
        "app/api/profile/link-pi/route.ts",
    ]:
        body = open(route, encoding="utf-8").read()
        if re.search(r"nickname\s*===\s*['\"]대질주", body) or "grantedBy?.trim" in body:
            failures.append(f"{route}: nickname-based operator credential still present")
        if "assertTrustedMutationRequest" not in body and "visit-stats" not in route:
            failures.append(f"{route}: missing origin guard")

    print(f"checked {len(code_files)} code files")
    for w in warnings:
        print("WARN:", w)
    if failures:
        print("\nFAILURES:")
        for f in failures:
            print("-", f)
        sys.exit(1)
    print("static checks passed")


if __name__ == "__main__":
    main()
