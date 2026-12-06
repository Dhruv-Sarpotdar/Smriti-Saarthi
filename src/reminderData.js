const defaultReminders = [
  {
    id: 1,
    title: 'Evening medicine',
    category: 'Medicine',
    icon: '💊',
    time: '20:00',
    repeat: 'Every day',
    days: [],
    date: '',
    note: 'Take your evening medicine after dinner.',
    enabled: true,
    snoozedUntil: null,
    lastCompletedDate: null,
    lastResponseDate: null
  },
  {
    id: 2,
    title: 'Drink water',
    category: 'Health',
    icon: '💧',
    time: '10:00',
    repeat: 'Every day',
    days: [],
    date: '',
    note: 'Have a glass of water.',
    enabled: true,
    snoozedUntil: null,
    lastCompletedDate: null,
    lastResponseDate: null
  },
  {
    id: 3,
    title: 'Memory exercise',
    category: 'Activity',
    icon: '🧠',
    time: '11:00',
    repeat: 'Every day',
    days: [],
    date: '',
    note: 'Spend a few minutes exercising your memory.',
    enabled: true,
    snoozedUntil: null,
    lastCompletedDate: null,
    lastResponseDate: null
  }
]


export function getReminders() {
  const saved = localStorage.getItem('smritiReminders')

  if (saved) {
    try {
      const parsed = JSON.parse(saved)

      if (Array.isArray(parsed)) {
        return parsed
      }

      localStorage.removeItem('smritiReminders')

    } catch (error) {
      console.error(
        'Could not read reminders:',
        error
      )

      localStorage.removeItem(
        'smritiReminders'
      )
    }
  }

  const freshReminders =
    JSON.parse(
      JSON.stringify(
        defaultReminders
      )
    )

  localStorage.setItem(
    'smritiReminders',
    JSON.stringify(
      freshReminders
    )
  )

  return freshReminders
}


export function saveReminders(
  reminders
) {
  localStorage.setItem(
    'smritiReminders',
    JSON.stringify(
      reminders
    )
  )
}


export function addReminder(
  reminder
) {
  const reminders =
    getReminders()

  const newReminder = {
    ...reminder,

    id: Date.now(),

    enabled:
      reminder.enabled !== false,

    days:
      Array.isArray(reminder.days)
        ? reminder.days
        : [],

    date:
      reminder.date || '',

    snoozedUntil:
      null,

    lastCompletedDate:
      null,

    lastResponseDate:
      null
  }

  const updated = [
    ...reminders,
    newReminder
  ]

  saveReminders(
    updated
  )

  return newReminder
}


export function updateReminder(
  updatedReminder
) {
  const reminders =
    getReminders()

  const updated =
    reminders.map(
      reminder =>
        reminder.id ===
        updatedReminder.id
          ? updatedReminder
          : reminder
    )

  saveReminders(
    updated
  )

  return updated
}


export function deleteReminder(
  id
) {
  const reminders =
    getReminders()

  const updated =
    reminders.filter(
      reminder =>
        reminder.id !== id
    )

  saveReminders(
    updated
  )

  return updated
}


export function resetReminders() {
  localStorage.removeItem(
    'smritiReminders'
  )

  return getReminders()
}