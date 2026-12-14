"""Tests for the read-only rebrand inventory."""
import importlib.util
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("scan_rebrand", ROOT / "tools/scan_rebrand.py")
scanner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scanner)

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    (root / "dashboard").mkdir()
    (root / "dashboard/a.txt").write_text("no\nJavis\njAVIS\n", encoding="utf-8")
    (root / "javis-name.txt").write_text("plain", encoding="utf-8")
    (root / "binary").write_bytes(b"javis\0binary")
    (root / "bad-utf8").write_bytes(b"javis\xff")
    results = scanner.scan(root, ["dashboard/a.txt", "javis-name.txt", "binary", "bad-utf8", "missing"])
    assert results == [
        {"path": "dashboard/a.txt", "category": "interface", "lines": [2, 3], "path_match": False},
        {"path": "javis-name.txt", "category": "deployment-other", "lines": [], "path_match": True},
    ], results
    assert scanner.category("system/plugins/example") == "plugin-contract"
    assert scanner.category("server/config.py") == "core-contract"
print("PASS: rebrand scanner inventory")
