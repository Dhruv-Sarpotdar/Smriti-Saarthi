import { useEffect, useState } from 'react'

import {
  getReminders,
  saveReminders
} from './reminderData'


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


function getTodayName() {

  return new Date()
    .toLocaleDateString(
      'en-US',
      {
        weekday: 'long'
      }
    )

}


function formatTime(time) {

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


function isScheduledToday(reminder) {

  const today =
    getTodayDate()

  const todayName =
    getTodayName()


  if (
    reminder.repeat ===
    'Once'
  ) {

    return (
      reminder.date ===
      today
    )

  }


  if (
    reminder.repeat ===
    'Every day'
  ) {

    return true

  }


  if (
    reminder.repeat ===
    'Weekdays'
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
    reminder.repeat ===
    'Weekends'
  ) {

    return [
      'Saturday',
      'Sunday'
    ].includes(
      todayName
    )

  }


  if (
    reminder.repeat ===
    'Specific days'
  ) {

    return (
      reminder.days || []
    ).includes(
      todayName
    )

  }


  return false
}


function getDueReminder() {

  const reminders =
    getReminders()

  const now =
    new Date()

  const today =
    getTodayDate()

  const currentMinutes =
    now.getHours() * 60 +
    now.getMinutes()


  const due =
    reminders

      .filter(
        reminder =>
          reminder.enabled
      )

      .filter(
        reminder =>
          isScheduledToday(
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

          /*
            Snoozed reminder stays hidden
            until snooze time arrives.
          */

          if (
            reminder.snoozedUntil
          ) {

            const snoozeTime =
              new Date(
                reminder.snoozedUntil
              )

            return (
              now >=
              snoozeTime
            )

          }

          return true

        }
      )

      .filter(
        reminder => {

          /*
            A snoozed reminder that has
            returned should be shown.
          */

          if (
            reminder.snoozedUntil
          ) {

            const snoozeTime =
              new Date(
                reminder.snoozedUntil
              )

            if (
              now >=
              snoozeTime
            ) {

              return true

            }

          }


          if (
            !reminder.time
          ) {

            return false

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
        (
          a,
          b
        ) =>
          a.time.localeCompare(
            b.time
          )
      )


  if (
    due.length === 0
  ) {

    return null

  }


  return due[0]
}


function ReminderOverlay() {

  const [
    reminder,
    setReminder
  ] = useState(null)


  const [
    visible,
    setVisible
  ] = useState(false)


  // ======================================
  // CHECK REMINDERS
  // ======================================

  useEffect(() => {

    function checkReminder() {

      const due =
        getDueReminder()


      if (due) {

        setReminder(due)

        setVisible(true)

      } else {

        setReminder(null)

        setVisible(false)

      }

    }


    checkReminder()


    const interval =
      setInterval(
        checkReminder,
        10000
      )


    return () =>
      clearInterval(
        interval
      )

  }, [])


  // ======================================
  // RECORD HISTORY
  // ======================================

  function recordHistory(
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
      JSON.stringify(
        history
      )
    )

  }


  // ======================================
  // COMPLETE
  // ======================================

  function completeReminder() {

    if (!reminder) {
      return
    }


    const today =
      getTodayDate()


    recordHistory(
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


    setVisible(false)

    setReminder(null)


    window.dispatchEvent(
      new Event(
        'remindersUpdated'
      )
    )

  }


  // ======================================
  // SNOOZE
  // ======================================

  function snoozeReminder() {

    if (!reminder) {
      return
    }


    const snoozeUntil =
      new Date(
        Date.now() +
        30 * 60 * 1000
      )


    recordHistory(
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


    setVisible(false)

    setReminder(null)


    window.dispatchEvent(
      new Event(
        'remindersUpdated'
      )
    )

  }


  // ======================================
  // NO RESPONSE
  // ======================================

  function noResponse() {

    if (!reminder) {
      return
    }


    const today =
      getTodayDate()


    recordHistory(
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


    setVisible(false)

    setReminder(null)


    window.dispatchEvent(
      new Event(
        'remindersUpdated'
      )
    )

  }


  // ======================================
  // NOTHING TO SHOW
  // ======================================

  if (
    !visible ||
    !reminder
  ) {

    return null

  }


  // ======================================
  // POPUP
  // ======================================

  return (

    <div className="reminder-overlay">

      <div className="reminder-popup">

        <div className="reminder-popup-icon">

          {reminder.icon || '🔔'}

        </div>


        <div className="reminder-popup-label">

          🔔 Reminder

        </div>


        <h2>

          {reminder.title}

        </h2>


        <div className="reminder-popup-time">

          {formatTime(
            reminder.time
          )}

        </div>


        {reminder.note && (

          <p className="reminder-popup-note">

            {reminder.note}

          </p>

        )}


        <div className="reminder-popup-actions">


          {/* DONE */}

          <button
            type="button"
            className="reminder-popup-done"
            onClick={
              completeReminder
            }
          >

            ✓ I've done this

          </button>


          {/* SNOOZE */}

          <button
            type="button"
            className="reminder-popup-snooze"
            onClick={
              snoozeReminder
            }
          >

            ⏰ Remind me in 30 minutes

          </button>


          {/* NO RESPONSE */}

          <button
            type="button"
            className="reminder-popup-no-response"
            onClick={
              noResponse
            }
          >

            🕐 Record no response

          </button>

        </div>

      </div>

    </div>

  )

}


export default ReminderOverlay