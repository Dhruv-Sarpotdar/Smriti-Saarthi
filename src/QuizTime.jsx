import { useEffect, useMemo, useState } from 'react'
import { getQuestions } from './questionData'


// ======================================================
// DATA
// ======================================================

const WORDS = [
  'apple',
  'garden',
  'river',
  'chair',
  'flower',
  'window',
  'school',
  'market',
  'coffee',
  'book',
  'orange',
  'table',
  'bicycle',
  'house',
  'cloud',
  'train',
  'doctor',
  'music',
  'camera',
  'forest',
  'pencil',
  'garden',
  'clock',
  'bridge',
  'family',
  'rain',
  'bread',
  'flower',
  'letter',
  'morning'
]


const OBJECTS = [
  {
    emoji: '🍎',
    name: 'Apple',
    category: 'fruit'
  },
  {
    emoji: '🍌',
    name: 'Banana',
    category: 'fruit'
  },
  {
    emoji: '🍊',
    name: 'Orange',
    category: 'fruit'
  },
  {
    emoji: '🍇',
    name: 'Grapes',
    category: 'fruit'
  },
  {
    emoji: '🥕',
    name: 'Carrot',
    category: 'vegetable'
  },
  {
    emoji: '🥔',
    name: 'Potato',
    category: 'vegetable'
  },
  {
    emoji: '🚗',
    name: 'Car',
    category: 'vehicle'
  },
  {
    emoji: '🚲',
    name: 'Bicycle',
    category: 'vehicle'
  },
  {
    emoji: '🚂',
    name: 'Train',
    category: 'vehicle'
  },
  {
    emoji: '🚌',
    name: 'Bus',
    category: 'vehicle'
  },
  {
    emoji: '🐘',
    name: 'Elephant',
    category: 'animal'
  },
  {
    emoji: '🐕',
    name: 'Dog',
    category: 'animal'
  },
  {
    emoji: '🐈',
    name: 'Cat',
    category: 'animal'
  },
  {
    emoji: '🐦',
    name: 'Bird',
    category: 'animal'
  },
  {
    emoji: '🌸',
    name: 'Flower',
    category: 'nature'
  },
  {
    emoji: '🌳',
    name: 'Tree',
    category: 'nature'
  },
  {
    emoji: '☀️',
    name: 'Sun',
    category: 'nature'
  },
  {
    emoji: '🌙',
    name: 'Moon',
    category: 'nature'
  },
  {
    emoji: '📖',
    name: 'Book',
    category: 'object'
  },
  {
    emoji: '✏️',
    name: 'Pencil',
    category: 'object'
  },
  {
    emoji: '🔑',
    name: 'Key',
    category: 'object'
  },
  {
    emoji: '☕',
    name: 'Cup',
    category: 'object'
  }
]


const CATEGORIES = [
  {
    name: 'fruit',
    examples: [
      'Apple',
      'Banana',
      'Orange',
      'Mango',
      'Grapes'
    ]
  },
  {
    name: 'animal',
    examples: [
      'Dog',
      'Cat',
      'Elephant',
      'Horse',
      'Tiger'
    ]
  },
  {
    name: 'vehicle',
    examples: [
      'Car',
      'Bus',
      'Train',
      'Bicycle',
      'Truck'
    ]
  },
  {
    name: 'vegetable',
    examples: [
      'Carrot',
      'Potato',
      'Tomato',
      'Spinach',
      'Peas'
    ]
  },
  {
    name: 'household object',
    examples: [
      'Chair',
      'Table',
      'Cup',
      'Lamp',
      'Clock'
    ]
  }
]


// ======================================================
// HELPERS
// ======================================================

function randomItem(array) {

  return array[
    Math.floor(
      Math.random() *
      array.length
    )
  ]

}


function shuffle(array) {

  const copy = [...array]

  for (
    let i = copy.length - 1;
    i > 0;
    i--
  ) {

    const j =
      Math.floor(
        Math.random() *
        (i + 1)
      )

    const temp =
      copy[i]

    copy[i] =
      copy[j]

    copy[j] =
      temp

  }

  return copy

}


function sample(
  array,
  count
) {

  return shuffle(array)
    .slice(
      0,
      count
    )

}


function makeId(
  prefix
) {

  return (
    `${prefix}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`
  )

}


// ======================================================
// QUESTION GENERATORS
// ======================================================

function generateWordRecall() {

  const count =
    randomItem([
      3,
      4,
      5
    ])


  const words =
    sample(
      WORDS,
      count
    )


  const correct =
    randomItem(words)


  const options =
    shuffle([
      correct,
      ...sample(
        WORDS.filter(
          word =>
            !words.includes(word)
        ),
        3
      )
    ])


  return {

    id:
      makeId('word-recall'),

    type:
      'memory',

    difficulty:
      count >= 5 ? 4 : 2,

    instruction:
      `Remember these words: ${words.join(' • ')}`,

    question:
      `Which of these words was in the list?`,

    options,

    answer:
      correct,

    explanation:
      `The word "${correct}" appeared in the memory list.`

  }

}


function generatePositionRecall() {

  const objects =
    sample(
      OBJECTS,
      5
    )


  const position =
    Math.floor(
      Math.random() *
      objects.length
    )


  const correct =
    objects[position].name


  const options =
    shuffle([
      correct,
      ...sample(
        OBJECTS.filter(
          item =>
            !objects.includes(item)
        ),
        3
      ).map(
        item =>
          item.name
      )
    ])


  return {

    id:
      makeId('position'),

    type:
      'memory',

    difficulty:
      3,

    instruction:
      `Remember this order: ${objects
        .map(
          item =>
            item.emoji
        )
        .join(' → ')}`,

    question:
      `Which object was in position ${position + 1}?`,

    options,

    answer:
      correct,

    explanation:
      `${correct} was in position ${position + 1}.`

  }

}


function generateSequenceQuestion() {

  const numbers =
    sample(
      Array.from(
        {
          length: 20
        },
        (_, index) =>
          index + 1
      ),
      3
    ).sort(
      (a, b) =>
        a - b
    )


  const step =
    randomItem([
      1,
      2,
      3,
      5
    ])


  const start =
    randomItem([
      2,
      3,
      4,
      5,
      6,
      7,
      10
    ])


  const sequence = [
    start,
    start + step,
    start + step * 2,
    start + step * 3
  ]


  const missingIndex =
    randomItem([
      1,
      2,
      3
    ])


  const answer =
    sequence[missingIndex]


  const displayed =
    sequence.map(
      (
        number,
        index
      ) =>
        index === missingIndex
          ? '?'
          : number
    )


  const options =
    shuffle([
      answer,
      answer + step,
      Math.max(
        1,
        answer - step
      ),
      answer + 2
    ])


  return {

    id:
      makeId('sequence'),

    type:
      'reasoning',

    difficulty:
      2,

    question:
      `What number should replace the ?\n\n${displayed.join('  →  ')}`,

    options:
      options.map(
        String
      ),

    answer:
      String(answer),

    explanation:
      `The numbers increase by ${step}.`

  }

}


function generateOddOneOut() {

  const groups = [

    {
      items: [
        'Apple',
        'Banana',
        'Orange',
        'Carrot'
      ],
      answer:
        'Carrot'
    },

    {
      items: [
        'Dog',
        'Cat',
        'Elephant',
        'Car'
      ],
      answer:
        'Car'
    },

    {
      items: [
        'Bus',
        'Train',
        'Bicycle',
        'Mango'
      ],
      answer:
        'Mango'
    },

    {
      items: [
        'Chair',
        'Table',
        'Cup',
        'Tiger'
      ],
      answer:
        'Tiger'
    },

    {
      items: [
        'Rose',
        'Tree',
        'Flower',
        'Bicycle'
      ],
      answer:
        'Bicycle'
    }

  ]


  const group =
    randomItem(groups)


  return {

    id:
      makeId('odd-one'),

    type:
      'attention',

    difficulty:
      2,

    question:
      'Which one does NOT belong with the others?',

    options:
      shuffle(
        group.items
      ),

    answer:
      group.answer,

    explanation:
      `${group.answer} belongs to a different category.`

  }

}


function generateCategoryQuestion() {

  const category =
    randomItem(
      CATEGORIES
    )


  const correct =
    randomItem(
      category.examples
    )


  const otherCategories =
    CATEGORIES.filter(
      item =>
        item.name !==
        category.name
    )


  const wrong =
    otherCategories
      .map(
        item =>
          randomItem(
            item.examples
          )
      )


  const options =
    shuffle([
      correct,
      ...wrong.slice(
        0,
        3
      )
    ])


  return {

    id:
      makeId('category'),

    type:
      'language',

    difficulty:
      1,

    question:
      `Which of these is a ${category.name}?`,

    options,

    answer:
      correct,

    explanation:
      `${correct} is a ${category.name}.`

  }

}


function generateAssociationQuestion() {

  const associations = [

    {
      question:
        'Which item would you most likely use to tell the time?',

      options: [
        'Clock',
        'Spoon',
        'Pillow',
        'Shoe'
      ],

      answer:
        'Clock'
    },

    {
      question:
        'Which item would you use to open a locked door?',

      options: [
        'Key',
        'Cup',
        'Book',
        'Plate'
      ],

      answer:
        'Key'
    },

    {
      question:
        'Which item would you normally read?',

      options: [
        'Book',
        'Fork',
        'Shoe',
        'Umbrella'
      ],

      answer:
        'Book'
    },

    {
      question:
        'Which item is normally used for writing?',

      options: [
        'Pencil',
        'Plate',
        'Pillow',
        'Spoon'
      ],

      answer:
        'Pencil'
    },

    {
      question:
        'Which vehicle normally travels on railway tracks?',

      options: [
        'Train',
        'Bicycle',
        'Car',
        'Boat'
      ],

      answer:
        'Train'
    },

    {
      question:
        'Which object would you normally drink from?',

      options: [
        'Cup',
        'Chair',
        'Clock',
        'Pencil'
      ],

      answer:
        'Cup'
    }

  ]


  const item =
    randomItem(
      associations
    )


  return {

    id:
      makeId('association'),

    type:
      'reasoning',

    difficulty:
      1,

    question:
      item.question,

    options:
      shuffle(
        item.options
      ),

    answer:
      item.answer,

    explanation:
      item.answer

  }

}


function generateAttentionQuestion() {

  const sets = [

    {
      items: [
        '🍎',
        '🍎',
        '🍎',
        '🍌'
      ],
      answer:
        '🍌'
    },

    {
      items: [
        '🚗',
        '🚗',
        '🚲',
        '🚗'
      ],
      answer:
        '🚲'
    },

    {
      items: [
        '🐘',
        '🐘',
        '🐘',
        '🐕'
      ],
      answer:
        '🐕'
    },

    {
      items: [
        '🌸',
        '🌸',
        '🌙',
        '🌸'
      ],
      answer:
        '🌙'
    },

    {
      items: [
        '🔑',
        '🔑',
        '☕',
        '🔑'
      ],
      answer:
        '☕'
    }

  ]


  const set =
    randomItem(sets)


  return {

    id:
      makeId('attention'),

    type:
      'attention',

    difficulty:
      2,

    question:
      `Which symbol appears only once?\n\n${set.items.join('  ')}`,

    options:
      shuffle([
        set.answer,
        ...sample(
          OBJECTS.map(
            item =>
              item.emoji
          ).filter(
            emoji =>
              emoji !==
              set.answer
          ),
          3
        )
      ]),

    answer:
      set.answer,

    explanation:
      `${set.answer} is the only symbol that appears once.`

  }

}


function generateVisualMemory() {

  const objects =
    sample(
      OBJECTS,
      4
    )


  const removed =
    randomItem(
      objects
    )


  const changedObjects =
    objects.filter(
      item =>
        item !== removed
    )


  const replacement =
    randomItem(
      OBJECTS.filter(
        item =>
          !objects.includes(item)
      )
    )


  const firstDisplay =
    objects
      .map(
        item =>
          item.emoji
      )
      .join('  ')


  const secondDisplay =
    [
      ...changedObjects,
      replacement
    ]
      .map(
        item =>
          item.emoji
      )
      .sort()
      .join('  ')


  return {

    id:
      makeId('visual-change'),

    type:
      'memory',

    difficulty:
      4,

    instruction:
      `Remember this group:\n\n${firstDisplay}`,

    question:
      `One object was changed. Which object from the original group disappeared?`,

    options:
      shuffle([
        removed.name,
        ...sample(
          OBJECTS.filter(
            item =>
              !objects.includes(item)
          ),
          3
        ).map(
          item =>
            item.name
        )
      ]),

    answer:
      removed.name,

    explanation:
      `${removed.name} was present in the original group.`

  }

}


function generateNumberMemory() {

  const length =
    randomItem([
      3,
      4,
      5
    ])


  const numbers =
    Array.from(
      {
        length
      },
      () =>
        Math.floor(
          Math.random() * 9
        ) + 1
    )


  const correct =
    randomItem(
      numbers
    )


  const options =
    shuffle([
      correct,
      ...sample(
        Array.from(
          {
            length: 9
          },
          (_, index) =>
            index + 1
        ).filter(
          number =>
            number !==
            correct
        ),
        3
      )
    ])


  return {

    id:
      makeId('number-memory'),

    type:
      'memory',

    difficulty:
      length >= 5 ? 4 : 3,

    instruction:
      `Remember this number sequence:\n\n${numbers.join('   ')}`,

    question:
      'Which number appeared in the sequence?',

    options:
      options.map(
        String
      ),

    answer:
      String(correct),

    explanation:
      `${correct} appeared in the sequence.`

  }

}


function generateLetterMemory() {

  const letters =
    sample(
      [
        'A',
        'B',
        'C',
        'D',
        'E',
        'F',
        'G',
        'H',
        'J',
        'K',
        'L',
        'M',
        'N',
        'P',
        'R',
        'S',
        'T',
        'W'
      ],
      4
    )


  const correct =
    randomItem(
      letters
    )


  const options =
    shuffle([
      correct,
      ...sample(
        [
          'A',
          'B',
          'C',
          'D',
          'E',
          'F',
          'G',
          'H',
          'J',
          'K',
          'L',
          'M',
          'N',
          'P',
          'R',
          'S',
          'T',
          'W'
        ].filter(
          letter =>
            !letters.includes(
              letter
            )
        ),
        3
      )
    ])


  return {

    id:
      makeId('letter-memory'),

    type:
      'memory',

    difficulty:
      3,

    instruction:
      `Remember these letters:\n\n${letters.join('  ')}`,

    question:
      'Which letter was shown?',

    options,

    answer:
      correct,

    explanation:
      `${correct} was part of the original sequence.`

  }

}


function generateEverydayReasoning() {

  const questions = [

    {
      question:
        'If you are feeling cold, which would normally help?',

      options: [
        'Wear a sweater',
        'Eat ice cream',
        'Open the freezer',
        'Pour cold water'
      ],

      answer:
        'Wear a sweater'
    },

    {
      question:
        'If it is raining outside, what would you probably take?',

      options: [
        'Umbrella',
        'Sunglasses',
        'Swimming goggles',
        'Beach ball'
      ],

      answer:
        'Umbrella'
    },

    {
      question:
        'If you are hungry, what would normally be appropriate?',

      options: [
        'Have a meal',
        'Go to sleep immediately',
        'Turn off the lights',
        'Wear a jacket'
      ],

      answer:
        'Have a meal'
    },

    {
      question:
        'What would you normally do before going to bed?',

      options: [
        'Brush your teeth',
        'Have breakfast',
        'Go to school',
        'Eat lunch'
      ],

      answer:
        'Brush your teeth'
    },

    {
      question:
        'Which should normally be kept in a refrigerator?',

      options: [
        'Milk',
        'Shoes',
        'Books',
        'Pencils'
      ],

      answer:
        'Milk'
    },

    {
      question:
        'What would you normally use to call someone?',

      options: [
        'Phone',
        'Plate',
        'Chair',
        'Spoon'
      ],

      answer:
        'Phone'
    }

  ]


  const item =
    randomItem(
      questions
    )


  return {

    id:
      makeId('everyday'),

    type:
      'reasoning',

    difficulty:
      1,

    question:
      item.question,

    options:
      shuffle(
        item.options
      ),

    answer:
      item.answer,

    explanation:
      item.answer

  }

}


function generateDelayedRecall(
  previousMemoryItems
) {

  if (
    !previousMemoryItems ||
    previousMemoryItems.length === 0
  ) {

    return null

  }


  const item =
    randomItem(
      previousMemoryItems
    )


  return {

    id:
      makeId('delayed-recall'),

    type:
      'delayed-memory',

    difficulty:
      5,

    question:
      `A little earlier you were shown some information. Which of these did you see?`,

    options:
      shuffle([
        item.answer,
        ...sample(
          WORDS.filter(
            word =>
              word !==
              item.answer
          ),
          3
        )
      ]),

    answer:
      item.answer,

    explanation:
      `${item.answer} appeared earlier in the session.`

  }

}


// ======================================================
// GENERATED QUESTION POOL
// ======================================================

function generateQuestion(
  previousMemoryItems
) {

  const generators = [

    generateWordRecall,
    generatePositionRecall,
    generateSequenceQuestion,
    generateOddOneOut,
    generateCategoryQuestion,
    generateAssociationQuestion,
    generateAttentionQuestion,
    generateVisualMemory,
    generateNumberMemory,
    generateLetterMemory,
    generateEverydayReasoning

  ]


  if (
    previousMemoryItems.length > 0
  ) {

    generators.push(
      () =>
        generateDelayedRecall(
          previousMemoryItems
        )
    )

  }


  const generator =
    randomItem(
      generators
    )


  return generator()

}


// ======================================================
// ADMIN QUESTIONS
// ======================================================

function convertAdminQuestion(
  question
) {

  if (
    !question
  ) {

    return null

  }


  const rawQuestion =
    typeof question.question ===
    'object'

      ? question.question.value

      : question.question


  const options =
    (question.options || [])
      .map(
        option => {

          if (
            typeof option ===
            'object'
          ) {

            return String(
              option.value ?? ''
            )

          }

          return String(
            option
          )

        }
      )


  const answer =
    typeof question.answer ===
    'object'

      ? String(
          question.answer.value ?? ''
        )

      : String(
          question.answer ?? ''
        )


  if (
    !rawQuestion ||
    options.length < 2 ||
    !answer
  ) {

    return null

  }


  return {

    id:
      `admin-${question.id || Math.random()}`,

    type:
      'admin',

    difficulty:
      Number(
        question.difficulty || 2
      ),

    question:
      rawQuestion,

    questionType:
      question.questionType || 'text',

    questionMedia:
      question.questionMedia || null,

    options:
      shuffle(options),

    answer,

    explanation:
      'This question was created by the administrator.'

  }

}


// ======================================================
// BUILD SESSION
// ======================================================

function buildSession() {

  let adminQuestions = []


  try {

    adminQuestions =
      getQuestions()
        .map(
          convertAdminQuestion
        )
        .filter(Boolean)

  } catch {

    adminQuestions = []

  }


  const recent =
    JSON.parse(
      localStorage.getItem(
        'quizRecentQuestions'
      ) || '[]'
    )


  const session = []


  const memoryItems = []


  // --------------------------------------------------
  // Try to include some admin questions
  // --------------------------------------------------

  if (
    adminQuestions.length > 0
  ) {

    const availableAdmin =
      adminQuestions.filter(
        question =>
          !recent.includes(
            question.id
          )
      )


    const selectedAdmin =
      sample(
        availableAdmin.length > 0
          ? availableAdmin
          : adminQuestions,
        Math.min(
          2,
          adminQuestions.length
        )
      )


    session.push(
      ...selectedAdmin
    )

  }


  // --------------------------------------------------
  // Generate remaining questions
  // --------------------------------------------------

  let attempts = 0


  while (
    session.length < 10 &&
    attempts < 100
  ) {

    attempts += 1


    const question =
      generateQuestion(
        memoryItems
      )


    if (
      !question
    ) {

      continue

    }


    const sameType =
      session.filter(
        item =>
          item.type ===
          question.type
      ).length


    // Don't let one type dominate
    if (
      sameType >= 3
    ) {

      continue

    }


    session.push(
      question
    )


    // Save memory answers
    if (
      question.type ===
      'memory'
    ) {

      memoryItems.push(
        {
          answer:
            question.answer
        }
      )

    }

  }


  // --------------------------------------------------
  // Add delayed recall if possible
  // --------------------------------------------------

  if (
    memoryItems.length > 0 &&
    session.length >= 6
  ) {

    const delayed =
      generateDelayedRecall(
        memoryItems
      )


    if (
      delayed
    ) {

      const replaceIndex =
        Math.min(
          6,
          session.length - 1
        )


      session[
        replaceIndex
      ] = delayed

    }

  }


  // --------------------------------------------------
  // Shuffle the session
  // --------------------------------------------------

  const finalSession =
    shuffle(
      session
    ).slice(
      0,
      10
    )


  // --------------------------------------------------
  // Save recently used IDs
  // --------------------------------------------------

  const newRecent =
    [
      ...recent,
      ...finalSession.map(
        item =>
          item.id
      )
    ]


  localStorage.setItem(
    'quizRecentQuestions',
    JSON.stringify(
      newRecent.slice(-40)
    )
  )


  return finalSession

}


// ======================================================
// COMPONENT
// ======================================================

function QuizTime({ onHome }) {
  const [questions, setQuestions] = useState(() => buildSession())
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())

  const question = questions[currentQuestion]

  useEffect(() => {
    setQuestionStartTime(Date.now())
  }, [currentQuestion])

  function selectAnswer(answer) {
    if (selectedAnswer !== null || !question) return

    const responseTime = Math.round((Date.now() - questionStartTime) / 1000)
    const correct = answer === question.answer

    setSelectedAnswer(answer)
    if (correct) setScore(previous => previous + 1)

    let previousHistory = []
    try {
      previousHistory = JSON.parse(localStorage.getItem('quizHistory') || '[]')
    } catch {
      previousHistory = []
    }

    const newAttempt = {
      question: question.question,
      selectedAnswer: answer,
      correctAnswer: question.answer,
      correct,
      responseTime,
      questionNumber: currentQuestion + 1,
      questionType: question.type,
      difficulty: question.difficulty,
      timestamp: new Date().toISOString(),
      date: new Date().toISOString()
    }

    localStorage.setItem('quizHistory', JSON.stringify([...previousHistory, newAttempt]))
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setFinished(true)
      return
    }
    setCurrentQuestion(previous => previous + 1)
    setSelectedAnswer(null)
  }

  function restartQuiz() {
    setQuestions(buildSession())
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setScore(0)
    setFinished(false)
  }

  const styles = `
    .quiz-page {
      min-height: 100vh;
      box-sizing: border-box;
      background: #f8f7f2;
      color: #29333a;
      padding: 28px 20px 60px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    .quiz-shell {
      width: min(760px, 100%);
      margin: 0 auto;
    }
    .quiz-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
    }
    .quiz-exit {
      border: 1px solid #d8ddd5;
      background: #fff;
      color: #526451;
      border-radius: 14px;
      padding: 11px 17px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
    }
    .quiz-title {
      font-size: 20px;
      font-weight: 800;
      color: #29333a;
    }
    .quiz-counter {
      font-size: 16px;
      font-weight: 700;
      color: #6c786d;
      white-space: nowrap;
    }
    .quiz-progress-wrap {
      height: 12px;
      background: #e5ebe3;
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 24px;
    }
    .quiz-progress-fill-new {
      height: 100%;
      background: #789b78;
      border-radius: 999px;
      transition: width .25s ease;
    }
    .quiz-type {
      text-align: center;
      color: #688067;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: .04em;
      margin-bottom: 12px;
    }
    .quiz-card {
      background: #fff;
      border: 1px solid #e1e3dc;
      border-radius: 26px;
      padding: 30px;
      box-shadow: 0 10px 30px rgba(55, 65, 55, .07);
    }
    .quiz-instruction {
      background: #edf3ea;
      border-radius: 18px;
      padding: 18px 20px;
      margin-bottom: 22px;
      color: #526451;
      font-size: 18px;
      line-height: 1.55;
      text-align: center;
      font-weight: 600;
      white-space: pre-line;
    }
    .quiz-challenge-number {
      margin: 0 0 10px;
      text-align: center;
      color: #899289;
      font-size: 15px;
      font-weight: 700;
    }
    .quiz-question-media {
      width: 180px;
      height: 180px;
      margin: 0 auto 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      background: #f0f4ee;
      border: 1px solid #dde6d9;
      border-radius: 24px;
      font-size: 96px;
      line-height: 1;
    }
    .quiz-question-media img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }
    .quiz-question {
      margin: 0;
      text-align: center;
      color: #28323a;
      font-size: clamp(25px, 4vw, 34px);
      line-height: 1.25;
      white-space: pre-line;
    }
    .quiz-options-new {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 20px;
    }
    .quiz-option-new {
      min-height: 72px;
      border: 2px solid #dfe4dc;
      border-radius: 18px;
      background: #fff;
      color: #303a40;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 14px;
      text-align: left;
      font-size: 19px;
      font-weight: 700;
      cursor: pointer;
      transition: transform .15s ease, border-color .15s ease, background .15s ease;
    }
    .quiz-option-new:hover:not(:disabled) {
      transform: translateY(-2px);
      border-color: #89a689;
      background: #f4f8f2;
    }
    .quiz-option-new:disabled { cursor: default; }
    .quiz-option-new.correct {
      background: #e5f1e2;
      border-color: #76a174;
    }
    .quiz-option-new.incorrect {
      background: #faeaea;
      border-color: #d48787;
    }
    .quiz-letter {
      width: 38px;
      height: 38px;
      flex: 0 0 38px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: #eef3ec;
      color: #587056;
      font-size: 17px;
      font-weight: 800;
    }
    .quiz-option-new.correct .quiz-letter { background: #76a174; color: white; }
    .quiz-option-new.incorrect .quiz-letter { background: #d48787; color: white; }
    .quiz-option-text { flex: 1; white-space: pre-line; }
    .quiz-answer-icon { font-size: 24px; font-weight: 900; }
    .quiz-feedback-new {
      margin-top: 18px;
      border-radius: 18px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 17px;
      line-height: 1.45;
    }
    .quiz-feedback-new.correct { background: #e8f3e5; color: #41613f; }
    .quiz-feedback-new.incorrect { background: #f9eaea; color: #794646; }
    .quiz-next {
      width: 100%;
      margin-top: 18px;
      border: 0;
      border-radius: 17px;
      background: #789b78;
      color: white;
      padding: 17px 22px;
      font-size: 19px;
      font-weight: 800;
      cursor: pointer;
    }
    .quiz-next:hover { background: #678967; }
    .quiz-result-card {
      background: white;
      border: 1px solid #e1e3dc;
      border-radius: 28px;
      padding: 44px 30px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(55, 65, 55, .07);
    }
    .quiz-result-icon { font-size: 56px; margin-bottom: 8px; }
    .quiz-result-card h2 { margin: 0; font-size: 32px; color: #29333a; }
    .quiz-score-new { font-size: 64px; font-weight: 900; color: #6f946f; margin: 12px 0; }
    .quiz-result-text { color: #68736b; font-size: 18px; margin: 0 0 8px; }
    .quiz-message { color: #526451; font-size: 18px; font-weight: 700; margin: 8px 0 25px; }
    .quiz-result-actions { display: grid; gap: 12px; }
    .quiz-secondary {
      width: 100%;
      border: 1px solid #d8ddd5;
      background: #f2f5ef;
      color: #526451;
      border-radius: 17px;
      padding: 16px 20px;
      font-size: 17px;
      font-weight: 800;
      cursor: pointer;
    }
    @media (max-width: 620px) {
      .quiz-page { padding: 18px 14px 40px; }
      .quiz-card { padding: 20px 16px; border-radius: 22px; }
      .quiz-options-new { grid-template-columns: 1fr; }
      .quiz-option-new { min-height: 66px; font-size: 18px; }
      .quiz-question-media { width: 150px; height: 150px; font-size: 80px; margin-bottom: 18px; }
      .quiz-title { font-size: 18px; }
    }
  `

  const typeLabel = {
    memory: '🧠 Memory Challenge',
    'delayed-memory': '⏳ Delayed Recall',
    attention: '🎯 Attention Challenge',
    reasoning: '🧩 Reasoning Challenge',
    language: '🗣️ Language Challenge',
    admin: '📝 Custom Question'
  }[question?.type] || '🧠 Brain Challenge'

  if (finished) {
    const percentage = questions.length
      ? Math.round((score / questions.length) * 100)
      : 0

    return (
      <div className="quiz-page">
        <style>{styles}</style>
        <div className="quiz-shell">
          <div className="quiz-topbar">
            <button type="button" className="quiz-exit" onClick={onHome}>← Home</button>
            <span className="quiz-title">QuizTime</span>
            <span className="quiz-counter">Complete</span>
          </div>

          <div className="quiz-result-card">
            <div className="quiz-result-icon">🎉</div>
            <h2>Quiz Complete!</h2>
            <div className="quiz-score-new">{percentage}%</div>
            <p className="quiz-result-text">
              You got <strong>{score}</strong> out of <strong>{questions.length}</strong> correct.
            </p>
            <p className="quiz-message">
              {percentage >= 80
                ? '🌟 Excellent work!'
                : percentage >= 50
                  ? '👍 Good work! Keep practicing.'
                  : "💪 Good effort! Let's try again."}
            </p>
            <div className="quiz-result-actions">
              <button type="button" className="quiz-next" onClick={restartQuiz}>🔄 New Challenge</button>
              <button type="button" className="quiz-secondary" onClick={onHome}>← Back to Home</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!question) {
    return (
      <div className="quiz-page">
        <style>{styles}</style>
        <div className="quiz-shell">
          <div className="quiz-result-card">
            <div className="quiz-result-icon">🧠</div>
            <h2>No Questions Available</h2>
            <p className="quiz-result-text">Please try starting the quiz again.</p>
            <div className="quiz-result-actions">
              <button type="button" className="quiz-next" onClick={restartQuiz}>🔄 Try Again</button>
              <button type="button" className="quiz-secondary" onClick={onHome}>← Home</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100
  const isCorrect = selectedAnswer === question.answer

  return (
    <div className="quiz-page">
      <style>{styles}</style>
      <div className="quiz-shell">
        <div className="quiz-topbar">
          <button type="button" className="quiz-exit" onClick={onHome}>← Exit</button>
          <span className="quiz-title">QuizTime</span>
          <span className="quiz-counter">{currentQuestion + 1} / {questions.length}</span>
        </div>

        <div className="quiz-progress-wrap" aria-label={`Question ${currentQuestion + 1} of ${questions.length}`}>
          <div className="quiz-progress-fill-new" style={{ width: `${progress}%` }} />
        </div>

        <div className="quiz-type">{typeLabel}</div>

        <div className="quiz-card">
          {question.instruction && (
            <div className="quiz-instruction">{question.instruction}</div>
          )}
          <p className="quiz-challenge-number">Challenge {currentQuestion + 1}</p>

          {question.questionType === 'image' && question.questionMedia && (
            <div className="quiz-question-media" aria-label="Question image">
              {typeof question.questionMedia === 'string' &&
              (question.questionMedia.startsWith('/') ||
                question.questionMedia.startsWith('http://') ||
                question.questionMedia.startsWith('https://') ||
                question.questionMedia.startsWith('data:image/')) ? (
                <img
                  src={question.questionMedia}
                  alt=""
                />
              ) : (
                <span aria-hidden="true">{question.questionMedia}</span>
              )}
            </div>
          )}

          <h2 className="quiz-question">{question.question}</h2>
        </div>

        <div className="quiz-options-new">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option
            const correct = option === question.answer
            let className = 'quiz-option-new'

            if (selectedAnswer !== null) {
              if (correct) className += ' correct'
              else if (isSelected) className += ' incorrect'
            }

            return (
              <button
                key={`${option}-${index}`}
                type="button"
                className={className}
                onClick={() => selectAnswer(option)}
                disabled={selectedAnswer !== null}
              >
                <span className="quiz-letter">{String.fromCharCode(65 + index)}</span>
                <span className="quiz-option-text">{option}</span>
                {selectedAnswer !== null && correct && <span className="quiz-answer-icon">✓</span>}
                {selectedAnswer !== null && isSelected && !correct && <span className="quiz-answer-icon">✕</span>}
              </button>
            )
          })}
        </div>

        {selectedAnswer !== null && (
          <div className={`quiz-feedback-new ${isCorrect ? 'correct' : 'incorrect'}`}>
            {isCorrect ? (
              <>
                <strong>✓ Correct!</strong>
                <span>{question.explanation || 'Well done! 🌟'}</span>
              </>
            ) : (
              <>
                <strong>✕ Not quite</strong>
                <span>The correct answer is <strong>{question.answer}</strong></span>
                {question.explanation && <span>{question.explanation}</span>}
              </>
            )}
          </div>
        )}

        {selectedAnswer !== null && (
          <button type="button" className="quiz-next" onClick={nextQuestion}>
            {currentQuestion === questions.length - 1 ? '✓ Finish Challenge' : 'Next Challenge →'}
          </button>
        )}
      </div>
    </div>
  )
}

export default QuizTime
