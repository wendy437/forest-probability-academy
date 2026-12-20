"""第 3 關：小熊集蜂蜜貼紙（集券問題，共 n 種貼紙）。

每罐蜂蜜隨機附 1 張貼紙（n 種機會相同、每罐獨立），平均要買幾罐才能集滿？

與 R 不同的方法：
- R 的理論值用 E = n·H_n（H_n = 1 + 1/2 + … + 1/n）；
- Python 交叉驗證改用「排容原理」：
    P(T ≤ t) = Σ_{j=0}^{n} (−1)^j C(n, j) (1 − j/n)^t
    E[T]     = Σ_{j=1}^{n} (−1)^{j+1} C(n, j) · n/j
  全部用 Fraction 算精確分數；n 很小時再用「列出所有貼紙序列」窮舉驗證分布。
"""
from fractions import Fraction
from itertools import product
from math import comb
import random

ENUMERATION_LIMIT = 200_000   # n^t 超過這個數就不窮舉


def _check_n(n):
    """n：貼紙種類數，整數且 ≥ 1。"""
    if isinstance(n, bool) or not isinstance(n, int):
        raise TypeError(f"貼紙種類 n 必須是整數，收到 {n!r}")
    if n < 1:
        raise ValueError(f"貼紙種類 n 至少要 1，收到 {n}")


def _check_t(t):
    if isinstance(t, bool) or not isinstance(t, int):
        raise TypeError(f"罐數 t 必須是整數，收到 {t!r}")
    if t < 0:
        raise ValueError(f"罐數 t 不可為負，收到 {t}")


def harmonic(n):
    """H_n = 1 + 1/2 + … + 1/n（精確分數）。"""
    _check_n(n)
    return sum((Fraction(1, i) for i in range(1, n + 1)), Fraction(0))


def expected_jars(n):
    """平均罐數 E[T] = n·H_n（課本公式）。"""
    return n * harmonic(n)


def variance_jars(n):
    """罐數的變異數 Var[T] = n² Σ 1/i² − n·H_n。"""
    _check_n(n)
    sq = sum((Fraction(1, i * i) for i in range(1, n + 1)), Fraction(0))
    return n * n * sq - n * harmonic(n)


def expected_inclusion_exclusion(n):
    """用排容原理算平均罐數（與 n·H_n 是不同的推導，作為獨立方法）。"""
    _check_n(n)
    total = Fraction(0)
    for j in range(1, n + 1):
        total += (-1) ** (j + 1) * comb(n, j) * Fraction(n, j)
    return total


def cdf(n, t):
    """P(T ≤ t)：買 t 罐以內就集滿的機率（排容原理，精確分數）。"""
    _check_n(n)
    _check_t(t)
    total = Fraction(0)
    for j in range(n + 1):
        total += (-1) ** j * comb(n, j) * Fraction(n - j, n) ** t
    return total


def pmf(n, t):
    """P(T = t)：剛好第 t 罐集滿的機率。"""
    _check_t(t)
    if t == 0:
        return cdf(n, 0)
    return cdf(n, t) - cdf(n, t - 1)


def enumerate_cdf(n, t):
    """窮舉所有 n^t 種貼紙序列，數出「全部種類都出現」的比例（精確分數）。"""
    _check_n(n)
    _check_t(t)
    if n ** t > ENUMERATION_LIMIT:
        raise ValueError(f"n^t = {n ** t} 太大，不適合窮舉")
    total = full = 0
    for seq in product(range(n), repeat=t):
        total += 1
        if len(set(seq)) == n:
            full += 1
    return Fraction(full, total)


def jars_for_probability(n, p):
    """最少要準備幾罐，集滿的機率才會 ≥ p（0 < p < 1）。"""
    _check_n(n)
    p = Fraction(p)
    if not 0 < p < 1:
        raise ValueError("p 必須介於 0 和 1 之間（不含端點）")
    t = n
    while cdf(n, t) < p:
        t += 1
    return t


def collect_once(n, rng):
    """模擬集滿一次，回傳買了幾罐。"""
    seen = set()
    jars = 0
    while len(seen) < n:
        seen.add(rng.randrange(n))
        jars += 1
    return jars


def simulate(n, n_sim, seed=20261217):
    """用 Python 亂數模擬 n_sim 次，回傳每次的罐數清單。"""
    _check_n(n)
    if isinstance(n_sim, bool) or not isinstance(n_sim, int) or n_sim < 1:
        raise ValueError("模擬次數必須是正整數")
    rng = random.Random(seed)
    return [collect_once(n, rng) for _ in range(n_sim)]
