"""第 4 關：狐狸探長的警報器（貝氏定理）。

森林裡有一部分動物是偷蜂蜜的盜賊（盛行率 p）。警報器：
- 敏感度 s：盜賊經過時，警報響的機率；
- 誤報率 f：一般動物經過時，警報（誤）響的機率。
問：警報響了，這隻動物真的是盜賊的機率 P(盜賊 | 響)？

與 R 不同的方法：
- R 的理論值用貝氏公式 P = p·s^m / [p·s^m + (1 − p)·f^m]（m = 連續響幾次，假設每次警報互相獨立）；
- Python 交叉驗證改用「自然頻率表」：取一個能讓所有人數都是整數的動物總數，
  逐格數出「盜賊且響」「一般動物且響」各幾隻，再相除（全部是整數與分數，沒有小數誤差）。
"""
from fractions import Fraction
from math import lcm
import random

# R 輸出 csv 的情境名稱 → 參數（盛行率、敏感度、誤報率、連續響幾次）
SCENARIOS = {
    "one_alarm_p01": (Fraction(1, 100), Fraction(95, 100), Fraction(5, 100), 1),
    "one_alarm_p10": (Fraction(10, 100), Fraction(95, 100), Fraction(5, 100), 1),
    "two_alarms_p01": (Fraction(1, 100), Fraction(95, 100), Fraction(5, 100), 2),
    "prev0": (Fraction(0), Fraction(95, 100), Fraction(5, 100), 1),
    "perfect": (Fraction(1, 100), Fraction(1), Fraction(0), 1),
}


def _prob(name, value):
    if isinstance(value, bool) or not isinstance(value, (int, Fraction)):
        raise TypeError(f"{name} 請用 Fraction 或整數表示，收到 {value!r}")
    value = Fraction(value)
    if not 0 <= value <= 1:
        raise ValueError(f"{name} 必須在 0 到 1 之間，收到 {value}")
    return value


def _alarms(m):
    if isinstance(m, bool) or not isinstance(m, int) or m < 1:
        raise ValueError(f"連續響的次數 m 必須是正整數，收到 {m!r}")
    return m


def posterior(prevalence, sensitivity, false_positive, alarms=1):
    """貝氏公式：連續響 alarms 次後是盜賊的機率（精確分數）。"""
    p = _prob("盛行率", prevalence)
    s = _prob("敏感度", sensitivity)
    f = _prob("誤報率", false_positive)
    m = _alarms(alarms)
    hit = p * s ** m
    false_hit = (1 - p) * f ** m
    if hit + false_hit == 0:
        raise ValueError("在這組參數下警報永遠不會響，條件機率沒有定義")
    return hit / (hit + false_hit)


def frequency_table(prevalence, sensitivity, false_positive, alarms=1):
    """自然頻率表：回傳 dict（總數、盜賊、一般動物、盜賊且響、一般動物且響），全部是整數。

    總數取所有機率分母的最小公倍數（再乘到每格都是整數為止），所以不需要四捨五入。
    """
    p = _prob("盛行率", prevalence)
    s = _prob("敏感度", sensitivity)
    f = _prob("誤報率", false_positive)
    m = _alarms(alarms)
    cells = [p, p * s ** m, (1 - p), (1 - p) * f ** m]
    total = 1
    for c in cells:
        total = lcm(total, c.denominator)
    table = {
        "total": total,
        "thieves": p * total,
        "innocent": (1 - p) * total,
        "thief_alarm": p * s ** m * total,
        "innocent_alarm": (1 - p) * f ** m * total,
    }
    assert all(v.denominator == 1 for v in table.values() if isinstance(v, Fraction))
    return {k: int(v) for k, v in table.items()}


def posterior_by_counting(prevalence, sensitivity, false_positive, alarms=1):
    """用自然頻率表數出來的 P(盜賊 | 響)（與 posterior 是不同的算法）。"""
    t = frequency_table(prevalence, sensitivity, false_positive, alarms)
    rang = t["thief_alarm"] + t["innocent_alarm"]
    if rang == 0:
        raise ValueError("在這組參數下警報永遠不會響，條件機率沒有定義")
    return Fraction(t["thief_alarm"], rang)


def scenario_value(name):
    """R 情境名稱對應的精確值（用自然頻率表）。"""
    if name not in SCENARIOS:
        raise KeyError(f"第 4 關沒有情境 {name!r}")
    return posterior_by_counting(*SCENARIOS[name])


def simulate(prevalence, sensitivity, false_positive, alarms, n_animals, seed=20261217):
    """Python 亂數模擬 n_animals 隻動物，回傳 (警報響的隻數, 其中真的是盜賊的隻數)。"""
    p = float(_prob("盛行率", prevalence))
    s = float(_prob("敏感度", sensitivity))
    f = float(_prob("誤報率", false_positive))
    m = _alarms(alarms)
    if isinstance(n_animals, bool) or not isinstance(n_animals, int) or n_animals < 1:
        raise ValueError("動物隻數必須是正整數")
    rng = random.Random(seed)
    rang = thieves = 0
    for _ in range(n_animals):
        thief = rng.random() < p
        rate = s if thief else f
        if all(rng.random() < rate for _ in range(m)):
            rang += 1
            thieves += thief
    return rang, thieves
