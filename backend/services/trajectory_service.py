import math

from config.constants import EARTH_ROTATION_RATE


def calculate_angular_distance(
    az1: float,
    alt1: float,
    az2: float,
    alt2: float,
) -> float:
    """
    방위각/고도 좌표 두 점 사이의 각거리를 계산한다. (deg)
    """
    az1, alt1, az2, alt2 = map(
        math.radians,
        [az1, alt1, az2, alt2]
    )

    cos_theta = (
        math.sin(alt1) * math.sin(alt2)
        + math.cos(alt1) * math.cos(alt2) * math.cos(az1 - az2)
    )

    # 수치 안정성 보정 — acos 범위(-1 ~ 1) 벗어나는 부동소수점 오류 방지
    cos_theta = max(-1.0, min(1.0, cos_theta))

    return math.degrees(math.acos(cos_theta))


def calculate_angular_velocity(
    delta_theta: float,
    delta_time: float,
) -> float:
    """
    각거리와 노출 시간으로 각속도를 계산한다. (deg/s)
    """
    if delta_time <= 0:
        raise ValueError("delta_time must be positive")

    return delta_theta / delta_time


def correct_angular_velocity(observed_velocity: float) -> float:
    """
    지구 자전에 의한 각속도 성분을 제거한다.
    """
    return observed_velocity - EARTH_ROTATION_RATE