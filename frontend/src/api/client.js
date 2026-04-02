import axios from 'axios'

// FITS + region 파일을 업로드하고 job_id를 받아옴
export async function startAnalysis(fitsFile, regionFile) {
  const formData = new FormData()
  formData.append('fits_file', fitsFile)
  formData.append('region_file', regionFile)

  const res = await axios.post('/api/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res.data  // { job_id, status, step }
}

// 분석 진행 상태 조회
export async function getStatus(jobId) {
  const res = await axios.get(`/api/status/${jobId}`)
  return res.data  // { job_id, status, step, result? }
}