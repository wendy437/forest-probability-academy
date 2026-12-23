/* results_data.js：由 python/build_site.py 自動產生，請勿手動修改。
   內容是 R 模擬結果與 Python 精確值；網站不連網，所以用這個檔案代替讀取 csv。 */
window.FPA_RESULTS = {
  "generated": "2026-12-23",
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
      "csv_sha256": "57804c327aba7039abfcb412343deaecb6eac6548ee58e82c4c843b5e37c651d"
    },
    "2": {
      "rows": [
        {
          "scenario": "shared",
          "n": null,
          "k": 1,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.0,
          "se": 0.0,
          "ci_low": 0.0,
          "ci_high": 0.0,
          "theory": 0.0,
          "python_fraction": "0",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 10,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.1194,
          "se": 0.00324258600502747,
          "ci_low": 0.113044531430146,
          "ci_high": 0.125755468569854,
          "theory": 0.116948177711078,
          "python_fraction": "2689423743942044098153/22996713557917153515625",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 22,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.4776,
          "se": 0.00499497987983936,
          "ci_low": 0.467809839435515,
          "ci_high": 0.487390160564485,
          "theory": 0.47569530766255,
          "python_fraction": "97865360313360836565793977098771303111159551118377/205731187037028356508017006644446979625396728515625",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 23,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.5051,
          "se": 0.00499973989323445,
          "ci_low": 0.49530050980926,
          "ci_high": 0.51489949019074,
          "theory": 0.507297234323986,
          "python_fraction": "38093904702297390785243708291056390518886454060947061/75091883268515350125426207425223147563269805908203125",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 30,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.7124,
          "se": 0.00452643612569536,
          "ci_low": 0.703528185193637,
          "ci_high": 0.721271814806363,
          "theory": 0.706316242719269,
          "python_fraction": "9155292769247515688463664204581601330417463671119878183963440529188469/12962030625262519859085092767427552277425499342208403503894805908203125",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 50,
          "d": 365,
          "n_sim": 10000,
          "estimate": 0.9685,
          "se": 0.00174664678741868,
          "ci_low": 0.965076572296659,
          "ci_high": 0.971923427703341,
          "theory": 0.970373579577988,
          "python_fraction": "7089559865579534365339355463375173405436453685300666030303258890566778889679390456389542412687952202890922699306118801/7306010813549515310358093277059651246342214174497508156711617142094873581852472030624097938198246993124485015869140625",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 12,
          "d": 100,
          "n_sim": 10000,
          "estimate": 0.495,
          "se": 0.00499974999374969,
          "ci_low": 0.485200490012251,
          "ci_high": 0.504799509987749,
          "theory": 0.496846635846209,
          "python_fraction": "194080717127425363/390625000000000000",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 13,
          "d": 100,
          "n_sim": 10000,
          "estimate": 0.5522,
          "se": 0.00497267694506691,
          "ci_low": 0.542453553187669,
          "ci_high": 0.561946446812331,
          "theory": 0.557225039544664,
          "python_fraction": "2720825388401678993/4882812500000000000",
          "pass_4se": true
        },
        {
          "scenario": "shared",
          "n": null,
          "k": 8,
          "d": 7,
          "n_sim": 10000,
          "estimate": 1.0,
          "se": 0.0,
          "ci_low": 1.0,
          "ci_high": 1.0,
          "theory": 1.0,
          "python_fraction": "1",
          "pass_4se": true
        }
      ],
      "coverage": {
        "rate": 0.946,
        "n_sim": 1000,
        "n_rep": 1000
      },
      "figures": {
        "convergence": "assets/img/r_level2_convergence.png",
        "coverage": "assets/img/r_level2_coverage.png",
        "curve": "assets/img/r_level2_curve.png"
      },
      "csv": "R/output/level2_birthday.csv",
      "csv_sha256": "ac586761f78b01575cbb2f36415ea61261115bac656104af38b469dcf2fa33f9"
    },
    "3": {
      "rows": [
        {
          "scenario": "mean",
          "n": 1,
          "k": null,
          "d": null,
          "n_sim": 10000,
          "estimate": 1.0,
          "se": 0.0,
          "ci_low": 1.0,
          "ci_high": 1.0,
          "theory": 1.0,
          "python_fraction": "1",
          "pass_4se": true
        },
        {
          "scenario": "mean",
          "n": 2,
          "k": null,
          "d": null,
          "n_sim": 10000,
          "estimate": 2.9897,
          "se": 0.0143352691287642,
          "ci_low": 2.96160287250762,
          "ci_high": 3.01779712749238,
          "theory": 3.0,
          "python_fraction": "3",
          "pass_4se": true
        },
        {
          "scenario": "mean",
          "n": 6,
          "k": null,
          "d": null,
          "n_sim": 10000,
          "estimate": 14.6468,
          "se": 0.0621400926545134,
          "ci_low": 14.5250054183972,
          "ci_high": 14.7685945816028,
          "theory": 14.7,
          "python_fraction": "147/10",
          "pass_4se": true
        },
        {
          "scenario": "mean",
          "n": 10,
          "k": null,
          "d": null,
          "n_sim": 10000,
          "estimate": 29.1801,
          "se": 0.111497486823501,
          "ci_low": 28.9615649258259,
          "ci_high": 29.3986350741741,
          "theory": 29.2896825396825,
          "python_fraction": "7381/252",
          "pass_4se": true
        },
        {
          "scenario": "mean",
          "n": 20,
          "k": null,
          "d": null,
          "n_sim": 10000,
          "estimate": 72.1262,
          "se": 0.239655483624062,
          "ci_low": 71.6564752520968,
          "ci_high": 72.5959247479032,
          "theory": 71.9547931428736,
          "python_fraction": "279175675/3879876",
          "pass_4se": true
        }
      ],
      "coverage": {
        "rate": 0.958,
        "n_sim": 1000,
        "n_rep": 1000
      },
      "figures": {
        "convergence": "assets/img/r_level3_convergence.png",
        "coverage": "assets/img/r_level3_coverage.png",
        "histogram": "assets/img/r_level3_histogram.png"
      },
      "csv": "R/output/level3_coupon.csv",
      "csv_sha256": "5303f7fdbf3913d386301fd7dde051689fea15451129533ac8615e3842b9f549"
    },
    "4": {
      "rows": [
        {
          "scenario": "one_alarm_p01",
          "n": null,
          "k": 1,
          "d": null,
          "n_sim": 11681,
          "estimate": 0.163170961390292,
          "se": 0.00341900546741372,
          "ci_low": 0.156469710674161,
          "ci_high": 0.169872212106423,
          "theory": 0.161016949152542,
          "python_fraction": "19/118",
          "pass_4se": true
        },
        {
          "scenario": "one_alarm_p10",
          "n": null,
          "k": 1,
          "d": null,
          "n_sim": 28196,
          "estimate": 0.674528301886792,
          "se": 0.00279037744126786,
          "ci_low": 0.669059162101907,
          "ci_high": 0.679997441671678,
          "theory": 0.678571428571428,
          "python_fraction": "19/28",
          "pass_4se": true
        },
        {
          "scenario": "two_alarms_p01",
          "n": null,
          "k": 2,
          "d": null,
          "n_sim": 2305,
          "estimate": 0.787418655097614,
          "se": 0.00852177297404745,
          "ci_low": 0.770715980068481,
          "ci_high": 0.804121330126747,
          "theory": 0.784782608695652,
          "python_fraction": "361/460",
          "pass_4se": true
        },
        {
          "scenario": "prev0",
          "n": null,
          "k": 1,
          "d": null,
          "n_sim": 9890,
          "estimate": 0.0,
          "se": 0.0,
          "ci_low": 0.0,
          "ci_high": 0.0,
          "theory": 0.0,
          "python_fraction": "0",
          "pass_4se": true
        },
        {
          "scenario": "perfect",
          "n": null,
          "k": 1,
          "d": null,
          "n_sim": 2062,
          "estimate": 1.0,
          "se": 0.0,
          "ci_low": 1.0,
          "ci_high": 1.0,
          "theory": 1.0,
          "python_fraction": "1",
          "pass_4se": true
        }
      ],
      "coverage": {
        "rate": 0.959,
        "n_sim": 1000,
        "n_rep": 1000
      },
      "figures": {
        "convergence": "assets/img/r_level4_convergence.png",
        "coverage": "assets/img/r_level4_coverage.png",
        "frequency": "assets/img/r_level4_frequency.png"
      },
      "csv": "R/output/level4_bayes.csv",
      "csv_sha256": "eb05b182258f7c7e9709f06d916749feb6b0beb06eb26b777da1614363b249d4"
    }
  }
};
