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
DONE_LEVELS = [1, 2, 3, 4]         # 已完成 R 模擬的關卡；完成新關卡時加進來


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
        rows = list(csv.DictReader(f))
    counts = {"1": 8, "2": 9, "3": 5, "4": 5}
    for level, n in counts.items():
        level_rows = [r for r in rows if r["level"] == level]
        assert len(level_rows) == n, f"第 {level} 關應有 {n} 列"
        assert all(r["pass_4se"] == "TRUE" for r in level_rows)


# ---------- 第 2 關：SE = 0 的邊界列 ----------
def test_level2_boundary_rows_are_exact():
    """k = 1（必為 0）與 k > d（必為 1）兩列：SE = 0，R 估計值必須和精確值完全相等。"""
    report = validate.validate_level(2, R_ROOT)
    boundary = [c for c in report["comparisons"] if c["se"] == 0]
    assert {(c["k"], c["d"]) for c in boundary} == {(1, 365), (8, 7)}
    assert all(c["pass_4se"] and c["diff"] == 0 for c in boundary)


def test_level2_bad_se0_fixture_fails():
    """SE = 0 但數值不等於精確值（0.9998 ≠ 1、0 ≠ 0.507）要判失敗；正確的 k = 1 列要通過。"""
    _, rows = validate.read_results(FIXTURES / "bad_level2_se0_mismatch.csv")
    result = {(c["k"], c["d"]): c["pass_4se"] for c in validate.cross_validate(rows)}
    assert result == {(1, 365): True, (8, 7): False, (23, 365): False}


def test_cli_csv_option_checks_fixture_without_writing(tmp_path, capsys):
    out = tmp_path / "cv.csv"
    code = cross_validate.main(["--level", "2", "--csv", str(FIXTURES / "bad_level2_se0_mismatch.csv"),
                                "--out", str(out)])
    assert code == 1
    assert "必須停止並修正" in capsys.readouterr().out
    assert not out.exists()


def test_cli_csv_option_marks_figures_not_applicable(capsys):
    """檢查指定 csv 時，圖檔與涵蓋率不可沿用正式 R 輸出的結果（D05）。"""
    cross_validate.main(["--level", "2", "--csv", str(FIXTURES / "bad_level2_se0_mismatch.csv")])
    out = capsys.readouterr().out
    assert "圖檔檢查：不適用" in out and "涵蓋率：不適用" in out
    assert "n=None" not in out


def test_level3_boundary_row_is_exact():
    """第 3 關 n = 1：一定 1 罐，SE = 0，必須和精確值完全相等。"""
    report = validate.validate_level(3, R_ROOT)
    row = [c for c in report["comparisons"] if c["n"] == 1][0]
    assert row["se"] == 0 and row["r_estimate"] == 1 and row["pass_4se"]


def test_level3_mean_not_limited_to_probability_range():
    """第 3 關是平均罐數，估計值大於 1 不算範圍錯誤。"""
    report = validate.validate_level(3, R_ROOT)
    assert not report["ranges"]
    assert max(c["r_estimate"] for c in report["comparisons"]) > 1


def test_level3_wrong_mean_fails(tmp_path):
    """把 n = 6 的平均改成 16 罐（CI 一起平移，離 14.7 超過 4 個 SE），交叉驗證必須失敗。"""
    with (R_ROOT / "output" / "level3_coupon.csv").open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        header, rows = reader.fieldnames, list(reader)
    for r in rows:
        if r["n"] == "6":
            shift = 16 - float(r["estimate"])
            for col in ("estimate", "ci_low", "ci_high"):
                r[col] = str(float(r[col]) + shift)
    path = tmp_path / "bad_level3.csv"
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=header, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    report = validate.validate_level(3, R_ROOT, csv_path=path)
    assert not report["ranges"]
    assert not report["ok"]
    assert [c["n"] for c in report["comparisons"] if not c["pass_4se"]] == [6]


def test_level4_boundary_rows_are_exact():
    """第 4 關：盛行率 0 → 0、完美警報器 → 1，SE = 0，必須和精確值完全相等。"""
    report = validate.validate_level(4, R_ROOT)
    rows = {c["scenario"]: c for c in report["comparisons"]}
    assert rows["prev0"]["r_estimate"] == 0 and rows["prev0"]["se"] == 0 and rows["prev0"]["pass_4se"]
    assert rows["perfect"]["r_estimate"] == 1 and rows["perfect"]["se"] == 0 and rows["perfect"]["pass_4se"]
    assert rows["one_alarm_p01"]["python_fraction"] == "19/118"
    assert rows["two_alarms_p01"]["python_fraction"] == "361/460"


def test_level4_wrong_alarm_count_raises(tmp_path):
    """情境名稱與 k（連響次數）對不上時要停止，不可默默用錯的參數。"""
    with (R_ROOT / "output" / "level4_bayes.csv").open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        header, rows = reader.fieldnames, list(reader)
    for r in rows:
        if r["scenario"] == "two_alarms_p01":
            r["k"] = "1"
    path = tmp_path / "bad_level4.csv"
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=header, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    with pytest.raises(validate.ValidationError, match="連響次數"):
        validate.validate_level(4, R_ROOT, csv_path=path)

