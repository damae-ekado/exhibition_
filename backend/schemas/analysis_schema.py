from pydantic import BaseModel
from typing import Optional

class AnalysisResult(BaseModel):
    angular_distance: float      # 각거리 (deg)
    angular_velocity: float      # 각속도 (deg/s)
    corrected_velocity: float    # 지구 자전 보정 각속도
    inclination: float           # 궤도 경사각 (deg)
    orbital_period_min: float    # 추정 공전 주기 (분)

class JobStatus(BaseModel):
    job_id: str
    status: str                  # "processing" | "done" | "error"
    step: Optional[str] = None   # 현재 진행 단계 설명
    result: Optional[AnalysisResult] = None
    error: Optional[str] = None