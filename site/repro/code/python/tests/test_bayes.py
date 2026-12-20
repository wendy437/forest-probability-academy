"""第 4 關測試：已知答案、兩種算法一致、自然頻率表、邊界（0 與 1）與異常、模擬誤差。"""
from fractions import Fraction as F
import math

import pytest

from forest_prob import bayes

S, FP = F(95, 100), F(5, 100)


# ---------- 已知答案 ----------
def test_one_alarm_one_percent():
    """前測：盛行率 1%、敏感度 95%、誤報率 5% → 19/118 ≈ 16.1%。"""
    assert bayes.posterior(F(1, 100), S, FP) == F(19, 118)
    assert round(float(F(19, 118)), 3) == 0.161


def test_one_alarm_ten_percent():
    """後測：盛行率 10% → 19/28 ≈ 67.9%。"""
    assert bayes.posterior(F(1, 10), S, FP) == F(19, 28)


def test_two_alarms():
    """連響兩次（假設兩次互相獨立）→ 361/460 ≈ 78.5%。"""
    assert bayes.posterior(F(1, 100), S, FP, alarms=2) == F(361, 460)


def test_natural_frequency_table_10000():
    t = bayes.frequency_table(F(1, 100), S, FP)
    assert t["total"] % 100 == 0
    scale = t["total"] // 2000
    # 每 2,000 隻：20 隻盜賊、19 隻響；1,980 隻一般動物、99 隻誤響
    assert (t["thieves"], t["thief_alarm"], t["innocent"], t["innocent_alarm"]) == \
        (20 * scale, 19 * scale, 1980 * scale, 99 * scale)


# ---------- 獨立方法：公式 = 數自然頻率 ----------
@pytest.mark.parametrize("p", [F(1, 1000), F(1, 100), F(1, 20), F(1, 10), F(1, 2), F(9, 10)])
@pytest.mark.parametrize("m", [1, 2, 3])
def test_formula_matches_counting(p, m):
    assert bayes.posterior(p, S, FP, m) == bayes.posterior_by_counting(p, S, FP, m)


@pytest.mark.parametrize("name", list(bayes.SCENARIOS))
def test_scenario_values(name):
    assert bayes.scenario_value(name) == bayes.posterior(*bayes.SCENARIOS[name])


# ---------- 邊界：機率剛好是 0 或 1 ----------
def test_no_thieves_means_zero():
    assert bayes.posterior(0, S, FP) == 0
    assert bayes.scenario_value("prev0") == 0


def test_perfect_detector_means_one():
    assert bayes.posterior(F(1, 100), 1, 0) == 1
    assert bayes.scenario_value("perfect") == 1


def test_everyone_is_thief_means_one():
    assert bayes.posterior(1, S, FP) == 1


def test_more_alarms_more_sure():
    values = [bayes.posterior(F(1, 100), S, FP, m) for m in range(1, 6)]
    assert all(a < b for a, b in zip(values, values[1:]))


def test_useless_detector_gives_prior():
    """敏感度 = 誤報率時，警報沒有資訊，答案等於盛行率。"""
    assert bayes.posterior(F(3, 100), F(1, 2), F(1, 2)) == F(3, 100)


# ---------- 異常輸入 ----------
def test_alarm_never_rings_is_undefined():
    with pytest.raises(ValueError):
        bayes.posterior(0, S, 0)
    with pytest.raises(ValueError):
        bayes.posterior_by_counting(F(1, 100), 0, 0)


@pytest.mark.parametrize("bad", [F(-1, 100), F(101, 100), 2])
def test_probability_out_of_range(bad):
    with pytest.raises(ValueError):
        bayes.posterior(bad, S, FP)


@pytest.mark.parametrize("bad", [0.01, "0.01", True, None])
def test_probability_must_be_fraction(bad):
    with pytest.raises(TypeError):
        bayes.posterior(bad, S, FP)


@pytest.mark.parametrize("bad", [0, -1, 1.5, True])
def test_alarms_must_be_positive_integer(bad):
    with pytest.raises(ValueError):
        bayes.posterior(F(1, 100), S, FP, bad)


def test_unknown_scenario():
    with pytest.raises(KeyError):
        bayes.scenario_value("three_alarms")


@pytest.mark.parametrize("bad", [0, -5, 2.5, True])
def test_simulate_rejects_bad_count(bad):
    with pytest.raises(ValueError):
        bayes.simulate(F(1, 100), S, FP, 1, bad)


# ---------- 模擬：誤差在 4 個標準誤內、可重現 ----------
@pytest.mark.parametrize("p, m", [(F(1, 100), 1), (F(1, 10), 1), (F(1, 100), 2)])
def test_simulation_close_to_theory(p, m):
    rang, thieves = bayes.simulate(p, S, FP, m, 200_000)
    est = thieves / rang
    theory = float(bayes.posterior(p, S, FP, m))
    se = math.sqrt(theory * (1 - theory) / rang)
    assert abs(est - theory) <= 4 * se


def test_simulation_boundaries_exact():
    rang, thieves = bayes.simulate(0, S, FP, 1, 20_000)
    assert rang > 0 and thieves == 0
    rang, thieves = bayes.simulate(F(1, 100), 1, 0, 1, 20_000)
    assert rang > 0 and thieves == rang


def test_simulation_reproducible():
    assert bayes.simulate(F(1, 100), S, FP, 1, 5000, seed=3) == bayes.simulate(F(1, 100), S, FP, 1, 5000, seed=3)
