"""把 R 的結果接到網站（site/）。

用法（在 repo 根目錄）：
    .venv/Scripts/python.exe python/build_site.py

會做的事：
1. 先對每個已完成的關卡跑交叉驗證（forest_prob.validate）；
   任何一關失敗就停止，不產生網站資料（sim-validation skill 的規定）。
2. 把 R/figures/levelX_*.png 複製成 site/assets/img/r_levelX_*.png。
3. 產生 site/assets/js/results_data.js（網站不能用 fetch 讀 csv，
   所以把 R 結果寫成一個 JavaScript 物件 window.FPA_RESULTS）。

docs/*.md 轉成 site/docs/*.htm 的功能排在階段 5（見 docs/PLAN.md 第 10 節）。
"""
import datetime
import hashlib
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from forest_prob import validate  # noqa: E402

REPO_ROOT = HERE.parent
R_ROOT = REPO_ROOT / "R"
SITE_ROOT = REPO_ROOT / "site"
IMG_DIR = SITE_ROOT / "assets" / "img"
RESULTS_JS = SITE_ROOT / "assets" / "js" / "results_data.js"


def sha256(path):
    """檔案的 SHA-256（寫進網站，方便核對網站數字來自哪一版 csv）。"""
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def level_data(level, report):
    """整理一關要給網站用的資料。"""
    files = validate.LEVEL_FILES[level]
    rows = []
    for row, comp in zip(report["rows"], report["comparisons"]):
        rows.append({
            "scenario": row["scenario"], "n": row["n"], "k": row["k"], "d": row["d"],
            "n_sim": row["n_sim"], "estimate": row["estimate"], "se": row["se"],
            "ci_low": row["ci_low"], "ci_high": row["ci_high"],
            "theory": row["theory"],
            "python_fraction": comp["python_fraction"],
            "pass_4se": comp["pass_4se"],
        })
    figures = {}
    for name in files["figures"]:
        target = "r_" + name
        shutil.copyfile(R_ROOT / "figures" / name, IMG_DIR / target)
        figures[name.replace(f"level{level}_", "").replace(".png", "")] = "assets/img/" + target
    rate, _ = report["coverage"]
    return {
        "rows": rows,
        "coverage": {"rate": rate, "n_sim": 1000, "n_rep": 1000},
        "figures": figures,
        "csv": "R/output/" + files["csv"],
        "csv_sha256": sha256(R_ROOT / "output" / files["csv"]),
    }


def build(levels=None):
    """主程式：驗證 → 複製圖 → 寫 results_data.js。回傳寫出的資料。"""
    levels = levels or sorted(validate.LEVEL_FILES)
    reports = {}
    for level in levels:
        report = validate.validate_level(level, R_ROOT)
        if not report["ok"]:
            raise validate.ValidationError(
                f"第 {level} 關交叉驗證沒有通過，停止產生網站資料。"
                f"請先執行 python/cross_validate.py --level {level} 查看原因。")
        reports[level] = report
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    data = {
        "generated": datetime.date.today().isoformat(),
        "seed": validate.SEED,
        "source": "本組 R 模擬（R/run_all.R），Python 精確值交叉驗證",
        "levels": {str(lv): level_data(lv, rep) for lv, rep in reports.items()},
    }
    text = ("/* results_data.js：由 python/build_site.py 自動產生，請勿手動修改。\n"
            "   內容是 R 模擬結果與 Python 精確值；網站不連網，所以用這個檔案代替讀取 csv。 */\n"
            "window.FPA_RESULTS = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    RESULTS_JS.write_text(text, encoding="utf-8", newline="\n")
    return data


def main():
    try:
        data = build()
    except validate.ValidationError as e:
        print(f"停止：{e}")
        return 1
    for lv, info in data["levels"].items():
        print(f"第 {lv} 關：{len(info['rows'])} 列結果、圖 {list(info['figures'].values())}、"
              f"csv SHA-256 {info['csv_sha256'][:12]}…")
    print(f"已寫出 {RESULTS_JS.relative_to(REPO_ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
