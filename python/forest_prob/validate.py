"""交叉驗證：檢查 R 輸出的 csv，並和 Python 獨立算出的精確值比對。

規則（與 docs/PLAN.md、.claude/skills/sim-validation/SKILL.md 一致）：
- 欄位名稱與順序必須完全符合 RESULT_COLUMNS；不可缺值；鍵不可重複。
- 機率題 estimate 在 [0, 1]；se ≥ 0；ci_low ≤ estimate ≤ ci_high；
  seed = 115007；n_sim > 0。
- 一般列：|R 估計值 − Python 精確值| ≤ 4·SE。
- SE = 0 的列：R 估計值必須和 Python 精確值完全相等。
- 另外報告 95% CI 是否包含理論值（只供參考，不算失敗）。
"""
import csv
import math
from fractions import Fraction
from pathlib import Path

from forest_prob import bayes, birthday, coupon, monty

RESULT_COLUMNS = ["level", "scenario", "n", "k", "d", "n_sim",
                  "estimate", "se", "ci_low", "ci_high", "theory", "seed"]
KEY_COLUMNS = ["level", "scenario", "n", "k", "d"]
SEED = 115007
TOLERANCE_SE = 4          # 容差：4 個標準誤（不可為了通過而調整）
THEORY_ABS_TOL = 1e-9     # R 的 theory 欄與 Python 精確值的允許誤差（浮點數）

# 每一關 R 輸出的檔名與圖檔
LEVEL_FILES = {
    1: {"csv": "level1_monty.csv",
        "figures": ["level1_convergence.png", "level1_coverage.png"],
        "coverage": "level1_coverage.csv"},
    2: {"csv": "level2_birthday.csv",
        "figures": ["level2_convergence.png", "level2_coverage.png", "level2_curve.png"],
        "coverage": "level2_coverage.csv"},
    3: {"csv": "level3_coupon.csv",
        "figures": ["level3_convergence.png", "level3_coverage.png", "level3_histogram.png"],
        "coverage": "level3_coverage.csv"},
    4: {"csv": "level4_bayes.csv",
        "figures": ["level4_convergence.png", "level4_coverage.png", "level4_frequency.png"],
        "coverage": "level4_coverage.csv"},
}
PROBABILITY_LEVELS = {1, 2, 4}   # 第 3 關是「平均罐數」，不是機率


class ValidationError(Exception):
    """檢查失敗：訊息裡列出所有問題，呼叫端應該停止後續步驟。"""


# ---------------- 讀檔 ----------------
def _to_int(text):
    return None if text in ("NA", "") else int(float(text))


def read_results(path):
    """讀 R 的結果 csv，回傳 (欄位名稱, 每列 dict)。

    數值欄會轉成 int／float；R 的 NA 轉成 None。
    """
    path = Path(path)
    if not path.exists():
        raise ValidationError(f"找不到檔案：{path}")
    with path.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        header = reader.fieldnames or []
        raw_rows = list(reader)
    rows = []
    for raw in raw_rows:
        row = dict(raw)
        for col in ("level", "n", "k", "d", "n_sim", "seed"):
            if col in row:
                try:
                    row[col] = _to_int(row[col])
                except (TypeError, ValueError):
                    row[col] = row[col]   # 留原字串，交給後面的檢查回報
        for col in ("estimate", "se", "ci_low", "ci_high", "theory"):
            if col in row:
                try:
                    row[col] = None if row[col] in ("NA", "") else float(row[col])
                except (TypeError, ValueError):
                    row[col] = row[col]
        rows.append(row)
    return header, rows


# ---------------- 檢查 ----------------
def check_columns(header, rows):
    """欄位名稱與順序、缺值、重複鍵。回傳問題清單（空清單 = 通過）。"""
    problems = []
    if list(header) != RESULT_COLUMNS:
        missing = [c for c in RESULT_COLUMNS if c not in header]
        extra = [c for c in header if c not in RESULT_COLUMNS]
        problems.append(f"欄位不符：缺少 {missing}，多出 {extra}，"
                        f"或順序不同（實際：{list(header)}）")
        return problems
    if not rows:
        problems.append("檔案沒有任何資料列")
    must_have = ["level", "scenario", "n_sim", "estimate", "se",
                 "ci_low", "ci_high", "theory", "seed"]
    for i, row in enumerate(rows, start=2):   # 第 1 行是標題
        empty = [c for c in must_have if row[c] is None or row[c] == ""]
        if empty:
            problems.append(f"第 {i} 行缺值：{empty}")
    seen = {}
    for i, row in enumerate(rows, start=2):
        key = tuple(row[c] for c in KEY_COLUMNS)
        if key in seen:
            problems.append(f"重複鍵 {key}：第 {seen[key]} 行與第 {i} 行")
        else:
            seen[key] = i
    return problems


def check_ranges(rows, is_probability=True):
    """數值範圍檢查。回傳問題清單。"""
    problems = []
    for i, row in enumerate(rows, start=2):
        try:
            est, se = float(row["estimate"]), float(row["se"])
            lo, hi = float(row["ci_low"]), float(row["ci_high"])
        except (TypeError, ValueError):
            problems.append(f"第 {i} 行數值欄不是數字")
            continue
        if any(math.isnan(x) for x in (est, se, lo, hi)):
            problems.append(f"第 {i} 行有 NaN")
            continue
        if is_probability and not 0 <= est <= 1:
            problems.append(f"第 {i} 行機率估計值 {est} 不在 [0, 1]")
        if se < 0:
            problems.append(f"第 {i} 行 se = {se} 為負")
        if not lo <= est <= hi:
            problems.append(f"第 {i} 行不符合 ci_low ≤ estimate ≤ ci_high"
                            f"（{lo}, {est}, {hi}）")
        if row["seed"] != SEED:
            problems.append(f"第 {i} 行 seed = {row['seed']}，應為 {SEED}")
        if not isinstance(row["n_sim"], int) or row["n_sim"] <= 0:
            problems.append(f"第 {i} 行 n_sim = {row['n_sim']} 不是正整數")
    return problems


# ---------------- Python 精確值 ----------------
def exact_value(row):
    """依關卡與情境，回傳 Python 算出的精確值（Fraction）。

    用「窮舉」而不是公式，這樣才是和 R 不同的獨立方法；
    窮舉太慢的大 n 才改用公式（公式已在 test_monty.py 和窮舉比對過）。
    """
    level, scenario = row["level"], row["scenario"]
    if level == 1:
        n, k = row["n"], row["k"]
        if n <= 7:
            stay, switch = monty.enumerate_probs(n, k)
        else:
            stay, switch = monty.p_stay(n, k), monty.p_switch(n, k)
        if scenario == "stay":
            return stay
        if scenario == "switch":
            return switch
        raise ValidationError(f"第 1 關沒有情境 {scenario!r}")
    if level == 2:
        if scenario != "shared":
            raise ValidationError(f"第 2 關沒有情境 {scenario!r}")
        k, d = row["k"], row["d"]
        if d ** k <= birthday.ENUMERATION_LIMIT:
            return birthday.enumerate_prob(k, d)     # 小情境：窮舉
        return birthday.p_shared(k, d)               # 大情境：精確分數公式
    if level == 3:
        if scenario != "mean":
            raise ValidationError(f"第 3 關沒有情境 {scenario!r}")
        # 排容原理（R 的 theory 欄用 n·H_n，兩種推導互相核對）
        return coupon.expected_inclusion_exclusion(row["n"])
    if level == 4:
        # 自然頻率表數出來的精確分數（R 的 theory 欄用貝氏公式）；參數依情境名稱查表
        try:
            params = bayes.SCENARIOS[scenario]
        except KeyError:
            raise ValidationError(f"第 4 關沒有情境 {scenario!r}") from None
        if row["k"] != params[3]:
            raise ValidationError(f"第 4 關情境 {scenario} 的 k（連響次數）應為 {params[3]}，收到 {row['k']}")
        return bayes.posterior_by_counting(*params)
    raise ValidationError(f"第 {level} 關的 Python 精確值尚未實作")


def cross_validate(rows):
    """逐列比對 R 估計值與 Python 精確值，回傳比對結果清單。"""
    results = []
    for row in rows:
        exact = exact_value(row)
        exact_f = float(exact)
        est, se = row["estimate"], row["se"]
        diff = est - exact_f
        if se == 0:
            passed = (Fraction(est).limit_denominator(10**9) == exact)
            z = 0.0 if passed else math.inf
        else:
            z = diff / se
            passed = abs(diff) <= TOLERANCE_SE * se
        results.append({
            "level": row["level"], "scenario": row["scenario"],
            "n": row["n"], "k": row["k"], "d": row["d"],
            "n_sim": row["n_sim"], "r_estimate": est, "se": se,
            "python_exact": exact_f, "python_fraction": str(exact),
            "diff": diff, "diff_over_se": z,
            "pass_4se": passed,
            "ci_contains_theory": row["ci_low"] <= exact_f <= row["ci_high"],
            "r_theory_matches": abs(row["theory"] - exact_f) <= THEORY_ABS_TOL,
        })
    return results


def check_figures(level, figures_dir):
    """該關圖檔存在、檔名只用小寫英數底線。回傳問題清單。"""
    import re
    problems = []
    for name in LEVEL_FILES[level]["figures"]:
        if not re.fullmatch(r"[a-z0-9_]+\.png", name):
            problems.append(f"圖檔名稱不合規則：{name}")
        if not (Path(figures_dir) / name).exists():
            problems.append(f"缺少圖檔：{name}")
    return problems


def read_coverage(level, output_dir):
    """讀涵蓋率實驗結果，回傳 (涵蓋率, 是否在 93.5%–96.5%)；沒有檔案回傳 None。"""
    path = Path(output_dir) / LEVEL_FILES[level]["coverage"]
    if not path.exists():
        return None
    with path.open(encoding="utf-8", newline="") as f:
        row = next(csv.DictReader(f))
    rate = float(row["coverage"])
    return rate, 0.935 <= rate <= 0.965


def validate_level(level, r_root, csv_path=None):
    """跑完一關的所有檢查。

    csv_path：要檢查的 csv（預設為 R/output/ 中該關的檔案；skill 檢查 fixtures 時可另外指定）。
    回傳 dict：rows、columns、ranges、comparisons、figures、coverage、ok。
    欄位或範圍失敗時不做交叉驗證（直接停止）。
    """
    if level not in LEVEL_FILES:
        raise ValidationError(f"第 {level} 關尚未設定檔案位置")
    r_root = Path(r_root)
    csv_path = Path(csv_path) if csv_path else r_root / "output" / LEVEL_FILES[level]["csv"]
    header, rows = read_results(csv_path)
    custom_csv = csv_path != r_root / "output" / LEVEL_FILES[level]["csv"]
    report = {"level": level, "csv_path": csv_path, "rows": rows, "custom_csv": custom_csv,
              "columns": check_columns(header, rows), "ranges": [],
              "comparisons": [], "figures": [], "coverage": None}
    if report["columns"]:
        report["ok"] = False
        return report
    report["ranges"] = check_ranges(rows, level in PROBABILITY_LEVELS)
    if report["ranges"]:
        report["ok"] = False
        return report
    report["comparisons"] = cross_validate(rows)
    rows_ok = all(c["pass_4se"] and c["r_theory_matches"] for c in report["comparisons"])
    if custom_csv:
        # 檢查的是指定的 csv（例如 fixtures）：圖檔與涵蓋率屬於正式 R 輸出，不適用
        report["ok"] = rows_ok
        return report
    report["figures"] = check_figures(level, r_root / "figures")
    report["coverage"] = read_coverage(level, r_root / "output")
    report["ok"] = (rows_ok and not report["figures"]
                    and report["coverage"] is not None and report["coverage"][1])
    return report
