import os
import math
import traceback

from utils.fits_reader import (
    load_fits_file,
    get_wcs,
    has_valid_wcs,
    pixel_to_skycoord,
    extract_time_info,
)
from utils.astrometry_api import solve_astrometry
from utils.region_reader import load_region
from services.coordinate_service import convert_to_altaz
from services.trajectory_service import (
    calculate_angular_distance,
    calculate_angular_velocity,
    correct_angular_velocity,
)
from services.orbit_service import calculate_inclination, calculate_orbital_period
from config.constants import DEFAULT_LATITUDE, DEFAULT_LONGITUDE, EARTH_MU


def analyze_two_points(
    file_path: str,
    point1: tuple,
    point2: tuple,
    latitude: float,
    longitude: float,
) -> dict:
    """
    픽셀 좌표 두 점을 받아 궤도 파라미터를 계산한다.
    """
    image_data, header = load_fits_file(file_path)
    wcs = get_wcs(header)
    observation_time, exposure_time = extract_time_info(header)

    # 픽셀 → RA/DEC 변환
    ra1, dec1 = pixel_to_skycoord(point1[0], point1[1], wcs)
    ra2, dec2 = pixel_to_skycoord(point2[0], point2[1], wcs)

    # RA/DEC → Alt/Az 변환
    az1, alt1 = convert_to_altaz(ra1, dec1, observation_time, latitude, longitude)
    az2, alt2 = convert_to_altaz(ra2, dec2, observation_time, latitude, longitude)

    # 각거리 · 각속도 계산
    delta_theta = calculate_angular_distance(az1, alt1, az2, alt2)
    angular_velocity = calculate_angular_velocity(delta_theta, exposure_time)
    corrected_velocity = correct_angular_velocity(angular_velocity)

    # 궤도 경사각
    inclination = calculate_inclination(
        ra2 - ra1,
        dec2 - dec1,
        (dec1 + dec2) / 2,
    )

    # 공전 주기 추정
    # 각속도(deg/s) → 궤도 반경 역산 → 케플러 제3법칙
    # omega(rad/s) = sqrt(MU / r^3)  →  r = (MU / omega^2)^(1/3)
    omega_rad = math.radians(abs(corrected_velocity))
    if omega_rad > 0:
        orbital_radius = (EARTH_MU / omega_rad ** 2) ** (1 / 3)   # 단위: m
        period_sec = calculate_orbital_period(orbital_radius)
        orbital_period_min = period_sec / 60
    else:
        orbital_period_min = 0.0

    return {
        "angular_distance": delta_theta,
        "angular_velocity": angular_velocity,
        "corrected_velocity": corrected_velocity,
        "inclination": inclination,
        "orbital_period_min": orbital_period_min,
    }


def run_analysis(
    job_id: str,
    fits_path: str,
    region_path: str,
    jobs: dict,
) -> None:
    """
    BackgroundTasks에서 실행되는 전체 분석 파이프라인.
    단계별로 jobs[job_id].step 을 업데이트해서
    프론트 폴링 응답에 진행 상황이 반영된다.
    """

    def update_step(step: str):
        jobs[job_id].step = step

    solved_path = None  # finally 정리용

    try:
        # 1단계 — WCS 확인
        update_step("WCS 확인 중...")
        image_data, header = load_fits_file(fits_path)

        if not has_valid_wcs(header):
            update_step("Astrometry.net 풀이 요청 중... (최대 3분 소요)")
            solved_path = fits_path.replace(".fits", "_solved.fits")
            result_path = solve_astrometry(fits_path, solved_path)

            if result_path is None:
                raise RuntimeError(
                    "Astrometry 풀이 실패. 파일이 올바른 FITS 형식인지 확인해주세요."
                )

            fits_path = result_path  # 이후 분석은 solved 파일 사용

        # 2단계 — Region 파일 파싱
        update_step("좌표 파일 읽는 중...")
        (x1, y1), (x2, y2) = load_region(region_path)

        # 3단계 — 분석 실행
        update_step("궤도 파라미터 계산 중...")
        result = analyze_two_points(
            file_path=fits_path,
            point1=(x1, y1),
            point2=(x2, y2),
            latitude=DEFAULT_LATITUDE,
            longitude=DEFAULT_LONGITUDE,
        )

        # 4단계 — 완료
        from schemas.analysis_schema import AnalysisResult
        jobs[job_id].status = "done"
        jobs[job_id].step = "완료"
        jobs[job_id].result = AnalysisResult(**result)

    except Exception as e:
        jobs[job_id].status = "error"
        jobs[job_id].step = "오류 발생"
        jobs[job_id].error = str(e)
        traceback.print_exc()   # uvicorn 터미널에 스택 트레이스 출력

    finally:
        # 임시 파일 정리
        for path in [fits_path, region_path, solved_path]:
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except OSError:
                    pass