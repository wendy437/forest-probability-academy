"""交叉驗證測試：真實 R 輸出（一般）、SE = 0 規則（邊界）、壞 csv（異常）。"""
import csv
import shutil
from pathlib import Path

import pytest

import cross_validate
from conftest import REPO_ROOT
from forest_prob import validate

FIXTURES = Path(__file__).resolve().parent / "fixtures"
R_ROOT = REPO_ROOT / "R"
DONE_LEVELS = [1]          # 已完成 R 模擬的關卡；完成新關卡時加進來


# ---------- 一般：真實 R 輸出 ----------
@pytest.mark.parametrize("level", DONE_LEVELS)
def test_real_output_passes_all_checks(level):
    report = validate.validate_level(level, R_ROOT)
    assert report["columns"] == []
    assert report["ranges"] == []
    assert report["figures"] == []
    assert all(c["pass_4se"] for c in report["comparisons"])
    assert all(c["r_theory_matches"] for c in report["comparisons"])
    rate, in_range = report["coverage"]
    assert in_range, f"涵蓋率 {rate} 不在 93.5%–96.5%"
    assert report["ok"]


@pytest.mark.parametrize("level", DONE_LEVELS)
def test_real_output_ci_contains_estimate(level):
    _, rows = validate.read_results(R_ROOT / "output" / validate.LEVEL_FILES[level]["csv"])
    for row in rows:
        assert row["ci_low"] <= row["estimate"] <= row["ci_high"]
        assert row["seed"] == validate.SEED


def test_level1_has_pre_and_post_test_scenarios():
    """前測（n = 3）與後測（n = 5, k = 3）兩個情境都要有 R 結果，網站才能顯示。"""
    _, rows = validate.read_results(R_ROOT / "output" / "level1_monty.csv")
    keys = {(r["scenario"], r["n"], r["k"]) for r in rows}
    assert ("switch", 3, 1) in keys
    assert ("switch", 5, 3) in keys


def test_good_fixture_passes():
    header, rows = validate.read_results(FIXTURES / "good_level1.csv")
    assert validate.check_columns(header, rows) == []
    assert validate.check_ranges(rows) == []
    assert all(c["pass_4se"] for c in validate.cross_validate(rows))


# ---------- 邊界：SE = 0 必須完全相等 ----------
def _row(scenario, n, k, est, se):
    return {"level": 1, "scenario": scenario, "n": n, "k": k, "d": None,
            "n_sim": 100, "estimate": est, "se": se,
            "ci_low": est - 1.96 * se, "ci_high": est + 1.96 * se,
            "theory": est, "seed": validate.SEED}


def test_se_zero_requires_exact_match():
    # 估計值 0.6667 很接近 2/3，但 SE = 0 時不接受「差不多」
    result = validate.cross_validate([_row("switch", 3, 1, 0.6667, 0.0)])
    assert result[0]["pass_4se"] is False


def test_exactly_four_se_passes_and_beyond_fails():
    exact = 2 / 3
    inside = validate.cross_validate([_row("switch", 3, 1, exact + 0.0399, 0.01)])
    outside = validate.cross_validate([_row("switch", 3, 1, exact + 0.0401, 0.01)])
    assert inside[0]["pass_4se"] is True
    assert outside[0]["pass_4se"] is False


def test_tolerance_is_four_se():
    """容差寫死為 4·SE；改動容差必須經本人同意並記錄（skill 禁止事項）。"""
    assert validate.TOLERANCE_SE == 4


# ---------- 異常：故意做壞的 csv ----------
@pytest.mark.parametrize("name, expected", [
    ("bad_missing_column.csv", "欄位不符"),
    ("bad_missing_value.csv", "缺值"),
    ("bad_duplicate_key.csv", "重複鍵"),
])
def test_bad_columns_detected(name, expected):
    header, rows = validate.read_results(FIXTURES / name)
    problems = validate.check_columns(header, rows)
    assert any(expected in p for p in problems), problems


@pytest.mark.parametrize("name, expected", [
    ("bad_estimate_over_1.csv", "不在 [0, 1]"),
    ("bad_ci_reversed.csv", "ci_low ≤ estimate ≤ ci_high"),
    ("bad_seed.csv", "seed = 42"),
])
def test_bad_ranges_detected(name, expected):
    header, rows = validate.read_results(FIXTURES / name)
    assert validate.check_columns(header, rows) == []
    problems = validate.check_ranges(rows)
    assert any(expected in p for p in problems), problems


def test_far_from_theory_fails_cross_validation():
    _, rows = validate.read_results(FIXTURES / "bad_far_from_theory.csv")
    result = validate.cross_validate(rows)
    assert result[0]["pass_4se"] is False
    assert result[0]["diff_over_se"] < -30


def test_missing_file_raises():
    with pytest.raises(validate.ValidationError):
        validate.read_results(FIXTURES / "no_such_file.csv")


def test_unknown_scenario_raises():
    with pytest.raises(validate.ValidationError):
        validate.cross_validate([_row("jump", 3, 1, 0.5, 0.01)])


def _fake_r_root(tmp_path, fixture_name):
    """把壞 csv 放到假的 R/output/，模擬 R 產生了壞結果。"""
    (tmp_path / "output").mkdir()
    (tmp_path / "figures").mkdir()
    shutil.copy(FIXTURES / fixture_name, tmp_path / "output" / "level1_monty.csv")
    return tmp_path


@pytest.mark.parametrize("name", [
    "bad_missing_column.csv", "bad_estimate_over_1.csv", "bad_far_from_theory.csv",
])
def test_cli_stops_with_exit_code_1(tmp_path, capsys, name):
    """命令列工具遇到壞資料要回傳 1，而且欄位／範圍失敗時不寫出比對檔。"""
    r_root = _fake_r_root(tmp_path, name)
    out = tmp_path / "cv.csv"
    code = cross_validate.main(["--level", "1", "--r-root", str(r_root),
                                "--out", str(out)])
    assert code == 1
    assert "必須停止並修正" in capsys.readouterr().out
    if name != "bad_far_from_theory.csv":
        assert not out.exists()


def test_cli_missing_figures_fails(tmp_path):
    """csv 正確但沒有圖檔與涵蓋率結果，也不能算通過。"""
    r_root = _fake_r_root(tmp_path, "good_level1.csv")
    code = cross_validate.main(["--level", "1", "--r-root", str(r_root),
                                "--out", str(tmp_path / "cv.csv")])
    assert code == 1


def test_cross_validation_output_file():
    """python/output/cross_validation.csv 已由 cross_validate.py 產生，且第 1 關全部通過。"""
    path = REPO_ROOT / "python" / "output" / "cross_validation.csv"
    assert path.exists(), "請先執行 python/cross_validate.py --level 1"
    with path.open(encoding="utf-8", newline="") as f:
        rows = [r for r in csv.DictReader(f) if r["level"] == "1"]
    assert len(rows) == 8
    assert all(r["pass_4se"] == "TRUE" for r in rows)
