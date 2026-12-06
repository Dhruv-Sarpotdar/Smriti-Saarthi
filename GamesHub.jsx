import './App.css'

function GamesHub({ onHome, onQuiz, onMemory, onFamilyMemory, onGeneralAffairs }) {
  const games = [
    { icon: '🧠', title: 'QuizTime', text: 'Simple questions to keep your mind active.', className: 'stitch-game-card sage', onClick: onQuiz },
    { icon: '🌍', title: 'General Affairs', text: 'Friendly questions about familiar topics and the world around you.', className: 'stitch-game-card yellow', onClick: onGeneralAffairs },
    { icon: '🎮', title: 'Memory Game', text: 'Remember, match and improve your score at your own pace.', className: 'stitch-game-card lavender', onClick: onMemory },
    { icon: '👨‍👩‍👧', title: 'Family Memory', text: 'Play with familiar faces and cherished family memories.', className: 'stitch-game-card cream', onClick: onFamilyMemory },
  ]

  return (
    <div className="patient-screen">
      <header className="patient-topbar games-hub-topbar">
        <button type="button" className="icon-button" onClick={onHome} aria-label="Back to Home">←</button>
        <div className="brand-lockup">
          <div className="brand-mark-small">🎮</div>
          <div><strong>Let's Play</strong><span>SmritiSaathi</span></div>
        </div>
      </header>

      <main className="patient-main games-hub-main">
        <section className="patient-page-heading">
          <p className="patient-eyebrow">PLAY &amp; LEARN</p>
          <h1>Choose an activity</h1>
          <p>There is no rush. Pick one and have fun.</p>
        </section>

        <section className="games-stack" aria-label="Games and activities">
          {games.map(game => (
            <button key={game.title} type="button" className={game.className} onClick={game.onClick}>
              <span className="stitch-card-icon">{game.icon}</span>
              <span className="stitch-card-copy">
                <strong>{game.title}</strong>
                <span>{game.text}</span>
              </span>
              <span className="stitch-card-arrow" aria-hidden="true">→</span>
            </button>
          ))}
        </section>
      </main>
    </div>
  )
}

export default GamesHub
