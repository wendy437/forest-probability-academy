"""用 node 實際執行網站 JS 的煙霧測試（沒有安裝 node 時自動略過）。

測試腳本在 python/tests/js/，用自製的極簡假 DOM（dom_stub.js），不需安裝任何套件。
"""
import shutil
import subprocess
from pathlib import Path

import pytest

from conftest import SITE_ROOT

JS_DIR = Path(__file__).resolve().parent / "js"
NODE = shutil.which("node")


@pytest.mark.skipif(NODE is None, reason="沒有安裝 node，略過 JS 煙霧測試")
@pytest.mark.parametrize("script", ["level1_smoke.js", "level2_smoke.js", "level3_smoke.js", "level4_smoke.js", "steps_smoke.js", "about_smoke.js"])
def test_level_page_js(script):
    result = subprocess.run([NODE, str(JS_DIR / script), str(SITE_ROOT)],
                            capture_output=True, text=True, encoding="utf-8", timeout=120)
    assert result.returncode == 0, result.stdout + result.stderr
    assert result.stdout.strip().endswith("OK")
