from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routers import analyze

app = FastAPI(title="Satellite Orbit Analyzer")

# React 개발서버(5173)에서 오는 요청을 허용
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router, prefix="/api")

@app.get("/run")
def run():
    main()  # 기존 함수 그대로 호출
    return {"status": "done"}
