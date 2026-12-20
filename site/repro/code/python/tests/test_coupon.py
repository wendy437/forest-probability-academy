"""第 3 關測試：已知答案、兩種推導一致、窮舉驗證分布、邊界（n = 1）與異常、模擬誤差。"""
from fractions import Fraction
import math

import pytest

from forest_prob import coupon


# ---------- 已知答案 ----------
def test_six_stickers():
    """前測 n = 6：平均 14.7 罐（= 6 × 49/20）。"""
    assert coupon.expected_jars(6) == Fraction(147, 10)


def test_ten_stickers_post_test():
    """後測 n = 10：平均 7381/252 ≈ 29.29 罐。"""
    assert coupon.expected_jars(10) == Fraction(7381, 252)
    assert round(float(coupon.expected_jars(10)), 2) == 29.29


@pytest.mark.parametrize("n, h", [(1, Fraction(1)), (2, Fraction(3, 2)),
                                  (3, Fraction(11, 6)), (4, Fraction(25, 12))])
def test_harmonic(n, h):
    assert coupon.harmonic(n) == h


def test_variance_six():
    """n = 6 的變異數約 38.99。"""
    assert round(float(coupon.variance_jars(6)), 2) == 38.99


# ---------- 邊界：n = 1 一定第 1 罐就集滿 ----------
def test_one_sticker_is_always_one_jar():
    assert coupon.expected_jars(1) == 1
    assert coupon.variance_jars(1) == 0
    assert coupon.cdf(1, 0) == 0
    assert coupon.cdf(1, 1) == 1
    assert coupon.simulate(1, 50) == [1] * 50


@pytest.mark.parametrize("n", [2, 3, 6, 10])
def test_fewer_jars_than_types_cannot_finish(n):
    """罐數比種類少，不可能集滿：機率 0。"""
    assert coupon.cdf(n, n - 1) == 0
    assert coupon.cdf(n, 0) == 0


# ---------- 獨立方法：排容原理 = n·H_n ----------
@pytest.mark.parametrize("n", list(range(1, 16)) + [20, 30])
def test_inclusion_exclusion_matches_harmonic(n):
    assert coupon.expected_inclusion_exclusion(n) == coupon.expected_jars(n)


# ---------- 獨立方法：窮舉 = 排容原理的分布 ----------
@pytest.mark.parametrize("n, t", [(2, 2), (2, 5), (3, 3), (3, 6), (4, 4), (4, 7), (5, 7)])
def test_enumeration_matches_cdf(n, t):
    assert coupon.enumerate_cdf(n, t) == coupon.cdf(n, t)


def test_cdf_is_increasing_to_one():
    values = [coupon.cdf(6, t) for t in range(0, 200)]
    assert all(a <= b for a, b in zip(values, values[1:]))
    assert 1 - values[-1] < Fraction(1, 10**12)


@pytest.mark.parametrize("n", [2, 3, 6])
def test_pmf_sums_to_expectation(n):
    """Σ t·P(T = t) 收斂到 E[T]（取到尾端機率可忽略為止）。"""
    approx = sum(t * coupon.pmf(n, t) for t in range(1, 400))
    assert abs(float(approx) - float(coupon.expected_jars(n))) < 1e-9


def test_jars_for_probability():
    """n = 6 時，要幾罐才有一半機會集滿（中位數比平均 14.7 小，因為分布右偏）。"""
    t = coupon.jars_for_probability(6, Fraction(1, 2))
    assert coupon.cdf(6, t) >= Fraction(1, 2) > coupon.cdf(6, t - 1)
    assert t == 13


# ---------- 異常輸入 ----------
@pytest.mark.parametrize("bad", [0, -3])
def test_n_must_be_positive(bad):
    with pytest.raises(ValueError):
        coupon.expected_jars(bad)


@pytest.mark.parametrize("bad", [2.5, "6", True, None])
def test_n_must_be_integer(bad):
    with pytest.raises(TypeError):
        coupon.expected_jars(bad)


@pytest.mark.parametrize("bad", [-1, 1.5])
def test_t_must_be_nonnegative_integer(bad):
    with pytest.raises((TypeError, ValueError)):
        coupon.cdf(6, bad)


def test_enumeration_too_large():
    with pytest.raises(ValueError):
        coupon.enumerate_cdf(10, 10)


@pytest.mark.parametrize("bad", [0, -1, 1.5, True])
def test_simulate_needs_positive_runs(bad):
    with pytest.raises(ValueError):
        coupon.simulate(6, bad)


@pytest.mark.parametrize("p", [0, 1, Fraction(3, 2)])
def test_jars_for_probability_bad_p(p):
    with pytest.raises(ValueError):
        coupon.jars_for_probability(6, p)


# ---------- 模擬：誤差在 4 個標準誤內、可重現 ----------
@pytest.mark.parametrize("n", [2, 6, 10])
def test_simulation_close_to_theory(n):
    runs = 20_000
    values = coupon.simulate(n, runs)
    mean = sum(values) / runs
    se = math.sqrt(float(coupon.variance_jars(n)) / runs)
    assert abs(mean - float(coupon.expected_jars(n))) <= 4 * se
    assert min(values) >= n


def test_simulation_reproducible():
    assert coupon.simulate(6, 500, seed=1) == coupon.simulate(6, 500, seed=1)
