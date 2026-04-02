import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getStatus } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function ResultPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await getStatus(jobId)
      setJob(data)
      if (data.status === 'done' || data.status === 'error') {
        clearInterval(interval)
      }
    }, 3000)
    getStatus(jobId).then(setJob)
    return () => clearInterval(interval)
  }, [jobId])

  const pageStyle = {
    minHeight: '100vh',
    background: '#0a0e1a',
    fontFamily: 'system-ui, sans-serif',
    color: '#fff',
    padding: '48px 24px',
  }

  if (!job) return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'rgba(255,255,255,0.4)' }}>불러오는 중...</p>
    </div>
  )

  if (job.status === 'error') return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
        <p style={{ color: '#ff6b6b', marginBottom: 24 }}>오류: {job.error}</p>
        <button onClick={() => navigate('/')} style={backBtnStyle}>
          처음으로
        </button>
      </div>
    </div>
  )

  if (job.status === 'processing') return (
    <div style={{ ...pageStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 36, marginBottom: 20 }}>🛰️</div>
        <p style={{ fontSize: 16, marginBottom: 8 }}>분석 중...</p>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>{job.step}</p>
        <div style={{
          marginTop: 24, width: 200, height: 3,
          background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden'
        }}>
          <div style={{
            height: '100%', width: '40%',
            background: 'linear-gradient(90deg, #1a6fd4, #64b4ff)',
            borderRadius: 2,
            animation: 'slide 1.5s ease-in-out infinite',
          }} />
        </div>
        <style>{`
          @keyframes slide {
            0% { transform: translateX(-100%) }
            100% { transform: translateX(600%) }
          }
        `}</style>
      </div>
    </div>
  )

  const { result } = job
  const cards = [
    { label: '각거리', value: result.angular_distance.toFixed(4), unit: 'deg' },
    { label: '각속도', value: result.angular_velocity.toFixed(4), unit: 'deg/s' },
    { label: '보정 각속도', value: result.corrected_velocity.toFixed(4), unit: 'deg/s' },
    { label: '궤도 경사각', value: result.inclination.toFixed(2), unit: 'deg' },
    { label: '추정 공전 주기', value: result.orbital_period_min.toFixed(1), unit: 'min' },
  ]

  const chartData = cards.map(c => ({ name: c.label, value: parseFloat(c.value) }))
  const colors = ['#1a6fd4', '#0f9ed4', '#0fc8a0', '#6464ff', '#c864ff']

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>

        {/* 헤더 */}
        <div style={{ marginBottom: 40 }}>
          <button onClick={() => navigate('/')} style={backBtnStyle}>
            ← 처음으로
          </button>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: '20px 0 4px' }}>
            분석 결과
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>
            Job ID: {jobId}
          </p>
        </div>

        {/* 수치 카드 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: 16, marginBottom: 40
        }}>
          {cards.map((card, i) => (
            <div key={card.label} style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14, padding: '20px 24px',
            }}>
              <div style={{
                fontSize: 11, color: 'rgba(255,255,255,0.4)',
                marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px'
              }}>
                {card.label}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ fontSize: 26, fontWeight: 600, color: colors[i] }}>
                  {card.value}
                </span>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                  {card.unit}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 차트 */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 14, padding: '28px 24px',
        }}>
          <p style={{
            fontSize: 13, color: 'rgba(255,255,255,0.4)',
            margin: '0 0 24px', textTransform: 'uppercase', letterSpacing: '0.5px'
          }}>
            파라미터 비교
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={32}>
              <XAxis
                dataKey="name"
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                axisLine={false} tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#1a1f2e', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, fontSize: 12
                }}
                labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  )
}

const backBtnStyle = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'rgba(255,255,255,0.6)',
  padding: '8px 16px',
  borderRadius: 8,
  fontSize: 13,
  cursor: 'pointer',
}