import { useState } from 'react'

function AdminLogin({ onHome, onLogin }) {

  const [password, setPassword] = useState('')
  const [attempts, setAttempts] = useState(3)
  const [error, setError] = useState('')

  const ADMIN_PASSWORD = 'admin123'


  // ======================================
  // GO HOME
  // ======================================

  function handleHome() {

    if (typeof onHome === 'function') {
      onHome()
    }

  }


  // ======================================
  // LOGIN
  // ======================================

  function handleLogin(e) {

    e.preventDefault()

    if (!password.trim()) {

      setError(
        'Please enter the admin password.'
      )

      return
    }


    if (password === ADMIN_PASSWORD) {

      setError('')
      setPassword('')

      if (typeof onLogin === 'function') {
        onLogin()
      }

      return
    }


    const remaining = attempts - 1

    setAttempts(remaining)
    setPassword('')


    if (remaining <= 0) {

      setError(
        'Too many incorrect attempts. Returning to Home...'
      )

      setTimeout(() => {

        handleHome()

      }, 1200)

      return
    }


    setError(
      `Incorrect password. ${remaining} attempt${
        remaining === 1 ? '' : 's'
      } remaining.`
    )

  }


  return (

    <div className="admin-login-page">


      {/* ======================================
          HOME BUTTON
      ====================================== */}

      <div className="admin-login-top">

        <button
          type="button"
          className="admin-login-home-button"
          onClick={handleHome}
          aria-label="Return to Home"
        >
          ← Home
        </button>

      </div>


      {/* ======================================
          HEADER
      ====================================== */}

      <div className="admin-login-header">

        <div className="admin-login-icon">
          🔐
        </div>


        <h1>
          Admin Access
        </h1>


        <p>
          This section is for the person managing
          SmritiSaathi.
        </p>

      </div>


      {/* ======================================
          LOGIN CARD
      ====================================== */}

      <form
        className="admin-login-card"
        onSubmit={handleLogin}
      >

        <label
          htmlFor="admin-password"
          className="admin-login-label"
        >
          Admin Password
        </label>


        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => {

            setPassword(e.target.value)
            setError('')

          }}
          placeholder="Enter password"
          className="admin-login-input"
          autoComplete="current-password"
          disabled={attempts <= 0}
        />


        <div className="admin-attempts">

          Attempts remaining:{' '}

          <strong>
            {attempts}
          </strong>

        </div>


        {error && (

          <div
            className="admin-login-error"
            role="alert"
          >
            {error}
          </div>

        )}


        <button
          type="submit"
          className="admin-login-button"
          disabled={attempts <= 0}
        >
          🔐 Enter Admin
        </button>

      </form>


      {/* ======================================
          INFORMATION
      ====================================== */}

      <div className="admin-login-note">

        <span>
          💡
        </span>

        <p>
          If the password is entered incorrectly
          three times, you will automatically
          return to the home screen.
        </p>

      </div>

    </div>

  )

}


export default AdminLogin