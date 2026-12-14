"""Inventory tracked Javis references without printing source contents or secrets.

Run: python tools/scan_rebrand.py [--json] [--base REV]
--base restricts the inventory to files changed since REV (upstream review).
Categories are triage hints, not proof that a replacement is safe.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PATTERN = re.compile(r"javis", re.IGNORECASE)


def category(path: str) -> str:
    p = path.lower()
    if p.startswith(("tests/", "tools/")):
        return "tests-tools"
    if p.startswith("dashboard/"):
        return "interface"
    if p.startswith(("system/plugins/", "system/pack-index")):
        return "plugin-contract"
    if p.startswith(("server/", "cli/")):
        return "core-contract"
    if p.startswith(("docs/", "changelog", "readme", "license", "rebrand")):
        return "documentation-provenance"
    return "deployment-other"


def scan(root: Path, paths: list[str]) -> list[dict]:
    results = []
    for name in sorted(paths):
        file = root / name
        if not file.is_file() or file.is_symlink():
            continue
        data = file.read_bytes()
        if b"\0" in data:
            continue
        try:
            lines = data.decode("utf-8-sig").splitlines()
        except UnicodeDecodeError:
            continue
        matches = [n for n, line in enumerate(lines, 1) if PATTERN.search(line)]
        if matches or PATTERN.search(name):
            results.append({"path": name, "category": category(name), "lines": matches,
                            "path_match": bool(PATTERN.search(name))})
    return results


def tracked(root: Path, base: str | None) -> list[str]:
    args = ["git", "diff", "--name-only", "-z", "--diff-filter=ACMR", base, "--"] if base else ["git", "ls-files", "-z"]
    data = subprocess.check_output(args, cwd=root)
    return [p.decode("utf-8") for p in data.split(b"\0") if p]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--base", help="compare tracked changes against this Git revision")
    args = parser.parse_args()
    results = scan(ROOT, tracked(ROOT, args.base))
    if args.json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
    else:
        for row in results:
            print(f"{row['category']}\t{row['path']}\t" + ",".join(map(str, row['lines'])))
        print("TOTAL " + json.dumps(dict(sorted(Counter(r['category'] for r in results).items()))))


if __name__ == "__main__":
    main()
