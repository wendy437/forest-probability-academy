"""build_site.py 的產出要和 R 結果一致（網站上的數字必須可追溯到 csv）。"""
import hashlib
import json
import re

import pytest

from conftest import REPO_ROOT, SITE_ROOT
from forest_prob import validate

RESULTS_JS = SITE_ROOT / "assets" / "js" / "results_data.js"
DONE_LEVELS = [1, 2, 3, 4]


def load_results():
    text = RESULTS_JS.read_text(encoding="utf-8")
    m = re.search(r"window\.FPA_RESULTS = (\{.*\});\s*$", text, re.S)
    assert m, "results_data.js 格式不對"
    return json.loads(m.group(1))


def test_results_js_exists():
    assert RESULTS_JS.exists(), "請執行 python/build_site.py"


@pytest.mark.parametrize("level", DONE_LEVELS)
def test_results_match_r_csv(level):
    data = load_results()["levels"][str(level)]
    csv_path = REPO_ROOT / "R" / "output" / validate.LEVEL_FILES[level]["csv"]
    # SHA-256 相同 = 網站數字來自目前這一版 csv（csv 改了就要重新 build）
    assert data["csv_sha256"] == hashlib.sha256(csv_path.read_bytes()).hexdigest(), \
        "R 結果已更新，請重新執行 python/build_site.py"
    _, rows = validate.read_results(csv_path)
    assert len(data["rows"]) == len(rows)
    for web, r in zip(data["rows"], rows):
        assert web["scenario"] == r["scenario"] and web["n"] == r["n"] and web["k"] == r["k"]
        assert web["estimate"] == r["estimate"] and web["se"] == r["se"]
        assert web["pass_4se"] is True


@pytest.mark.parametrize("level", DONE_LEVELS)
def test_figures_copied_unchanged(level):
    data = load_results()["levels"][str(level)]
    for name in validate.LEVEL_FILES[level]["figures"]:
        src = REPO_ROOT / "R" / "figures" / name
        dst = SITE_ROOT / "assets" / "img" / ("r_" + name)
        assert dst.exists()
        assert src.read_bytes() == dst.read_bytes(), f"{dst.name} 與 R 圖不同，請重新 build"
        assert "assets/img/r_" + name in data["figures"].values()


def test_seed_recorded():
    assert load_results()["seed"] == validate.SEED


# ---------------- 字幕 srt → vtt ----------------
import build_site  # noqa: E402


def test_srt_to_vtt_converts_times_and_header():
    srt = "\ufeff1\r\n00:00:01,000 --> 00:00:03,500\r\n大家好\r\n\r\n2\r\n00:00:04,000 --> 00:00:06,000\r\n這是森林機率學院\r\n"
    vtt = build_site.srt_to_vtt(srt)
    assert vtt.startswith("WEBVTT\n\n")
    assert "00:00:01.000 --> 00:00:03.500" in vtt
    assert "," not in vtt.split("\n")[3]          # 時間行不能再有逗號
    assert "\r" not in vtt and "\ufeff" not in vtt
    assert "這是森林機率學院" in vtt


@pytest.mark.parametrize("bad", ["", "   \n", "只有文字沒有時間"])
def test_srt_to_vtt_rejects_bad_input(bad):
    with pytest.raises(ValueError):
        build_site.srt_to_vtt(bad)


# ---------------- 外部連結清單 ----------------
def test_list_external_links_finds_github_only_as_listed():
    import list_external_links
    links = list_external_links.external_links()
    assert "https://github.com/wendy437/forest-probability-academy" in links
    assert all(u.startswith(("https://github.com/wendy437/", "https://drive.google.com/"))
               for u in links), links
