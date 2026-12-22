from pathlib import Path
import zipfile
DIST = Path(__file__).resolve().parent.parent / "product" / "dist"
for name, n in [("AIRegReady-SME-EU-AI-Act-Compliance-Kit.zip", 4), ("AIRegReady-Agency-DPO-WhiteLabel-Toolkit.zip", 3)]:
    p = DIST / name; assert p.exists()
    with zipfile.ZipFile(p) as zf:
        assert zf.testzip() is None and len(zf.namelist()) >= n
        print(f"PASS: {name} ({len(zf.namelist())} files, {p.stat().st_size:,} bytes)")
