import './App.css'

import { useState, useEffect } from 'react'

import {
  Brain,
  Gamepad2,
  Bell,
  Users,
  UserRound,
  Heart,
  LockKeyhole,
  ArrowRight,
  ChevronRight,
  Check,
  Clock3,
  Droplets,
  Pill,
  CalendarDays,
  MessageCircle,
  Star,
  Sparkles
} from 'lucide-react'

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


// ======================================================
// APP
// ======================================================

function App() {

  const [screen, setScreen] = useState('home')

  const [adminLoggedIn, setAdminLoggedIn] =
    useState(false)

  const [memoryScore] = useState(
    localStorage.getItem('memoryScore')
  )

  const [currentTime, setCurrentTime] =
    useState(Date.now())


  // ======================================================
  // DATE
  // ======================================================

  function getTodayDate() {

    const now = new Date()

    const year =
      now.getFullYear()

    const month =
      String(
        now.getMonth() + 1
      ).padStart(2, '0')

    const day =
      String(
        now.getDate()
      ).padStart(2, '0')

    return `${year}-${month}-${day}`
  }


  // ======================================================
  // DAY NAME
  // ======================================================

  function getTodayName() {

    return new Date().toLocaleDateString(
      'en-US',
      {
        weekday: 'long'
      }
    )
  }


  // ======================================================
  // TIME
  // ======================================================

  function formatReminderTime(time) {

    if (!time) {
      return ''
    }

    const [
      hours,
      minutes
    ] =
      time
        .split(':')
        .map(Number)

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


  // ======================================================
  // REMINDER DAY
  // ======================================================

  function isReminderForToday(reminder) {

    const today =
      getTodayDate()

    const todayName =
      getTodayName()


    if (
      reminder.repeat === 'Once'
    ) {

      return (
        reminder.date === today
      )

    }


    if (
      reminder.repeat === 'Every day'
    ) {

      return true

    }


    if (
      reminder.repeat === 'Weekdays'
    ) {

      return [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday'
      ].includes(
        todayName
      )

    }


    if (
      reminder.repeat === 'Weekends'
    ) {

      return [
        'Saturday',
        'Sunday'
      ].includes(
        todayName
      )

    }


    if (
      reminder.repeat === 'Specific days'
    ) {

      return (
        reminder.days || []
      ).includes(
        todayName
      )

    }


    return false
  }


  // ======================================================
  // CLEAR EXPIRED SNOOZES
  // ======================================================

  function clearExpiredSnoozes() {

    const reminders =
      getReminders()

    const now =
      new Date()

    let changed =
      false


    const updated =
      reminders.map(
        reminder => {

          if (
            !reminder.snoozedUntil
          ) {

            return reminder

          }


          const snoozeTime =
            new Date(
              reminder.snoozedUntil
            )


          if (
            now >= snoozeTime
          ) {

            changed =
              true

            return {
              ...reminder,
              snoozedUntil: null
            }

          }


          return reminder

        }
      )


    if (changed) {

      saveReminders(
        updated
      )

    }

  }


  // ======================================================
  // CLOCK
  // ======================================================

  useEffect(() => {

    clearExpiredSnoozes()


    const timer =
      setInterval(
        () => {

          clearExpiredSnoozes()

          setCurrentTime(
            Date.now()
          )

        },
        30000
      )


    return () =>
      clearInterval(
        timer
      )

  }, [])


  // ======================================================
  // TODAY'S REMINDERS
  // ======================================================

  function getTodayReminders() {

    void currentTime

    const reminders =
      getReminders()

    const now =
      new Date()

    const today =
      getTodayDate()


    const currentMinutes =
      now.getHours() * 60 +
      now.getMinutes()


    const dueReminders =
      reminders

        .filter(
          reminder =>
            reminder.enabled
        )

        .filter(
          reminder =>
            isReminderForToday(
              reminder
            )
        )

        .filter(
          reminder =>
            reminder.lastCompletedDate !==
            today
        )

        .filter(
          reminder =>
            reminder.lastResponseDate !==
            today
        )

        .filter(
          reminder => {

            if (
              !reminder.snoozedUntil
            ) {

              return true

            }


            const snoozeTime =
              new Date(
                reminder.snoozedUntil
              )


            return (
              now >= snoozeTime
            )

          }
        )

        .filter(
          reminder => {

            if (
              reminder.snoozedUntil
            ) {

              const snoozeTime =
                new Date(
                  reminder.snoozedUntil
                )


              if (
                now >= snoozeTime
              ) {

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

        .sort(
          (a, b) =>
            a.time.localeCompare(
              b.time
            )
        )


    if (
      dueReminders.length === 0
    ) {

      return []

    }


    return [
      dueReminders[0]
    ]

  }


  // ======================================================
  // RECORD REMINDER ACTION
  // ======================================================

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


  // ======================================================
  // COMPLETE REMINDER
  // ======================================================

  function completeReminder(
    reminder
  ) {

    const today =
      getTodayDate()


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


    saveReminders(
      updated
    )


    setCurrentTime(
      Date.now()
    )

  }


  // ======================================================
  // SNOOZE
  // ======================================================

  function snoozeReminder(
    reminder
  ) {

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


    saveReminders(
      updated
    )


    setCurrentTime(
      Date.now()
    )

  }


  // ======================================================
  // NO RESPONSE
  // ======================================================

  function noResponseReminder(
    reminder
  ) {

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


    saveReminders(
      updated
    )


    setCurrentTime(
      Date.now()
    )

  }


  // ======================================================
  // MEMORY GAME
  // ======================================================

  if (
    screen === 'memory-game'
  ) {

    return (
      <MemoryGame
        onHome={() =>
          setScreen('home')
        }
      />
    )

  }


  // ======================================================
  // QUIZ TIME
  // ======================================================

  if (
    screen === 'quiztime'
  ) {

    return (
      <QuizTime
        onHome={() =>
          setScreen('home')
        }
      />
    )

  }


  // ======================================================
  // PROGRESS
  // ======================================================

  if (
    screen === 'progress'
  ) {

    return (
      <Progress
        onHome={() =>
          setScreen('home')
        }
      />
    )

  }


  // ======================================================
  // FAMILY
  // ======================================================

  if (
    screen === 'family'
  ) {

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


  // ======================================================
  // FAMILY MEMORY
  // ======================================================

  if (
    screen === 'family-memory'
  ) {

    return (
      <FamilyMemoryGame
        onHome={() =>
          setScreen('family')
        }
      />
    )

  }


  // ======================================================
  // DOCTOR
  // ======================================================

  if (
    screen === 'doctor'
  ) {

    return (
      <DoctorDetails
        onBack={() =>
          setScreen('home')
        }
      />
    )

  }


  // ======================================================
  // ADMIN LOGIN
  // ======================================================

  if (
    screen === 'admin-login'
  ) {

    return (
      <AdminLogin

        onHome={() =>
          setScreen('home')
        }

        onLogin={() => {

          setAdminLoggedIn(
            true
          )

          setScreen(
            'admin-dashboard'
          )

        }}

      />
    )

  }


  // ======================================================
  // ADMIN DASHBOARD
  // ======================================================

  if (
    screen === 'admin-dashboard' &&
    adminLoggedIn
  ) {

    return (
      <AdminDashboard

        onHome={() => {

          setAdminLoggedIn(
            false
          )

          setScreen(
            'home'
          )

        }}

        onQuizMaker={() =>
          setScreen(
            'quiz-maker'
          )
        }

        onFamilyManager={() =>
          setScreen(
            'family-manager'
          )
        }

        onReports={() =>
          setScreen(
            'reports'
          )
        }

        onDoctorDetails={() =>
          setScreen(
            'admin-doctor'
          )
        }

        onReminders={() =>
          setScreen(
            'reminders'
          )
        }

      />
    )

  }


  // ======================================================
  // REMINDER MANAGER
  // ======================================================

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


  // ======================================================
  // QUIZ MAKER
  // ======================================================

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


  // ======================================================
  // FAMILY MANAGER
  // ======================================================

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


  // ======================================================
  // REPORTS
  // ======================================================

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


  // ======================================================
  // ADMIN DOCTOR
  // ======================================================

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


  // ======================================================
  // TALK TO SMRITI
  // ======================================================

  if (
    screen === 'talk-to-smriti'
  ) {

    return (
      <TalkToSmriti
        onHome={() =>
          setScreen('home')
        }
      />
    )

  }


  // ======================================================
  // HOME
  // ======================================================

  const todayReminders =
    getTodayReminders()


  const score =
    Math.min(
      100,
      Math.max(
        0,
        Number(memoryScore) || 0
      )
    )


  return (

    <div className="app">


      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="header">

        <div className="brand">

          <div className="brand-icon">
            <Brain
              size={26}
              strokeWidth={1.8}
            />
          </div>

          <div>

            <h1>
              SmritiSaathi
            </h1>

            <p>
              Your cognitive companion
            </p>

          </div>

        </div>

      </header>


      <main className="main">


        {/* ==================================================
            WELCOME
        ================================================== */}

        <section className="welcome">

          <div className="welcome-label">

            Good morning

            <Sparkles
              size={17}
              strokeWidth={1.8}
            />

          </div>


          <h2>
            Let's keep your mind active today.
          </h2>


          <p>
            A little activity can make a lovely difference.
          </p>

        </section>


        {/* ==================================================
            ACTIVITIES
        ================================================== */}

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

              <Brain
                size={30}
                strokeWidth={1.8}
              />

            </div>


            <div className="game-info">

              <strong>
                QuizTime
              </strong>

              <span>
                Simple questions to exercise your memory
              </span>

            </div>


            <div className="arrow">

              <ArrowRight
                size={24}
                strokeWidth={1.7}
              />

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

              <Gamepad2
                size={30}
                strokeWidth={1.8}
              />

            </div>


            <div className="game-info">

              <strong>
                Memory Games
              </strong>

              <span>
                Fun activities to keep your mind active
              </span>

            </div>


            <div className="arrow">

              <ArrowRight
                size={24}
                strokeWidth={1.7}
              />

            </div>

          </button>

        </section>


        {/* =====================================================
            TODAY'S PROGRESS
        ===================================================== */}

        <section className="progress-card">


          <div className="progress-header">

            <div>

              <div className="progress-eyebrow">
                YOUR DAY
              </div>

              <h2>
                Today's Progress
              </h2>

            </div>


            <button
              type="button"
              className="progress-view-button"
              onClick={() =>
                setScreen('progress')
              }
            >

              View

              <ChevronRight
                size={21}
                strokeWidth={2}
              />

            </button>

          </div>


          <div className="progress-content">


            {/* CIRCLE */}

            <div
              className="progress-circle"
              style={{
                '--progress': `${score}%`
              }}
            >

              <div className="progress-circle-inner">

                <div className="progress-brain">

                  <Brain
                    size={43}
                    strokeWidth={1.7}
                  />

                </div>


                <div className="progress-percentage">
                  {score}%
                </div>


                <div className="progress-message">

                  {
                    score >= 100
                      ? 'Great work!'
                      : score >= 70
                        ? 'Keep going!'
                        : score > 0
                          ? 'Nice progress!'
                          : 'Ready when you are.'
                  }

                </div>

              </div>

            </div>


            {/* DETAILS */}

            <div className="progress-details">


              <div className="activity-heading">

                <div className="activity-icon">

                  <Brain
                    size={31}
                    strokeWidth={1.7}
                  />

                </div>


                <div>

                  <h3>
                    Memory activity
                  </h3>

                  <p>

                    {
                      score >= 100
                        ? "Keep going — you're doing well."
                        : score > 0
                          ? "You're making good progress today."
                          : "Your first activity is waiting."
                    }

                  </p>

                </div>

              </div>


              {/* BAR */}

              <div className="activity-progress-wrapper">

                <div className="activity-progress-track">

                  <div
                    className="activity-progress-fill"
                    style={{
                      width: `${score}%`
                    }}
                  />

                </div>


                <div className="activity-progress-value">
                  {score}%
                </div>

              </div>


              {/* COMPLETION */}

              <div className="completion-message">

                <div className="completion-icon">

                  <Star
                    size={20}
                    fill="currentColor"
                    strokeWidth={1.5}
                  />

                </div>


                <span>

                  {
                    score >= 100
                      ? "You've completed all available activities for today."
                      : "Every activity you complete helps build your daily routine."
                  }

                </span>

              </div>

            </div>

          </div>

        </section>


        {/* ==================================================
            REMINDERS
        ================================================== */}

        <section className="reminder-card">

          <div className="reminder-section-heading">

            <Bell
              size={23}
              strokeWidth={1.8}
            />

            <h3>
              Today's Reminder
            </h3>

          </div>


          {todayReminders.length === 0 ? (

            <div className="empty-reminder">

              <Check
                size={22}
              />

              <p>
                Nothing needs your attention right now.
              </p>

            </div>

          ) : (

            todayReminders.map(
              reminder => (

                <div
                  key={reminder.id}
                  className="reminder-alert"
                >


                  {/* ICON */}

                  <div className="reminder-alert-icon">

                    {getReminderIcon(
                      reminder
                    )}

                  </div>


                  <h2>
                    {reminder.title}
                  </h2>


                  <div className="reminder-alert-time">

                    <Clock3
                      size={18}
                      strokeWidth={1.8}
                    />

                    {formatReminderTime(
                      reminder.time
                    )}

                  </div>


                  {reminder.note && (

                    <p className="reminder-alert-note">

                      {reminder.note}

                    </p>

                  )}


                  <button
                    type="button"
                    className="reminder-complete-button"
                    onClick={() =>
                      completeReminder(
                        reminder
                      )
                    }
                  >

                    <Check
                      size={20}
                      strokeWidth={2}
                    />

                    I've done this

                  </button>


                  <button
                    type="button"
                    className="reminder-snooze-button"
                    onClick={() =>
                      snoozeReminder(
                        reminder
                      )
                    }
                  >

                    <Clock3
                      size={19}
                      strokeWidth={1.8}
                    />

                    Remind me in 30 minutes

                  </button>


                  <button
                    type="button"
                    className="reminder-no-response-button"
                    onClick={() =>
                      noResponseReminder(
                        reminder
                      )
                    }
                  >

                    <Bell
                      size={17}
                      strokeWidth={1.8}
                    />

                    I didn't respond

                  </button>

                </div>

              )
            )

          )}

        </section>


        {/* ==================================================
            FAMILY + DOCTOR
        ================================================== */}

        <section className="quick-actions">


          <button
            type="button"
            className="action-card"
            onClick={() =>
              setScreen('family')
            }
          >

            <Users
              size={32}
              strokeWidth={1.7}
            />

            <strong>
              My Family
            </strong>

            <small>
              The people you love
            </small>

          </button>


          <button
            type="button"
            className="action-card"
            onClick={() =>
              setScreen('doctor')
            }
          >

            <UserRound
              size={32}
              strokeWidth={1.7}
            />

            <strong>
              My Doctor
            </strong>

            <small>
              Your doctor
            </small>

          </button>

        </section>


                {/* ==================================================
            BOTTOM NAVIGATION
        ================================================== */}

        <div className="bottom-navigation">

          {/* TALK TO SMRITISAATHI */}

          <button
            type="button"
            className="smriti-talk-button"
            onClick={() =>
              setScreen('talk-to-smriti')
            }
          >

            <span className="smriti-talk-icon">

              <MessageCircle
                size={25}
                strokeWidth={1.8}
              />

            </span>


            <span className="smriti-talk-label">
              Talk to SmritiSaathi
            </span>


            <ChevronRight
              className="smriti-talk-arrow"
              size={24}
              strokeWidth={2}
            />

          </button>


          {/* ADMIN */}

          <button
            type="button"
            className="smriti-admin-button"
            onClick={() =>
              setScreen('admin-login')
            }
          >

            <LockKeyhole
              size={16}
              strokeWidth={1.8}
            />

            <span>
              Admin
            </span>

          </button>

        </div>


      </main>

    </div>
  )

}


// ======================================================
// REMINDER ICON
// ======================================================

function getReminderIcon(reminder) {

  const text = `
    ${reminder?.title || ''}
    ${reminder?.category || ''}
    ${reminder?.note || ''}
  `.toLowerCase()


  if (
    text.includes('water') ||
    text.includes('drink') ||
    text.includes('hydration')
  ) {

    return (
      <Droplets
        size={31}
        strokeWidth={1.7}
      />
    )

  }


  if (
    text.includes('medicine') ||
    text.includes('medication') ||
    text.includes('pill')
  ) {

    return (
      <Pill
        size={31}
        strokeWidth={1.7}
      />
    )

  }


  if (
    text.includes('doctor') ||
    text.includes('appointment')
  ) {

    return (
      <CalendarDays
        size={31}
        strokeWidth={1.7}
      />
    )

  }


  if (
    text.includes('family')
  ) {

    return (
      <Users
        size={31}
        strokeWidth={1.7}
      />
    )

  }


  return (
    <Bell
      size={31}
      strokeWidth={1.7}
    />
  )

}


export default App