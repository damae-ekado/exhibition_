import math

from config.constants import EARTH_MU


def calculate_inclination(
    delta_ra: float,
    delta_dec: float,
    mean_dec: float,
) -> float:
    """
    적경/적위 변화량으로 궤도 경사각을 추정한다. (deg)

    공식: i ≈ arctan(Δδ / (Δα · cos δ_mean))
    """
    delta_ra_rad = math.radians(delta_ra)
    delta_dec_rad = math.radians(delta_dec)
    mean_dec_rad = math.radians(mean_dec)

    if delta_ra_rad == 0:
        raise ValueError("delta_ra가 0입니다. 두 점이 동일 경선 위에 있습니다.")

    inclination = math.atan(
        delta_dec_rad / (delta_ra_rad * math.cos(mean_dec_rad))
    )

    return math.degrees(inclination)


def calculate_orbital_period(radius: float) -> float:
    """
    케플러 제3법칙으로 공전 주기를 계산한다.

    T = 2π √(r³ / μ)
    radius: 궤도 반경 (m)
    반환값: 공전 주기 (초)
    """
    return 2 * math.pi * math.sqrt(radius ** 3 / EARTH_MU)