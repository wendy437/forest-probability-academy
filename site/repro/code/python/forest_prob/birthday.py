"""第 2 關：森林生日派對（生日問題，推廣到一年 d 天）。

與 R 不同的方法：
- 公式：P(至少兩隻同一天生日) = 1 − ∏_{i=0}^{k−1} (d − i)/d，用 Fraction 算精確分數；
- 窮舉：d、k 很小時列出全部 d^k 種生日組合，數出「有重複」的組合數，不用亂數。
"""
from fractions import Fraction
from itertools import product
import random

ENUMERATION_LIMIT = 200_000   # d^k 超過這個數就不窮舉（太慢）


def _check(k, d):
    """k：動物隻數，整數且 ≥ 0；d：一年天數，整數且 ≥ 1。"""
    for name, value in (("k", k), ("d", d)):
        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError(f"{name} 必須是整數，收到 {value!r}")
    if d < 1:
        raise ValueError(f"一年天數 d 至少要 1，收到 {d}")
    if k < 0:
        raise ValueError(f"動物隻數 k 不可為負，收到 {k}")


def p_shared(k, d=365):
    """至少兩隻同一天生日的精確機率。k ≤ 1 時為 0；k > d 時為 1（鴿籠原理）。"""
    _check(k, d)
    if k > d:
        return Fraction(1)
    all_different = Fraction(1)
    for i in range(k):
        all_different *= Fraction(d - i, d)
    return 1 - all_different


def k_star(d=365):
    """最少要幾隻，同一天生日的機率才會 ≥ 1/2。"""
    _check(0, d)
    k = 0
    while p_shared(k, d) < Fraction(1, 2):
        k += 1
    return k


def enumerate_prob(k, d):
    """窮舉全部 d^k 種生日組合，回傳有重複的比例（精確分數）。"""
    _check(k, d)
    if d ** k > ENUMERATION_LIMIT:
        raise ValueError(f"d^k = {d ** k} 太大，不適合窮舉")
    total = shared = 0
    for days in product(range(d), repeat=k):
        total += 1
        if len(set(days)) < k:
            shared += 1
    return Fraction(shared, total)


def simulate(k, d, n_sim, seed=20261217):
    """用 Python 亂數模擬，回傳「有人同一天生日」的次數。"""
    _check(k, d)
    if isinstance(n_sim, bool) or not isinstance(n_sim, int) or n_sim < 1:
        raise ValueError("模擬次數必須是正整數")
    rng = random.Random(seed)
    hits = 0
    for _ in range(n_sim):
        days = [rng.randrange(d) for _ in range(k)]
        hits += len(set(days)) < k
    return hits
