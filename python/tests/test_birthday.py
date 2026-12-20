"""第 2 關測試：已知答案、窮舉與公式一致、邊界（0 與 1）與異常、模擬誤差。"""
from fractions import Fraction
import math

import pytest

from forest_prob import birthday


# ---------- 已知答案 ----------
def test_classic_365_values():
    assert round(float(birthday.p_shared(22, 365)), 4) == 0.4757
    assert round(float(birthday.p_shared(23, 365)), 4) == 0.5073
    assert birthday.k_star(365) == 23


@pytest.mark.parametrize("d, expected", [(2, 2), (7, 4), (12, 5), (100, 13), (365, 23)])
def test_k_star(d, expected):
    assert birthday.k_star(d) == expected


def test_post_test_d100():
    """後測 d = 100：13 隻剛好過半，12 隻還沒過半。"""
    assert birthday.p_shared(13, 100) >= Fraction(1, 2) > birthday.p_shared(12, 100)


# ---------- 邊界：機率剛好是 0 或 1 ----------
@pytest.mark.parametrize("k", [0, 1])
def test_zero_or_one_animal_is_zero(k):
    assert birthday.p_shared(k, 365) == 0


@pytest.mark.parametrize("k, d", [(366, 365), (8, 7), (2, 1), (3, 2)])
def test_more_animals_than_days_is_one(k, d):
    assert birthday.p_shared(k, d) == 1


def test_k_equals_d_is_not_one():
    """k = d 時仍可能全部不同天（機率 d!/d^d），所以小於 1。"""
    assert birthday.p_shared(7, 7) == 1 - Fraction(math.factorial(7), 7 ** 7)


# ---------- 獨立方法：窮舉 = 公式 ----------
@pytest.mark.parametrize("k", range(0, 6))
def test_enumeration_matches_formula_d4(k):
    assert birthday.enumerate_prob(k, 4) == birthday.p_shared(k, 4)


@pytest.mark.parametrize("k, d", [(3, 10), (4, 6), (5, 5), (2, 50)])
def test_enumeration_matches_formula_other(k, d):
    assert birthday.enumerate_prob(k, d) == birthday.p_shared(k, d)


def test_enumeration_refuses_huge_cases():
    with pytest.raises(ValueError):
        birthday.enumerate_prob(23, 365)


def test_probability_never_decreases_with_k():
    probs = [birthday.p_shared(k, 365) for k in range(0, 80)]
    assert all(a <= b for a, b in zip(probs, probs[1:]))


# ---------- 異常 ----------
@pytest.mark.parametrize("k, d", [(-1, 365), (3, 0), (3, -5)])
def test_invalid_values_raise_value_error(k, d):
    with pytest.raises(ValueError):
        birthday.p_shared(k, d)


@pytest.mark.parametrize("k, d", [(2.0, 365), ("23", 365), (23, 365.0), (True, 365), (None, 365)])
def test_non_integer_raises_type_error(k, d):
    with pytest.raises(TypeError):
        birthday.p_shared(k, d)


@pytest.mark.parametrize("n_sim", [0, -1, 1.5, False])
def test_simulate_rejects_bad_n_sim(n_sim):
    with pytest.raises(ValueError):
        birthday.simulate(23, 365, n_sim)


# ---------- 模擬 ----------
def test_simulation_reproducible():
    assert birthday.simulate(23, 365, 500, seed=3) == birthday.simulate(23, 365, 500, seed=3)


@pytest.mark.parametrize("k, d", [(23, 365), (13, 100), (4, 7)])
def test_simulation_close_to_theory(k, d):
    n_sim = 20000
    p = float(birthday.p_shared(k, d))
    se = math.sqrt(p * (1 - p) / n_sim)
    assert abs(birthday.simulate(k, d, n_sim) / n_sim - p) < 4 * se


def test_simulation_boundaries_exact():
    assert birthday.simulate(1, 365, 300) == 0
    assert birthday.simulate(8, 7, 300) == 300
