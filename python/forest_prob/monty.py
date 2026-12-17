"""第 1 關：三個樹洞（蒙提霍爾問題，推廣到 n 個樹洞、老師打開 k 個空洞）。

與 R 不同的方法：
- 公式：用 fractions.Fraction 算出精確分數；
- 窮舉：列出所有（橡果位置, 第一次選擇, 老師開哪些洞, 換到哪個洞）並加權相加，
  不用任何亂數，結果是精確分數，可用來檢查公式。
"""
from fractions import Fraction
from itertools import combinations
import random


def _check(n, k):
    """檢查參數：n ≥ 3 的整數，1 ≤ k ≤ n − 2 的整數。"""
    for name, value in (("n", n), ("k", k)):
        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError(f"{name} 必須是整數，收到 {value!r}")
    if n < 3:
        raise ValueError(f"樹洞數 n 至少要 3，收到 {n}")
    if not 1 <= k <= n - 2:
        raise ValueError(f"老師開的洞數 k 必須在 1 到 {n - 2} 之間，收到 {k}")


def default_k(n):
    """網站預設：老師開到只剩一個洞可以換，也就是 k = n − 2。"""
    _check(n, max(1, n - 2))
    return n - 2


def p_stay(n, k):
    """不換洞贏的機率 = 1/n。"""
    _check(n, k)
    return Fraction(1, n)


def p_switch(n, k):
    """換洞贏的機率 = (n−1) / [n (n−1−k)]。"""
    _check(n, k)
    return Fraction(n - 1, n * (n - 1 - k))


def enumerate_probs(n, k):
    """窮舉所有情況，回傳 (不換贏的機率, 換贏的機率)，都是精確分數。

    每種情況的機率 = 1/n（橡果位置）× 1/n（第一次選擇）
                   × 1/(老師可選的開洞組合數) × 1/(可以換過去的洞數)。
    """
    _check(n, k)
    stay = Fraction(0)
    switch = Fraction(0)
    doors = range(n)
    for prize in doors:
        for choice in doors:
            base = Fraction(1, n * n)
            # 老師只能開「不是你選的、也沒有橡果」的洞
            can_open = [d for d in doors if d != choice and d != prize]
            open_sets = list(combinations(can_open, k))
            for opened in open_sets:
                w_open = base / len(open_sets)
                if choice == prize:
                    stay += w_open
                remaining = [d for d in doors if d != choice and d not in opened]
                for target in remaining:
                    if target == prize:
                        switch += w_open / len(remaining)
    return stay, switch


def simulate(n, k, n_sim, seed=20261217):
    """用 Python 的亂數做小規模模擬（交叉驗證用，與 R 的亂數方法不同）。

    回傳 (不換贏的次數, 換贏的次數)。
    """
    _check(n, k)
    if isinstance(n_sim, bool) or not isinstance(n_sim, int) or n_sim < 1:
        raise ValueError("模擬次數必須是正整數")
    rng = random.Random(seed)
    stay_wins = switch_wins = 0
    doors = list(range(n))
    for _ in range(n_sim):
        prize = rng.randrange(n)
        choice = rng.randrange(n)
        can_open = [d for d in doors if d != choice and d != prize]
        opened = set(rng.sample(can_open, k))
        remaining = [d for d in doors if d != choice and d not in opened]
        target = rng.choice(remaining)
        stay_wins += (choice == prize)
        switch_wins += (target == prize)
    return stay_wins, switch_wins
