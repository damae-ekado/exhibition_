import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startAnalysis } from '../api/client'

export default function UploadPage() {
  const [fitsFile, setFitsFile] = useState(null)
  const [regionFile, setRegionFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit() {
    if (!fitsFile || !regionFile) return alert('파일을 모두 선택해주세요')
    setLoading(true)
    try {
      const { job_id } = await startAnalysis(fitsFile, regionFile)
      navigate(`/result/${job_id}`)
    } catch (e) {
      alert('업로드 실패: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0e1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, sans-serif',
    }}>
      {/* 별 배경 */}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'
      }}>
        {[...Array(60)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: Math.random() * 2 + 1,
            height: Math.random() * 2 + 1,
            background: 'white',
            borderRadius: '50%',
            opacity: Math.random() * 0.6 + 0.2,
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
          }} />
        ))}
      </div>

      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 480,
        margin: '0 24px',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 20,
        padding: '48px 40px',
        backdropFilter: 'blur(12px)',
      }}>
        {/* 헤더 */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🛰️</div>
          <h1 style={{
            color: '#fff', fontSize: 24, fontWeight: 600,
            margin: '0 0 8px', letterSpacing: '-0.3px'
          }}>
            위성 궤도 분석
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>
            FITS 이미지와 Region 파일을 업로드하세요
          </p>
        </div>

        {/* FITS 파일 */}
        <FileInput
          label="FITS 파일"
          accept=".fits,.fit"
          file={fitsFile}
          onChange={setFitsFile}
        />

        <div style={{ height: 16 }} />

        {/* Region 파일 */}
        <FileInput
          label="Region 파일"
          accept=".reg"
          file={regionFile}
          onChange={setRegionFile}
        />

        <div style={{ height: 32 }} />

        {/* 버튼 */}
        <button
          onClick={handleSubmit}
          disabled={loading || !fitsFile || !regionFile}
          style={{
            width: '100%',
            padding: '14px 0',
            background: loading || !fitsFile || !regionFile
              ? 'rgba(255,255,255,0.1)'
              : 'linear-gradient(135deg, #1a6fd4, #0f4fa8)',
            color: loading || !fitsFile || !regionFile
              ? 'rgba(255,255,255,0.3)'
              : '#fff',
            border: 'none',
            borderRadius: 12,
            fontSize: 15,
            fontWeight: 500,
            cursor: loading || !fitsFile || !regionFile ? 'default' : 'pointer',
            transition: 'all 0.2s',
            letterSpacing: '0.2px',
          }}
        >
          {loading ? '분석 요청 중...' : '분석 시작'}
        </button>
      </div>
    </div>
  )
}

function FileInput({ label, accept, file, onChange }) {
  return (
    <label style={{ display: 'block', cursor: 'pointer' }}>
      <div style={{
        border: `1px dashed ${file ? 'rgba(100,180,255,0.6)' : 'rgba(255,255,255,0.15)'}`,
        borderRadius: 12,
        padding: '16px 20px',
        background: file ? 'rgba(100,180,255,0.06)' : 'rgba(255,255,255,0.02)',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: file ? 'rgba(100,180,255,0.15)' : 'rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, flexShrink: 0,
        }}>
          {file ? '✓' : '📂'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginBottom: 3 }}>
            {label}
          </div>
          <div style={{
            color: file ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.3)',
            fontSize: 13,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }}>
            {file ? file.name : '클릭하여 파일 선택'}
          </div>
        </div>
      </div>
      <input
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={e => onChange(e.target.files[0])}
      />
    </label>
  )
}