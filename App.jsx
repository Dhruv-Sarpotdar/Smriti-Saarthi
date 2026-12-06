import './App.css'

import { useState, useEffect } from 'react'

import MemoryGame from './MemoryGame'
import Progress from './Progress'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'
import QuizMaker from './QuizMaker'
import Family from './Family'
import FamilyManager from './FamilyManager'
import FamilyMemoryGame from './FamilyMemoryGame'
import Reports from './Reports'
import DoctorDetails from './DoctorDetails'
import QuizTime from './QuizTime'
import ReminderManager from './ReminderManager'
import TalkToSmriti from './TalkToSmriti'

import {
  getReminders,
  saveReminders
} from './reminderData'


function App() {

  // ========================================
  // SCREEN
  // ========================================

  const [screen, setScreen] = useState('home')


  // ========================================
  // ADMIN
  // ========================================

  const [adminLoggedIn, setAdminLoggedIn] = useState(false)


  // ========================================
  // MEMORY SCORE
  // ========================================

  const [memoryScore] = useState(
    localStorage.getItem('memoryScore')
  )


  // ========================================
  // LIVE CLOCK
  // ========================================

  const [currentTime, setCurrentTime] = useState(
    Date.now()
  )


  // ========================================
  // DATE
  // ========================================

  function getTodayDate() {

    const now = new Date()

    const year = now.getFullYear()

    const month = String(
      now.getMonth() + 1
    ).padStart(2, '0')

    const day = String(
      now.getDate()
    ).padStart(2, '0')

    return `${year}-${month}-${day}`
  }


  // ========================================
  // DAY NAME
  // ========================================

  function getTodayName() {

    return new Date().toLocaleDateString(
      'en-US',
      {
        weekday: 'long'
      }
    )
  }


  // ========================================
  // TIME FORMAT
  // ========================================

  function formatReminderTime(time) {

    if (!time) {
      return ''
    }

    const [hours, minutes] =
      time.split(':').map(Number)

    const date = new Date()

    date.setHours(
      hours,
      minutes,
      0,
      0
    )

    return date.toLocaleTimeString(
      [],
      {
        hour: 'numeric',
        minute: '2-digit'
      }
    )
  }


  // ========================================
  // CHECK WHETHER REMINDER IS FOR TODAY
  // ========================================

  function isReminderForToday(reminder) {

    const today = getTodayDate()

    const todayName = getTodayName()


    // ------------------------------------
    // ONCE
    // ------------------------------------

    if (reminder.repeat === 'Once') {

      return reminder.date === today
    }


    // ------------------------------------
    // EVERY DAY
    // ------------------------------------

    if (reminder.repeat === 'Every day') {

      return true
    }


    // ------------------------------------
    // WEEKDAYS
    // ------------------------------------

    if (reminder.repeat === 'Weekdays') {

      return [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday'
      ].includes(todayName)
    }


    // ------------------------------------
    // WEEKENDS
    // ------------------------------------

    if (reminder.repeat === 'Weekends') {

      return [
        'Saturday',
        'Sunday'
      ].includes(todayName)
    }


    // ------------------------------------
    // SPECIFIC DAYS
    // ------------------------------------

    if (reminder.repeat === 'Specific days') {

      return (
        reminder.days || []
      ).includes(todayName)
    }


    return false
  }


  // ========================================
  // CLEAR EXPIRED SNOOZES
  // ========================================

  function clearExpiredSnoozes() {

    const reminders = getReminders()

    const now = new Date()

    let changed = false


    const updated = reminders.map(
      reminder => {

        if (!reminder.snoozedUntil) {
          return reminder
        }


        const snoozeTime =
          new Date(
            reminder.snoozedUntil
          )


        if (now >= snoozeTime) {

          changed = true

          return {
            ...reminder,
            snoozedUntil: null
          }
        }


        return reminder
      }
    )


    if (changed) {

      saveReminders(updated)
    }
  }


  // ========================================
  // CLOCK
  // ========================================

  useEffect(() => {

    clearExpiredSnoozes()


    const timer = setInterval(
      () => {

        clearExpiredSnoozes()

        setCurrentTime(
          Date.now()
        )

      },
      30000
    )


    return () =>
      clearInterval(timer)

  }, [])


  // ========================================
  // GET TODAY'S REMINDERS
  // ========================================

  function getTodayReminders() {

    // Force recalculation when clock updates
    void currentTime

    const reminders = getReminders()

    const now = new Date()

    const today = getTodayDate()

    const currentMinutes =
      now.getHours() * 60 +
      now.getMinutes()


    const dueReminders = reminders

      // --------------------------------
      // ACTIVE ONLY
      // --------------------------------

      .filter(
        reminder =>
          reminder.enabled
      )


      // --------------------------------
      // SCHEDULED TODAY
      // --------------------------------

      .filter(
        reminder =>
          isReminderForToday(reminder)
      )


      // --------------------------------
      // ALREADY COMPLETED TODAY?
      // --------------------------------

      .filter(
        reminder =>
          reminder.lastCompletedDate !== today
      )


      // --------------------------------
      // ALREADY RESPONDED TODAY?
      // --------------------------------

      .filter(
        reminder =>
          reminder.lastResponseDate !== today
      )


      // --------------------------------
      // SNOOZE CHECK
      // --------------------------------

      .filter(
        reminder => {

          if (!reminder.snoozedUntil) {
            return true
          }


          const snoozeTime =
            new Date(
              reminder.snoozedUntil
            )


          return now >= snoozeTime
        }
      )


      // --------------------------------
      // SCHEDULED TIME
      // --------------------------------

      .filter(
        reminder => {

          if (reminder.snoozedUntil) {

            const snoozeTime =
              new Date(
                reminder.snoozedUntil
              )


            if (now >= snoozeTime) {
              return true
            }
          }


          const [
            hours,
            minutes
          ] =
            reminder.time
              .split(':')
              .map(Number)


          const reminderMinutes =
            hours * 60 +
            minutes


          return (
            reminderMinutes <=
            currentMinutes
          )
        }
      )


      // --------------------------------
      // EARLIEST FIRST
      // --------------------------------

      .sort(
        (a, b) =>
          a.time.localeCompare(
            b.time
          )
      )


    // Only show ONE reminder at a time

    if (dueReminders.length === 0) {
      return []
    }


    return [
      dueReminders[0]
    ]
  }


  // ========================================
  // RECORD REMINDER ACTION
  // ========================================

  function recordReminderAction(
    reminder,
    action
  ) {

    let history = []


    try {

      history =
        JSON.parse(
          localStorage.getItem(
            'reminderHistory'
          ) || '[]'
        )

    } catch {

      history = []
    }


    history.push({

      reminderId:
        reminder.id,

      title:
        reminder.title,

      category:
        reminder.category,

      action,

      date:
        getTodayDate(),

      scheduledTime:
        reminder.time,

      timestamp:
        new Date().toISOString()
    })


    localStorage.setItem(
      'reminderHistory',
      JSON.stringify(history)
    )
  }


  // ========================================
  // COMPLETE REMINDER
  // ========================================

  function completeReminder(reminder) {

    const today = getTodayDate()


    recordReminderAction(
      reminder,
      'completed'
    )


    const reminders =
      getReminders()


    const updated =
      reminders.map(
        item => {

          if (
            item.id !==
            reminder.id
          ) {
            return item
          }


          return {

            ...item,

            lastCompletedDate:
              today,

            lastResponseDate:
              today,

            snoozedUntil:
              null
          }
        }
      )


    saveReminders(updated)


    setCurrentTime(
      Date.now()
    )
  }


  // ========================================
  // SNOOZE REMINDER
  // ========================================

  function snoozeReminder(reminder) {

    const snoozeUntil =
      new Date(
        Date.now() +
        30 * 60 * 1000
      )


    recordReminderAction(
      reminder,
      'snoozed'
    )


    const reminders =
      getReminders()


    const updated =
      reminders.map(
        item => {

          if (
            item.id !==
            reminder.id
          ) {
            return item
          }


          return {

            ...item,

            snoozedUntil:
              snoozeUntil.toISOString(),

            lastResponseDate:
              null
          }
        }
      )


    saveReminders(updated)


    setCurrentTime(
      Date.now()
    )
  }


  // ========================================
  // NO RESPONSE
  // ========================================

  function noResponseReminder(reminder) {

    const today =
      getTodayDate()


    recordReminderAction(
      reminder,
      'no-response'
    )


    const reminders =
      getReminders()


    const updated =
      reminders.map(
        item => {

          if (
            item.id !==
            reminder.id
          ) {
            return item
          }


          return {

            ...item,

            lastResponseDate:
              today,

            snoozedUntil:
              null
          }
        }
      )


    saveReminders(updated)


    setCurrentTime(
      Date.now()
    )
  }


  // ========================================
  // MEMORY GAME
  // ========================================

  if (screen === 'memory-game') {

    return (
      <MemoryGame
        onHome={() =>
          setScreen('home')
        }
      />
    )
  }


  // ========================================
  // QUIZ TIME
  // ========================================

  if (screen === 'quiztime') {

    return (
      <QuizTime
        onHome={() =>
          setScreen('home')
        }
      />
    )
  }


  // ========================================
  // PROGRESS
  // ========================================

  if (screen === 'progress') {

    return (
      <Progress
        onHome={() =>
          setScreen('home')
        }
      />
    )
  }


  // ========================================
  // FAMILY
  // ========================================

  if (screen === 'family') {

    return (
      <Family

        onHome={() =>
          setScreen('home')
        }

        onFamilyMemory={() =>
          setScreen('family-memory')
        }

      />
    )
  }


  // ========================================
  // FAMILY MEMORY
  // ========================================

  if (screen === 'family-memory') {

    return (
      <FamilyMemoryGame
        onHome={() =>
          setScreen('family')
        }
      />
    )
  }


  // ========================================
  // DOCTOR
  // ========================================

  if (screen === 'doctor') {

    return (
      <DoctorDetails
        onBack={() =>
          setScreen('home')
        }
      />
    )
  }


  // ========================================
  // ADMIN LOGIN
  // ========================================

  if (screen === 'admin-login') {

    return (
      <AdminLogin

        onHome={() =>
          setScreen('home')
        }

        onLogin={() => {

          setAdminLoggedIn(true)

          setScreen(
            'admin-dashboard'
          )
        }}

      />
    )
  }


  // ========================================
  // ADMIN DASHBOARD
  // ========================================

  if (
    screen === 'admin-dashboard' &&
    adminLoggedIn
  ) {

    return (
      <AdminDashboard

        onHome={() => {

          setAdminLoggedIn(false)

          setScreen('home')
        }}

        onQuizMaker={() =>
          setScreen('quiz-maker')
        }

        onFamilyManager={() =>
          setScreen('family-manager')
        }

        onReports={() =>
          setScreen('reports')
        }

        onDoctorDetails={() =>
          setScreen('admin-doctor')
        }

        onReminders={() =>
          setScreen('reminders')
        }

      />
    )
  }


  // ========================================
  // REMINDER MANAGER
  // ========================================

  if (
    screen === 'reminders' &&
    adminLoggedIn
  ) {

    return (
      <ReminderManager
        onBack={() =>
          setScreen(
            'admin-dashboard'
          )
        }
      />
    )
  }


  // ========================================
  // QUIZ MAKER
  // ========================================

  if (
    screen === 'quiz-maker' &&
    adminLoggedIn
  ) {

    return (
      <QuizMaker
        onBack={() =>
          setScreen(
            'admin-dashboard'
          )
        }
      />
    )
  }


  // ========================================
  // FAMILY MANAGER
  // ========================================

  if (
    screen === 'family-manager' &&
    adminLoggedIn
  ) {

    return (
      <FamilyManager
        onBack={() =>
          setScreen(
            'admin-dashboard'
          )
        }
      />
    )
  }


  // ========================================
  // REPORTS
  // ========================================

  if (
    screen === 'reports' &&
    adminLoggedIn
  ) {

    return (
      <Reports
        onBack={() =>
          setScreen(
            'admin-dashboard'
          )
        }
      />
    )
  }


  // ========================================
  // ADMIN DOCTOR
  // ========================================

  if (
    screen === 'admin-doctor' &&
    adminLoggedIn
  ) {

    return (
      <DoctorDetails

        isAdmin={true}

        onBack={() =>
          setScreen(
            'admin-dashboard'
          )
        }

      />
    )
  }
if (screen === 'talk-to-smriti') {

  return (
    <TalkToSmriti
      onHome={() =>
        setScreen('home')
      }
    />
  )

}

  // ========================================
  // HOME
  // ========================================

  const todayReminders =
    getTodayReminders()


  return (

    <div className="app">

      {/* ==================================
          HEADER
      ================================== */}

      <header className="header">

        <div>

          <h1>
            🧠 SmritiSaathi
          </h1>

          <p>
            Your everyday companion
          </p>

        </div>

      </header>


      <main className="main">

        {/* ==================================
            WELCOME
        ================================== */}

        <section className="welcome">

          <h2>
            Good morning! 🌸
          </h2>

          <p>
            Let's take a few minutes for yourself.
          </p>

        </section>


        {/* ==================================
            REMINDERS
        ================================== */}

        <section className="reminder-card">

          <h3>
            🌼 Today's Reminder
          </h3>


          {todayReminders.length === 0 ? (

            <p>
              Nothing needs your attention right now.
            </p>

          ) : (

            todayReminders.map(
              reminder => (

                <div
                  key={reminder.id}
                  className="reminder-alert"
                >

                  {/* ICON */}
                  <div className="reminder-alert-icon">
                    {reminder.icon}
                  </div>

                  {/* TITLE */}
                  <h2>
                    {reminder.title}
                  </h2>

                  {/* TIME */}
                  <div className="reminder-alert-time">
                    {formatReminderTime(reminder.time)}
                  </div>

                  {/* NOTE */}
                  {reminder.note && (
                    <p className="reminder-alert-note">
                      {reminder.note}
                    </p>
                  )}

                  {/* DONE */}
                  <button
                    type="button"
                    className="reminder-complete-button"
                    onClick={() => completeReminder(reminder)}
                  >
                    ✓ I've done this
                  </button>

                  {/* SNOOZE */}
                  <button
                    type="button"
                    className="reminder-snooze-button"
                    onClick={() => snoozeReminder(reminder)}
                  >
                    ⏰ Remind me in 30 minutes
                  </button>

                  {/* NO RESPONSE */}
                  <button
                    type="button"
                    className="reminder-no-response-button"
                    onClick={() => noResponseReminder(reminder)}
                  >
                    🕐 I didn't respond
                  </button>

                </div>
              )
            )
          )}

        </section>




        {/* ==================================
            ACTIVITIES
        ================================== */}

        <section className="section">

          <h3 className="section-title">
            Today's Activities
          </h3>


          {/* QUIZ */}

          <button
            type="button"
            className="game-card quiz-card"
            onClick={() =>
              setScreen('quiztime')
            }
          >

            <div className="game-icon">
              🧠
            </div>


            <div className="game-info">

              <strong>
                QuizTime
              </strong>

              <span>
                Quick questions for your mind
              </span>

            </div>


            <div className="arrow">
              →
            </div>

          </button>


          {/* MEMORY */}

          <button
            type="button"
            className="game-card memory-card"
            onClick={() =>
              setScreen('memory-game')
            }
          >

            <div className="game-icon">
              🎮
            </div>


            <div className="game-info">

              <strong>
                Memory Games
              </strong>

              <span>
                Fun activities to remember
              </span>

            </div>


            <div className="arrow">
              →
            </div>

          </button>

        </section>




        {/* ==================================
            FAMILY
        ================================== */}

        <section className="quick-actions single-action">

          {/* FAMILY */}

          {/* FAMILY */}

          <button
            type="button"
            className="action-card"
            onClick={() =>
              setScreen('family')
            }
          >

            <span>
              👨‍👩‍👧
            </span>

            <strong>
              My Family
            </strong>

            <small>
              The people you love
            </small>

          </button>


        </section>




        {/* ==================================
            DOCTOR
        ================================== */}

        <section className="quick-actions single-action">

          {/* DOCTOR */}

          <button
            type="button"
            className="action-card"
            onClick={() =>
              setScreen('doctor')
            }
          >

            <span>
              👨‍⚕️
            </span>

            <strong>
              My Doctor
            </strong>

            <small>
              Your doctor
            </small>

          </button>

        </section>




        {/* ==================================
            PROGRESS
        ================================== */}

        <section className="progress-card">

          <div className="card-heading">

            <h3>
              🌿 Your Progress
            </h3>


            <button
              type="button"
              className="view-button"
              onClick={() =>
                setScreen('progress')
              }
            >
              View
            </button>

          </div>


          {memoryScore ? (

            <>

              <div className="progress-bar">

                <div
                  className="progress-fill"
                  style={{
                    width:
                      `${memoryScore}%`
                  }}
                />

              </div>


              <p>

                Today's memory activity:{' '}

                <strong>
                  {memoryScore}%
                </strong>

              </p>

            </>

          ) : (

            <p>
              Your first activity is waiting 🌱
            </p>

          )}

        </section>




        {/* ==================================
            VOICE
        ================================== */}

        <button
  type="button"
  className="voice-button"
  onClick={() =>
    setScreen('talk-to-smriti')
  }
>
  💜 Talk to Smriti
</button>

        {/* ==================================
            ADMIN
        ================================== */}

        <button
          type="button"
          className="admin-link"
          onClick={() =>
            setScreen('admin-login')
          }
        >
          🔒 Admin
        </button>

      </main>

    </div>
  )
}


export default App