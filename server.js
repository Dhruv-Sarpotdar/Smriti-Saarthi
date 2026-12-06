import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'
import 'dotenv/config'

const app = express()

app.use(cors())
app.use(express.json())

// ======================================================
// CONFIGURATION
// ======================================================

const PORT =
  process.env.PORT || 5001

const GEMINI_MODEL =
  process.env.GEMINI_MODEL ||
  'gemini-3.7-flash'

const GEMINI_API_KEY =
  process.env.GEMINI_API_KEY


// ======================================================
// GEMINI CLIENT
// ======================================================

const ai =
  GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey:
          GEMINI_API_KEY
      })
    : null


// ======================================================
// DIFFICULTY SETTINGS
// ======================================================

const LEVELS = {

  1: {
    points: 2,
    items: 2,
    options: 3
  },

  2: {
    points: 3,
    items: 3,
    options: 4
  },

  3: {
    points: 4,
    items: 3,
    options: 4
  },

  4: {
    points: 5,
    items: 4,
    options: 5
  },

  5: {
    points: 6,
    items: 4,
    options: 5
  },

  6: {
    points: 8,
    items: 5,
    options: 6
  },

  7: {
    points: 10,
    items: 5,
    options: 6
  },

  8: {
    points: 12,
    items: 6,
    options: 7
  }

}


// ======================================================
// LOCAL FALLBACK QUESTIONS
// ======================================================

const LOCAL_QUESTIONS = [

  {
    domain: 'visual',
    instruction:
      'Remember these four items carefully: sofa, lamp, clock, and table.',
    question:
      'Which item did you see?',
    options:
      [
        'Painting',
        'Sofa',
        'Vase',
        'Curtain',
        'Mirror'
      ],
    answer:
      ['Sofa']
  },

  {
    domain: 'visual',
    instruction:
      'Remember these four items carefully: apple, book, spoon, and flower.',
    question:
      'Which item did you see?',
    options:
      [
        'Apple',
        'Phone',
        'Bottle',
        'Key',
        'Chair'
      ],
    answer:
      ['Apple']
  },

  {
    domain: 'visual',
    instruction:
      'Remember these four items carefully: pencil, cup, bicycle, and tree.',
    question:
      'Which item did you see?',
    options:
      [
        'Window',
        'Pencil',
        'Plate',
        'Shoe',
        'Bag'
      ],
    answer:
      ['Pencil']
  },

  {
    domain: 'visual',
    instruction:
      'Remember these four items carefully: cat, ball, spoon, and book.',
    question:
      'Which animal did you see?',
    options:
      [
        'Dog',
        'Cat',
        'Cow',
        'Horse',
        'Bird'
      ],
    answer:
      ['Cat']
  },

  {
    domain: 'visual',
    instruction:
      'Remember these four items carefully: red flower, blue cup, yellow book, and green bag.',
    question:
      'What color was the book?',
    options:
      [
        'Red',
        'Blue',
        'Yellow',
        'Green',
        'Orange'
      ],
    answer:
      ['Yellow']
  }

]


// ======================================================
// CREATE FALLBACK QUESTION
// ======================================================

function createLocalQuestion(
  level,
  domain
) {

  const config =
    LEVELS[level]

  const base =
    LOCAL_QUESTIONS[
      Math.floor(
        Math.random() *
        LOCAL_QUESTIONS.length
      )
    ]


  return {

    ...base,

    type:
      'visual',

    domain,

    title:
      'Memory Exercise',

    icon:
      '🧠',

    multi:
      false,

    level,

    points:
      config.points

  }

}


// ======================================================
// VALIDATE QUESTION
// ======================================================

function validateQuestion(
  data,
  level,
  domain
) {

  const config =
    LEVELS[level]


  if (!data) {

    throw new Error(
      'Empty AI response'
    )

  }


  if (
    !Array.isArray(
      data.options
    ) ||
    data.options.length !==
      config.options
  ) {

    throw new Error(
      `Expected ${config.options} options`
    )

  }


  if (
    !Array.isArray(
      data.answer
    ) ||
    data.answer.length !== 1
  ) {

    throw new Error(
      'Question must contain exactly one answer'
    )

  }


  const correctAnswer =
    String(
      data.answer[0]
    )


  if (
    !data.options.includes(
      correctAnswer
    )
  ) {

    throw new Error(
      'Correct answer is not present in options'
    )

  }


  const count =
    data.options.filter(
      option =>
        option ===
        correctAnswer
    ).length


  if (count !== 1) {

    throw new Error(
      'Correct answer appears more than once'
    )

  }


  return {

    type:
      data.type ||
      'visual',

    domain:
      data.domain ||
      domain,

    title:
      data.title ||
      'Memory Exercise',

    icon:
      data.icon ||
      '🧠',

    instruction:
      data.instruction ||
      'Remember the items carefully.',

    question:
      data.question ||
      'Which item did you see?',

    options:
      data.options,

    answer:
      data.answer,

    multi:
      false,

    level,

    points:
      config.points

  }

}


// ======================================================
// MEMORY QUESTION
// ======================================================

app.post(
  '/api/memory-question',
  async (req, res) => {

    const level =
      Math.min(
        8,
        Math.max(
          1,
          Number(
            req.body.level
          ) || 4
        )
      )


    const domain =
      String(
        req.body.domain ||
        'visual'
      )


    const previousResults =
      Array.isArray(
        req.body.previousResults
      )
        ? req.body.previousResults.slice(-6)
        : []


    const config =
      LEVELS[level]


    console.log('')
    console.log(
      '======================================'
    )

    console.log(
      'MEMORY QUESTION REQUEST'
    )

    console.log(
      'Level:',
      level
    )

    console.log(
      'Domain:',
      domain
    )

    console.log(
      'Model:',
      GEMINI_MODEL
    )

    console.log(
      '======================================'
    )


    if (ai) {

      try {

        const prompt = `

You are generating ONE cognitive memory
exercise for an older-adult friendly
application.

Difficulty:
Level ${level} of 8

Domain:
${domain}

Points:
${config.points}

Memory items:
${config.items}

Answer options:
${config.options}

Recent performance:
${JSON.stringify(
  previousResults
)}

Rules:

- Use simple familiar language.
- Use everyday objects, places,
  numbers, names or words.
- Test memory, attention or
  working memory.
- Never use trick questions.
- Exactly ONE answer must be correct.
- The correct answer must appear
  exactly once in the options.
- Higher levels increase cognitive load.
- Do not make wording confusing.
- Never diagnose a medical condition.
- The application calculates scoring.
- Keep the activity calm and encouraging.
- Return only valid JSON.

`

        const response =
          await ai.models.generateContent({

            model:
              GEMINI_MODEL,

            contents:
              prompt,

            config: {

              responseMimeType:
                'application/json',

              responseSchema: {

                type:
                  'object',

                properties: {

                  type: {
                    type: 'string'
                  },

                  domain: {
                    type: 'string'
                  },

                  title: {
                    type: 'string'
                  },

                  icon: {
                    type: 'string'
                  },

                  instruction: {
                    type: 'string'
                  },

                  question: {
                    type: 'string'
                  },

                  options: {

                    type:
                      'array',

                    items: {
                      type:
                        'string'
                    }

                  },

                  answer: {

                    type:
                      'array',

                    items: {
                      type:
                        'string'
                    }

                  },

                  multi: {
                    type:
                      'boolean'
                  }

                },

                required: [

                  'type',
                  'domain',
                  'title',
                  'icon',
                  'instruction',
                  'question',
                  'options',
                  'answer',
                  'multi'

                ]

              }

            }

          })


        const data =
          JSON.parse(
            response.text
          )


        const question =
          validateQuestion(
            data,
            level,
            domain
          )


        console.log(
          'Gemini question validated successfully'
        )


        return res.json(
          question
        )

      }

      catch (error) {

        console.error(
          'Gemini question generation failed:',
          error?.message ||
          error
        )

        console.log(
          'Using local fallback.'
        )

      }

    }


    return res.json(
      createLocalQuestion(
        level,
        domain
      )
    )

  }
)


// ======================================================
// CAREGIVER REPORT
// ======================================================

app.post(
  '/api/memory-report',
  async (req, res) => {

    const results =
      Array.isArray(
        req.body.results
      )
        ? req.body.results
        : []


    if (
      results.length === 0
    ) {

      return res.json({

        report:
          'There is not enough session data to create a meaningful report.'

      })

    }


    const total =
      results.length


    const correct =
      results.filter(
        item =>
          item.correct === true ||
          item.isCorrect === true
      ).length


    const accuracy =
      Math.round(
        (
          correct /
          total
        ) * 100
      )


    const totalPoints =
      results.reduce(
        (
          sum,
          item
        ) =>
          sum +
          Number(
            item.pointsEarned ||
            item.points ||
            0
          ),
        0
      )


    const highestLevel =
      Math.max(
        ...results.map(
          item =>
            Number(
              item.level || 1
            )
        )
      )


    if (ai) {

      try {

        const prompt = `

Create a short caregiver-friendly
summary of this memory-game session.

Describe ONLY observed game performance.

Do not:

- diagnose dementia
- diagnose Alzheimer's disease
- diagnose cognitive impairment
- make medical recommendations
- predict future health

Discuss:

- overall accuracy
- total points
- difficulty progression
- highest level reached
- response-time patterns
- stronger domains if enough data exists
- challenging domains if enough data exists
- whether performance improved,
  stayed similar, or became harder

Use exactly:

What went well

Areas that were more challenging

Difficulty progression

Session summary

Session data:

${JSON.stringify(results)}

`

        const response =
          await ai.models.generateContent({

            model:
              GEMINI_MODEL,

            contents:
              prompt

          })


        return res.json({

          report:
            response.text,

          stats: {

            total,

            correct,

            accuracy,

            totalPoints,

            highestLevel

          }

        })

      }

      catch (error) {

        console.error(
          'Gemini report failed:',
          error?.message ||
          error
        )

      }

    }


    return res.json({

      report:
        `
What went well

The session had ${correct} correct answers out of ${total}, giving an overall accuracy of ${accuracy}%. A total of ${totalPoints} points were earned.

Areas that were more challenging

Some questions became more challenging as the difficulty increased. This describes game performance only.

Difficulty progression

The highest level reached was Level ${highestLevel}. The game adjusts difficulty based on answers.

Session summary

The session contained ${total} questions with an overall accuracy of ${accuracy}%. These results describe this particular game session only.
`,

      stats: {

        total,

        correct,

        accuracy,

        totalPoints,

        highestLevel

      }

    })

  }
)


// ======================================================
// TALK TO SMRITI
// ======================================================

app.post(
  '/api/smriti-chat',
  async (req, res) => {

    const message =
      String(
        req.body.message ||
        ''
      ).trim()


    const history =
      Array.isArray(
        req.body.history
      )
        ? req.body.history.slice(-10)
        : []


    if (!message) {

      return res.status(
        400
      ).json({

        error:
          'Message is required'

      })

    }


    console.log('')
    console.log(
      '======================================'
    )

    console.log(
      'SMRITI CHAT REQUEST'
    )

    console.log(
      'Message:',
      message
    )

    console.log(
      'Model:',
      GEMINI_MODEL
    )

    console.log(
      '======================================'
    )


    // ==================================================
    // FALLBACK IF GEMINI IS NOT CONFIGURED
    // ==================================================

    if (!ai) {

      return res.json({

        reply:
          "I'm here with you. 😊 Gemini is currently unavailable, but we can continue our conversation when the connection is restored."

      })

    }


    const conversation =
      history
        .map(
          item =>
            `${
              item.role === 'user'
                ? 'User'
                : 'Smriti'
            }: ${item.text}`
        )
        .join('\n')


    const prompt = `

You are Smriti, the friendly AI
companion inside SmritiSaathi.

SmritiSaathi is designed to support
older adults through memory exercises,
friendly conversation and caregiver
support.

PERSONALITY:

- warm
- calm
- patient
- respectful
- encouraging
- friendly
- never childish
- never patronising

LANGUAGE:

- use simple language
- use short sentences
- ask one question at a time
- avoid complicated vocabulary
- do not overwhelm the user
- use occasional gentle emojis

YOU CAN:

- have friendly conversations
- discuss hobbies
- talk about everyday life
- suggest simple activities
- suggest memory exercises
- help explain SmritiSaathi features
- answer simple everyday questions

SAFETY:

Never diagnose dementia.

Never diagnose Alzheimer's disease.

Never diagnose cognitive impairment.

Never claim that a conversation
can determine whether someone has
a medical condition.

Never provide a medical diagnosis.

Do not pretend to be a doctor.

If the user asks for medical advice,
provide only general safety-oriented
information and encourage them to
speak with a qualified healthcare
professional.

If the user describes an emergency,
encourage them to contact local
emergency services or a healthcare
professional immediately.

CONVERSATION HISTORY:

${conversation}

LATEST USER MESSAGE:

${message}

Respond naturally as Smriti.

Keep the answer concise,
warm and easy to understand.

`

    try {

      const response =
        await ai.models.generateContent({

          model:
            GEMINI_MODEL,

          contents:
            prompt

        })


      const reply =
        response.text?.trim()


      if (!reply) {

        throw new Error(
          'Gemini returned an empty response'
        )

      }


      console.log(
        'Smriti response generated successfully'
      )


      return res.json({

        reply

      })

    }

    catch (error) {

  console.error('')
  console.error('======================================')
  console.error('SMRITI GEMINI ERROR')
  console.error('======================================')
  console.error('Message:', error?.message)
  console.error('Name:', error?.name)
  console.error('Status:', error?.status)
  console.error('Code:', error?.code)
  console.error('Full error:', error)
  console.error('======================================')
  console.error('')

  return res.status(502).json({

    error: 'Smriti AI request failed',

    details:
      error?.message ||
      'Unknown Gemini error'

  })

}

  }
)


// ======================================================
// HEALTH CHECK
// ======================================================

app.get(
  '/api/health',
  (req, res) => {

    res.json({

      status:
        'ok',

      ai:
        ai
          ? 'Gemini'
          : 'Gemini fallback mode',

      model:
        GEMINI_MODEL,

      apiKeyConfigured:
        Boolean(
          GEMINI_API_KEY
        )

    })

  }
)


// ======================================================
// TEST
// ======================================================

app.get(
  '/test',
  (req, res) => {

    res.json({

      ok: true

    })

  }
)


// ======================================================
// START SERVER
// ======================================================

app.listen(
  PORT,
  () => {

    console.log('')

    console.log(
      '======================================'
    )

    console.log(
      'SmritiSaathi Gemini AI server running'
    )

    console.log(
      `http://localhost:${PORT}`
    )

    console.log(
      `Model: ${GEMINI_MODEL}`
    )

    console.log(
      `Gemini API key: ${
        GEMINI_API_KEY
          ? 'CONFIGURED'
          : 'MISSING'
      }`
    )

    console.log(
      '======================================'
    )

  }
)