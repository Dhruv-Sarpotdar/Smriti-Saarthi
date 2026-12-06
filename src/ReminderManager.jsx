import { useState } from 'react'

import {
  getReminders,
  addReminder,
  updateReminder,
  deleteReminder
} from './reminderData'


const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
]


const EMPTY_FORM = {

  title: '',

  category: 'Medicine',

  icon: '💊',

  time: '20:00',

  repeat: 'Every day',

  days: [],

  date: '',

  note: '',

  enabled: true

}


function ReminderManager({
  onBack
}) {

  const [
    reminders,
    setReminders
  ] = useState(
    getReminders()
  )


  const [
    showForm,
    setShowForm
  ] = useState(false)


  const [
    editingReminder,
    setEditingReminder
  ] = useState(null)


  const [
    form,
    setForm
  ] = useState(
    EMPTY_FORM
  )


  // ========================================
  // ADD
  // ========================================

  function openAddForm() {

    const today =
      new Date()
        .toISOString()
        .split('T')[0]


    setEditingReminder(
      null
    )


    setForm({

      ...EMPTY_FORM,

      date: today

    })


    setShowForm(
      true
    )

  }


  // ========================================
  // EDIT
  // ========================================

  function openEditForm(
    reminder
  ) {

    setEditingReminder(
      reminder
    )


    setForm({

      ...EMPTY_FORM,

      ...reminder,

      days:
        reminder.days || []

    })


    setShowForm(
      true
    )

  }


  // ========================================
  // CLOSE
  // ========================================

  function closeForm() {

    setShowForm(
      false
    )

    setEditingReminder(
      null
    )

    setForm(
      EMPTY_FORM
    )

  }


  // ========================================
  // INPUT
  // ========================================

  function handleChange(
    event
  ) {

    const {
      name,
      value
    } =
      event.target


    setForm(
      previous => ({

        ...previous,

        [name]:
          value

      })
    )

  }


  // ========================================
  // DAYS
  // ========================================

  function toggleDay(
    day
  ) {

    setForm(
      previous => {

        const exists =
          previous.days.includes(
            day
          )


        return {

          ...previous,

          days:
            exists

              ? previous.days.filter(
                  item =>
                    item !== day
                )

              : [
                  ...previous.days,
                  day
                ]

        }

      }
    )

  }


  // ========================================
  // SAVE
  // ========================================

  function handleSubmit(
    event
  ) {

    event.preventDefault()


    if (
      !form.title.trim()
    ) {

      alert(
        'Please enter a reminder.'
      )

      return

    }


    if (
      !form.time
    ) {

      alert(
        'Please select a time.'
      )

      return

    }


    if (
      form.repeat ===
        'Specific days' &&
      form.days.length === 0
    ) {

      alert(
        'Please select at least one day.'
      )

      return

    }


    if (
      form.repeat ===
        'Once' &&
      !form.date
    ) {

      alert(
        'Please select a date.'
      )

      return

    }


    let updated


    if (
      editingReminder
    ) {

      updated =
        updateReminder({

          ...form,

          id:
            editingReminder.id,

          snoozedUntil:
            null

        })

    } else {

      addReminder(
        form
      )

      updated =
        getReminders()

    }


    setReminders(
      updated
    )


    closeForm()

  }


  // ========================================
  // DELETE
  // ========================================

  function handleDelete(
    id
  ) {

    const confirmed =
      window.confirm(
        'Delete this reminder?'
      )


    if (!confirmed) {
      return
    }


    setReminders(
      deleteReminder(
        id
      )
    )

  }


  // ========================================
  // ENABLE / DISABLE
  // ========================================

  function toggleReminder(
    reminder
  ) {

    setReminders(
      updateReminder({

        ...reminder,

        enabled:
          !reminder.enabled

      })
    )

  }


  // ========================================
  // FORMAT TIME
  // ========================================

  function formatTime(
    time
  ) {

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


    const date =
      new Date()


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
  // FORM
  // ========================================

  if (showForm) {

    return (

      <div className="main reminder-manager-page">

        <div className="game-topbar">

          <button
            type="button"
            className="back-button"
            onClick={
              closeForm
            }
          >
            ← Back
          </button>


          <span>
            {editingReminder
              ? 'Edit Reminder'
              : 'Add Reminder'}
          </span>

        </div>


        <form
          className="reminder-form"
          onSubmit={
            handleSubmit
          }
        >

          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Reminder
            </label>


            <input
              className="reminder-form-input"
              type="text"
              name="title"
              value={
                form.title
              }
              onChange={
                handleChange
              }
              placeholder="e.g. Morning medicine"
              required
            />

          </div>


          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Category
            </label>


            <select
              className="reminder-form-select"
              name="category"
              value={
                form.category
              }
              onChange={
                handleChange
              }
            >

              <option>
                Medicine
              </option>

              <option>
                Health
              </option>

              <option>
                Appointment
              </option>

              <option>
                Activity
              </option>

              <option>
                Family
              </option>

              <option>
                Custom
              </option>

            </select>

          </div>


          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Icon
            </label>


            <select
              className="reminder-form-select"
              name="icon"
              value={
                form.icon
              }
              onChange={
                handleChange
              }
            >

              <option value="💊">
                💊 Medicine
              </option>

              <option value="💧">
                💧 Water
              </option>

              <option value="🍽️">
                🍽️ Food
              </option>

              <option value="🩺">
                🩺 Doctor
              </option>

              <option value="🚶">
                🚶 Exercise
              </option>

              <option value="🧠">
                🧠 Memory
              </option>

              <option value="📞">
                📞 Family Call
              </option>

              <option value="🛏️">
                🛏️ Bedtime
              </option>

              <option value="🔔">
                🔔 General
              </option>

            </select>

          </div>


          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Time
            </label>


            <input
              className="reminder-form-input"
              type="time"
              name="time"
              value={
                form.time
              }
              onChange={
                handleChange
              }
              required
            />

          </div>


          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Repeat
            </label>


            <select
              className="reminder-form-select"
              name="repeat"
              value={
                form.repeat
              }
              onChange={
                handleChange
              }
            >

              <option>
                Once
              </option>

              <option>
                Every day
              </option>

              <option>
                Weekdays
              </option>

              <option>
                Weekends
              </option>

              <option>
                Specific days
              </option>

            </select>

          </div>


          {form.repeat ===
            'Once' && (

            <div
              className="reminder-form-group"
            >

              <label
                className="reminder-form-label"
              >
                Date
              </label>


              <input
                className="reminder-form-input"
                type="date"
                name="date"
                value={
                  form.date
                }
                onChange={
                  handleChange
                }
                required
              />

            </div>

          )}


          {form.repeat ===
            'Specific days' && (

            <div
              className="reminder-form-group"
            >

              <label
                className="reminder-form-label"
              >
                Select days
              </label>


              <div
                className="reminder-days"
              >

                {DAYS.map(
                  day => (

                    <button
                      key={day}
                      type="button"
                      className={
                        form.days.includes(
                          day
                        )
                          ? 'reminder-day active'
                          : 'reminder-day'
                      }
                      onClick={() =>
                        toggleDay(
                          day
                        )
                      }
                    >
                      {day.slice(
                        0,
                        3
                      )}
                    </button>

                  )
                )}

              </div>

            </div>

          )}


          <div
            className="reminder-form-group"
          >

            <label
              className="reminder-form-label"
            >
              Note
            </label>


            <textarea
              className="reminder-form-textarea"
              name="note"
              value={
                form.note
              }
              onChange={
                handleChange
              }
              placeholder="Optional instructions"
            />

          </div>


          <label
            className="reminder-enabled"
          >

            <input
              type="checkbox"
              checked={
                form.enabled
              }
              onChange={
                event =>
                  setForm(
                    previous => ({
                      ...previous,
                      enabled:
                        event.target.checked
                    })
                  )
              }
            />


            <span>
              Reminder is active
            </span>

          </label>


          <button
            type="submit"
            className="play-button"
            style={{
              width: '100%'
            }}
          >
            {editingReminder
              ? '✓ Save Changes'
              : '+ Add Reminder'}
          </button>

        </form>

      </div>

    )

  }


  // ========================================
  // LIST
  // ========================================

  return (

    <div className="main reminder-manager-page">

      <div className="game-topbar">

        <button
          type="button"
          className="back-button"
          onClick={
            onBack
          }
        >
          ← Dashboard
        </button>


        <span>
          Reminders
        </span>

      </div>


      <div
        className="reminder-manager-header"
      >

        <div
          className="reminder-manager-icon"
        >
          🔔
        </div>


        <h2>
          Reminder Manager
        </h2>


        <p>
          Manage the patient's reminders.
        </p>

      </div>


      <button
        type="button"
        className="play-button reminder-add-button"
        onClick={
          openAddForm
        }
      >
        + Add Reminder
      </button>


      {reminders.length === 0 ? (

        <div className="reminder-empty">

          <div
            className="reminder-empty-icon"
          >
            🔔
          </div>


          <h3>
            No reminders yet
          </h3>


          <p>
            Add a reminder to help
            maintain the patient's routine.
          </p>

        </div>

      ) : (

        reminders.map(
          reminder => (

            <div
              key={
                reminder.id
              }
              className={
                reminder.enabled
                  ? 'reminder-item'
                  : 'reminder-item disabled'
              }
            >

              <div
                className="reminder-item-main"
              >

                <div
                  className="reminder-item-icon"
                >
                  {reminder.icon}
                </div>


                <div
                  className="reminder-item-info"
                >

                  <h3
                    className="reminder-item-title"
                  >
                    {reminder.title}
                  </h3>


                  <p
                    className="reminder-item-time"
                  >
                    {formatTime(
                      reminder.time
                    )}
                  </p>


                  <p
                    className="reminder-item-repeat"
                  >

                    {reminder.repeat}


                    {reminder.repeat ===
                      'Once' &&
                      reminder.date &&
                      ` • ${reminder.date}`}


                    {reminder.repeat ===
                      'Specific days' &&
                      reminder.days.length > 0 &&
                      ` • ${reminder.days.join(', ')}`}

                  </p>


                  {reminder.note && (

                    <p
                      className="reminder-item-note"
                    >
                      {reminder.note}
                    </p>

                  )}

                </div>


                <button
                  type="button"
                  className="reminder-toggle"
                  onClick={() =>
                    toggleReminder(
                      reminder
                    )
                  }
                >
                  {reminder.enabled
                    ? '🔔'
                    : '🔕'}
                </button>

              </div>


              <div
                className="reminder-actions"
              >

                <button
                  type="button"
                  className="secondary-button reminder-action-button"
                  onClick={() =>
                    openEditForm(
                      reminder
                    )
                  }
                >
                  ✏️ Edit
                </button>


                <button
                  type="button"
                  className="secondary-button reminder-action-button"
                  onClick={() =>
                    handleDelete(
                      reminder.id
                    )
                  }
                >
                  🗑️ Delete
                </button>

              </div>

            </div>

          )
        )

      )}

    </div>

  )

}


export default ReminderManager