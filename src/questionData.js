const defaultQuestions = [
  {
    id: 1,
    question: 'Which animal is this?',
    questionType: 'image',
    questionMedia: '🐘',

    options: [
      {
        type: 'text',
        value: 'Dog'
      },
      {
        type: 'text',
        value: 'Elephant'
      },
      {
        type: 'text',
        value: 'Cat'
      },
      {
        type: 'text',
        value: 'Lion'
      }
    ],

    answer: 'Elephant'
  },

  {
    id: 2,
    question: 'Which one is a fruit?',
    questionType: 'image',
    questionMedia: '🍎',

    options: [
      {
        type: 'text',
        value: 'Apple'
      },
      {
        type: 'text',
        value: 'Chair'
      },
      {
        type: 'text',
        value: 'Car'
      },
      {
        type: 'text',
        value: 'House'
      }
    ],

    answer: 'Apple'
  },

  {
    id: 3,
    question: 'What do we use to tell time?',
    questionType: 'image',
    questionMedia: '⏰',

    options: [
      {
        type: 'text',
        value: 'Clock'
      },
      {
        type: 'text',
        value: 'Spoon'
      },
      {
        type: 'text',
        value: 'Book'
      },
      {
        type: 'text',
        value: 'Umbrella'
      }
    ],

    answer: 'Clock'
  },

  {
    id: 4,
    question: 'Which one can fly?',
    questionType: 'image',
    questionMedia: '🐦',

    options: [
      {
        type: 'text',
        value: 'Dog'
      },
      {
        type: 'text',
        value: 'Fish'
      },
      {
        type: 'text',
        value: 'Bird'
      },
      {
        type: 'text',
        value: 'Elephant'
      }
    ],

    answer: 'Bird'
  },

  {
    id: 5,
    question: 'Which season is usually the coldest?',
    questionType: 'image',
    questionMedia: '❄️',

    options: [
      {
        type: 'text',
        value: 'Summer'
      },
      {
        type: 'text',
        value: 'Winter'
      },
      {
        type: 'text',
        value: 'Spring'
      },
      {
        type: 'text',
        value: 'Autumn'
      }
    ],

    answer: 'Winter'
  }
]


export function getQuestions() {

  const savedQuestions =
    localStorage.getItem('quizQuestions')


  if (savedQuestions) {
    return JSON.parse(savedQuestions)
  }


  localStorage.setItem(
    'quizQuestions',
    JSON.stringify(defaultQuestions)
  )


  return defaultQuestions
}


export function saveQuestions(questions) {

  localStorage.setItem(
    'quizQuestions',
    JSON.stringify(questions)
  )
}