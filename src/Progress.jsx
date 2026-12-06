import { useState } from 'react'

function Progress({ onHome }) {
  const [memoryScore] = useState(
    localStorage.getItem('memoryScore')
  )

  return (
    <div className="main">
        <button
  type="button"
  onClick={onHome}
  style={{
    border: 'none',
    background: 'transparent',
    fontSize: '16px',
    marginBottom: '20px',
    cursor: 'pointer'
  }}
>
  ← Back to Home
</button>

      <h2>📊 My Progress</h2>

      <div className="progress-card">

        <h3>Memory Performance</h3>

        {memoryScore ? (
          <>
            <div
              style={{
                fontSize: '55px',
                fontWeight: 'bold',
                textAlign: 'center',
                margin: '25px 0'
              }}
            >
              {memoryScore}%
            </div>

            <p style={{ textAlign: 'center' }}>
              Latest Memory Game Score
            </p>

            <div
              style={{
                marginTop: '20px',
                height: '15px',
                background: '#e0e0e0',
                borderRadius: '10px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${memoryScore}%`,
                  height: '100%',
                  background: '#4caf50'
                }}
              />
            </div>
          </>
        ) : (
          <p>
            You haven't completed a memory game yet.
          </p>
        )}

      </div>

      <div className="progress-card">

        <h3>🧠 Cognitive Activities</h3>

        <p>
          Memory Games
        </p>

        <p>
          More activities coming soon...
        </p>

      </div>

    </div>
  )
}

export default Progress
