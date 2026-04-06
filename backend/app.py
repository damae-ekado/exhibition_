from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def root():
    return {"message": "위성 궤도 분석 API"}

# 분석 엔드포인트 예시
@app.post("/analyze")
def analyze():
    # 기존 main.py 로직 연결
    return {"status": "ok"}
