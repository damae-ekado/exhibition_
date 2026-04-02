from fastapi import APIRouter, UploadFile, File, BackgroundTasks
from schemas.analysis_schema import JobStatus
from services.analysis_service import run_analysis
import uuid, shutil, os

router = APIRouter()

# 메모리에 job 상태 임시 저장 (나중에 DB로 교체 가능)
jobs: dict[str, JobStatus] = {}

@router.post("/analyze", response_model=JobStatus)
async def start_analysis(
    background_tasks: BackgroundTasks,
    fits_file: UploadFile = File(...),
    region_file: UploadFile = File(...),
):
    job_id = str(uuid.uuid4())

    # 업로드 파일 임시 저장
    os.makedirs("tmp", exist_ok=True)
    fits_path = f"tmp/{job_id}.fits"
    region_path = f"tmp/{job_id}.reg"

    with open(fits_path, "wb") as f:
        shutil.copyfileobj(fits_file.file, f)
    with open(region_path, "wb") as f:
        shutil.copyfileobj(region_file.file, f)

    # job 초기 상태 등록
    jobs[job_id] = JobStatus(job_id=job_id, status="processing", step="분석 시작 중...")

    # 백그라운드에서 분석 실행 (Astrometry API 대기 동안 응답이 블록되지 않음)
    background_tasks.add_task(run_analysis, job_id, fits_path, region_path, jobs)

    return jobs[job_id]


@router.get("/status/{job_id}", response_model=JobStatus)
def get_status(job_id: str):
    if job_id not in jobs:
        return JobStatus(job_id=job_id, status="error", error="Job not found")
    return jobs[job_id]