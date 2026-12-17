/* results_data.js：由 python/build_site.py 自動產生，請勿手動修改。
   內容是 R 模擬結果與 Python 精確值；網站不連網，所以用這個檔案代替讀取 csv。 */
window.FPA_RESULTS = {
  "generated": "2026-12-17",
  "seed": 115007,
  "source": "本組 R 模擬（R/run_all.R），Python 精確值交叉驗證",
  "levels": {
    "1": {
      "rows": [
        {
          "scenario": "stay",
          "n": 3,
          "k": 1,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.3399,
          "se": 0.00473674983506623,
          "ci_low": 0.33061597032327,
          "ci_high": 0.34918402967673,
          "theory": 0.333333333333333,
          "python_fraction": "1/3",
          "pass_4se": true
        },
        {
          "scenario": "switch",
          "n": 3,
          "k": 1,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.6601,
          "se": 0.00473674983506623,
          "ci_low": 0.65081597032327,
          "ci_high": 0.66938402967673,
          "theory": 0.666666666666667,
          "python_fraction": "2/3",
          "pass_4se": true
        },
        {
          "scenario": "stay",
          "n": 4,
          "k": 1,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.2563,
          "se": 0.00436589406651146,
          "ci_low": 0.247742847629637,
          "ci_high": 0.264857152370362,
          "theory": 0.25,
          "python_fraction": "1/4",
          "pass_4se": true
        },
        {
          "scenario": "switch",
          "n": 4,
          "k": 1,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.3706,
          "se": 0.00482965464603837,
          "ci_low": 0.361133876893765,
          "ci_high": 0.380066123106235,
          "theory": 0.375,
          "python_fraction": "3/8",
          "pass_4se": true
        },
        {
          "scenario": "stay",
          "n": 4,
          "k": 2,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.2521,
          "se": 0.00434218366723472,
          "ci_low": 0.24358932001222,
          "ci_high": 0.26061067998778,
          "theory": 0.25,
          "python_fraction": "1/4",
          "pass_4se": true
        },
        {
          "scenario": "switch",
          "n": 4,
          "k": 2,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.7479,
          "se": 0.00434218366723472,
          "ci_low": 0.73938932001222,
          "ci_high": 0.75641067998778,
          "theory": 0.75,
          "python_fraction": "3/4",
          "pass_4se": true
        },
        {
          "scenario": "stay",
          "n": 5,
          "k": 3,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.2042,
          "se": 0.00403115814624036,
          "ci_low": 0.196298930033369,
          "ci_high": 0.212101069966631,
          "theory": 0.2,
          "python_fraction": "1/5",
          "pass_4se": true
        },
        {
          "scenario": "switch",
          "n": 5,
          "k": 3,
          "d": null,
          "n_sim": 10000,
          "estimate": 0.7958,
          "se": 0.00403115814624036,
          "ci_low": 0.787898930033369,
          "ci_high": 0.803701069966631,
          "theory": 0.8,
          "python_fraction": "4/5",
          "pass_4se": true
        }
      ],
      "coverage": {
        "rate": 0.94,
        "n_sim": 1000,
        "n_rep": 1000
      },
      "figures": {
        "convergence": "assets/img/r_level1_convergence.png",
        "coverage": "assets/img/r_level1_coverage.png"
      },
      "csv": "R/output/level1_monty.csv",
      "csv_sha256": "f6adee7390ce5aba6f99128b6dcf3f9bcb7ebc342024b031b733dd668086f9d9"
    }
  }
};
