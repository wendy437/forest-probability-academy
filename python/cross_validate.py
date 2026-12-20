"""交叉驗證命令列工具：比對 R 模擬結果與 Python 精確值。

用法（在 repo 根目錄）：
    .venv/Scripts/python.exe python/cross_validate.py --level 1

會做的事：
1. 檢查 R/output/ 中該關 csv 的欄位、範圍（失敗就停止，回傳碼 1）；
2. 逐列比對 Python 精確值（容差 4·SE；SE = 0 要完全相等）；
3. 檢查圖檔與涵蓋率；
4. 把比對結果寫入 python/output/cross_validation.csv（只更新這一關的列）；
5. 印出 sim-validation skill 規定格式的 Markdown 報告。
"""
import argparse
import csv
import datetime
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from forest_prob.validate import ValidationError, validate_level  # noqa: E402

REPO_ROOT = HERE.parent
OUT_COLUMNS = ["level", "scenario", "n", "k", "d", "n_sim", "r_estimate",
               "se", "python_exact", "python_fraction", "diff",
               "diff_over_se", "pass_4se", "ci_contains_theory",
               "r_theory_matches"]


def _fmt(value):
    """寫 csv 用：None → NA，布林 → TRUE/FALSE（和 R 一致）。"""
    if value is None:
        return "NA"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    return value


def write_output(level, comparisons, out_path):
    """更新 cross_validation.csv：保留其他關卡的列，換掉這一關的列。"""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    kept = []
    if out_path.exists():
        with out_path.open(encoding="utf-8", newline="") as f:
            kept = [r for r in csv.DictReader(f) if r["level"] != str(level)]
    with out_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=OUT_COLUMNS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(kept)
        for c in comparisons:
            writer.writerow({k: _fmt(c[k]) for k in OUT_COLUMNS})


def markdown_report(report):
    """產生 sim-validation skill 規定格式的報告。"""
    csv_path = Path(report["csv_path"]).resolve()
    try:
        rel = csv_path.relative_to(REPO_ROOT).as_posix()
    except ValueError:            # 不在 repo 裡（例如測試用的暫存資料夾）
        rel = csv_path.as_posix()
    rows = report["rows"]
    comps = report["comparisons"]
    lines = [f"## sim-validation 報告：第 {report['level']} 關"
             f"（{datetime.date.today().isoformat()}）",
             f"- 輸入：{rel}（{len(rows)} 列）"]
    lines.append("- 欄位檢查：" + ("通過" if not report["columns"]
                               else "失敗（" + "；".join(report["columns"]) + "）"))
    if report["columns"]:
        lines.append("- 結論：必須停止並修正")
        return "\n".join(lines)
    lines.append("- 範圍檢查：" + ("通過" if not report["ranges"]
                               else "失敗（" + "；".join(report["ranges"]) + "）"))
    if report["ranges"]:
        lines.append("- 結論：必須停止並修正")
        return "\n".join(lines)
    n_pass = sum(c["pass_4se"] for c in comps)
    def key(c):
        return ",".join(f"{x}={c[x]}" for x in ("n", "k", "d") if c[x] is not None)
    failed = [f"{c['scenario']}({key(c)})" for c in comps if not c["pass_4se"]]
    lines.append(f"- 交叉驗證：{n_pass}/{len(comps)} 通過；失敗列："
                 + ("無" if not failed else "、".join(failed)))
    bad_theory = [c["scenario"] for c in comps if not c["r_theory_matches"]]
    lines.append("- R 的 theory 欄與 Python 精確值一致："
                 + ("是" if not bad_theory else "否（" + "、".join(bad_theory) + "）"))
    n_cover = sum(c["ci_contains_theory"] for c in comps)
    lines.append(f"- 95% CI 包含理論值：{n_cover}/{len(comps)}（參考）")
    if report.get("custom_csv"):
        lines.append("- 圖檔檢查：不適用（檢查的是指定的 csv，不是 R/output/ 的正式輸出）")
        lines.append("- 涵蓋率：不適用（同上）")
    else:
        lines.append("- 圖檔檢查：" + ("通過" if not report["figures"]
                                   else "失敗（" + "；".join(report["figures"]) + "）"))
        cov = report["coverage"]
        lines.append("- 涵蓋率：" + ("找不到結果檔" if cov is None else
                                  f"{cov[0]:.3f}（{'在' if cov[1] else '不在'} 93.5%–96.5%）"))
    lines.append("")
    lines.append("| 情境 | n | k | d | R 估計值 | SE | Python 精確值 | 差距/SE | 4·SE 內 | CI 含理論值 |")
    lines.append("|---|---|---|---|---|---|---|---|---|---|")
    for c in comps:
        n, k, d = ("—" if c[x] is None else c[x] for x in ("n", "k", "d"))
        frac = c["python_fraction"]
        if len(frac) > 15:                     # 分子分母太長時只顯示小數（完整分數在 csv）
            frac = "精確分數"
        lines.append(f"| {c['scenario']} | {n} | {k} | {d} | "
                     f"{c['r_estimate']:.4f} | {c['se']:.4f} | "
                     f"{frac} ≈ {c['python_exact']:.4f} | "
                     f"{c['diff_over_se']:+.2f} | "
                     f"{'是' if c['pass_4se'] else '否'} | "
                     f"{'是' if c['ci_contains_theory'] else '否'} |")
    lines.append("")
    lines.append("- 結論：" + ("可以進入下一步（統計結論仍由本人判斷）"
                             if report["ok"] else "必須停止並修正"))
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description="R 模擬結果的交叉驗證")
    parser.add_argument("--level", type=int, required=True, help="關卡編號 1–4")
    parser.add_argument("--r-root", default=str(REPO_ROOT / "R"),
                        help="R 資料夾（內含 output/ 與 figures/）")
    parser.add_argument("--out", default=str(HERE / "output" / "cross_validation.csv"),
                        help="比對結果輸出檔")
    parser.add_argument("--csv", default=None,
                        help="改檢查指定的 csv（例如 fixtures 壞檔）；指定時不寫出比對檔")
    args = parser.parse_args(argv)
    try:
        report = validate_level(args.level, args.r_root, csv_path=args.csv)
    except ValidationError as e:
        print(f"檢查失敗，停止：{e}")
        return 1
    print(markdown_report(report))
    if report["comparisons"] and args.csv is None:
        write_output(args.level, report["comparisons"], Path(args.out))
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
