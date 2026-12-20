"""第 1 關測試：已知答案、窮舉與公式一致、邊界與異常、模擬誤差。"""
from fractions import Fraction
import math

import pytest

from forest_prob import monty


# ---------- 已知答案（手算） ----------
@pytest.mark.parametrize("n, k, stay, switch", [
    (3, 1, Fraction(1, 3), Fraction(2, 3)),    # 經典版
    (4, 1, Fraction(1, 4), Fraction(3, 8)),
    (4, 2, Fraction(1, 4), Fraction(3, 4)),
    (5, 3, Fraction(1, 5), Fraction(4, 5)),    # 後測變化題
    (10, 8, Fraction(1, 10), Fraction(9, 10)),
])
def test_known_values(n, k, stay, switch):
    assert monty.p_stay(n, k) == stay
    assert monty.p_switch(n, k) == switch


@pytest.mark.parametrize("n", range(3, 21))
def test_open_until_one_left_sums_to_one(n):
    """老師開到只剩一個洞時，換與不換的機率加起來是 1。"""
    k = monty.default_k(n)
    assert monty.p_stay(n, k) + monty.p_switch(n, k) == 1


# ---------- 獨立方法：窮舉 = 公式 ----------
@pytest.mark.parametrize("n, k", [(n, k) for n in range(3, 8) for k in range(1, n - 1)])
def test_enumeration_matches_formula(n, k):
    stay, switch = monty.enumerate_probs(n, k)
    assert stay == monty.p_stay(n, k)
    assert switch == monty.p_switch(n, k)


# ---------- 邊界 ----------
def test_smallest_valid_case():
    assert monty.p_switch(3, 1) == Fraction(2, 3)


def test_switch_always_at_least_stay():
    for n in range(3, 12):
        for k in range(1, n - 1):
            assert monty.p_switch(n, k) >= monty.p_stay(n, k)


# ---------- 異常 ----------
@pytest.mark.parametrize("n, k", [(2, 1), (1, 1), (0, 1), (-3, 1), (3, 0), (3, 2), (5, 4), (5, -1)])
def test_invalid_values_raise_value_error(n, k):
    with pytest.raises(ValueError):
        monty.p_switch(n, k)


@pytest.mark.parametrize("n, k", [(3.0, 1), ("3", 1), (3, 1.5), (True, 1), (None, 1)])
def test_non_integer_raises_type_error(n, k):
    with pytest.raises(TypeError):
        monty.p_switch(n, k)


@pytest.mark.parametrize("n_sim", [0, -10, 2.5, True])
def test_simulate_rejects_bad_n_sim(n_sim):
    with pytest.raises(ValueError):
        monty.simulate(3, 1, n_sim)


# ---------- 模擬：可重現、誤差在容差內 ----------
def test_simulation_reproducible():
    assert monty.simulate(3, 1, 500, seed=1) == monty.simulate(3, 1, 500, seed=1)


@pytest.mark.parametrize("n, k", [(3, 1), (4, 1), (5, 3)])
def test_simulation_close_to_theory(n, k):
    n_sim = 20000
    stay_wins, switch_wins = monty.simulate(n, k, n_sim)
    for wins, p in ((stay_wins, monty.p_stay(n, k)), (switch_wins, monty.p_switch(n, k))):
        se = math.sqrt(float(p) * (1 - float(p)) / n_sim)
        assert abs(wins / n_sim - float(p)) < 4 * se
