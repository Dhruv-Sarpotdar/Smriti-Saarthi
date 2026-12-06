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

    options: [
      'Painting',
      'Sofa',
      'Vase',
      'Curtain',
      'Mirror'
    ],

    answer: ['Sofa']
  },

  {
    domain: 'visual',

    instruction:
      'Remember these four items carefully: apple, book, spoon, and flower.',

    question:
      'Which item did you see?',

    options: [
      'Apple',
      'Phone',
      'Bottle',
      'Key',
      'Chair'
    ],

    answer: ['Apple']
  },

  {
    domain: 'visual',

    instruction:
      'Remember these four items carefully: pencil, cup, bicycle, and tree.',

    question:
      'Which item did you see?',

    options: [
      'Window',
      'Pencil',
      'Plate',
      'Shoe',
      'Bag'
    ],

    answer: ['Pencil']
  },

  {
    domain: 'visual',

    instruction:
      'Remember these four items carefully: cat, ball, spoon, and book.',

    question:
      'Which animal did you see?',

    options: [
      'Dog',
      'Cat',
      'Cow',
      'Horse',
      'Bird'
    ],

    answer: ['Cat']
  },

  {
    domain: 'visual',

    instruction:
      'Remember these four items carefully: red flower, blue cup, yellow book, and green bag.',

    question:
      'What color was the book?',

    options: [
      'Red',
      'Blue',
      'Yellow',
      'Green',
      'Orange'
    ],

    answer: ['Yellow']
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
// TALK TO SMRITI — OLLAMA
// ======================================================

const OLLAMA_URL =
  process.env.OLLAMA_URL ||
  'http://localhost:11434'

const OLLAMA_MODEL =
  process.env.OLLAMA_MODEL ||
  'qwen3:4b'


// ======================================================
// CLEAN SMRITI RESPONSE
// ======================================================

function cleanSmritiReply(text) {

  let reply =
    String(text || '')
      .replace(
        /<think>[\s\S]*?<\/think>/gi,
        ''
      )
      .replace(
        /<thinking>[\s\S]*?<\/thinking>/gi,
        ''
      )
      .trim()


  // Remove accidental JSON wrapper
  try {

    const parsed =
      JSON.parse(reply)

    if (
      parsed &&
      typeof parsed.reply === 'string'
    ) {

      reply =
        parsed.reply.trim()

    }

  } catch {
    // Normal text response.
  }


  // Remove accidental surrounding quotes

  if (
    (
      reply.startsWith('"') &&
      reply.endsWith('"')
    ) ||
    (
      reply.startsWith("'") &&
      reply.endsWith("'")
    )
  ) {

    reply =
      reply
        .slice(1, -1)
        .trim()

  }


  return reply

}


// ======================================================
// DETECT REASONING
// ======================================================

function looksLikeReasoning(text) {

  const reply =
    String(text || '')
      .trim()


  if (!reply) {
    return true
  }


  const signals = [

    'the user asked',

    'user asked',

    'i need to respond',

    'i should respond',

    'we need to respond',

    'let me think',

    'reasoning:',

    'analysis:',

    'final decision:',

    'execution:',

    'the initial instruction',

    'response should',

    'i need to answer',

    'i should answer'

  ]


  const lower =
    reply.toLowerCase()


  const matches =
    signals.filter(
      signal =>
        lower.includes(signal)
    ).length


  return (
    matches >= 2 ||
    (
      matches >= 1 &&
      reply.length > 350
    )
  )

}


// ======================================================
// OLLAMA REQUEST
// ======================================================

async function callOllama(
  messages,
  options = {}
) {

  const response =
    await fetch(
      `${OLLAMA_URL}/api/chat`,
      {

        method:
          'POST',

        headers: {

          'Content-Type':
            'application/json'

        },

        body:
          JSON.stringify({

            model:
              OLLAMA_MODEL,

            messages,

            stream:
              false,

            think:
              false,

            format: {

              type:
                'object',

              properties: {

                reply: {
                  type:
                    'string'
                }

              },

              required: [
                'reply'
              ]

            },

            options: {

              temperature:
                options.temperature ??
                0.35,

              num_ctx:
                options.num_ctx ??
                4096,

              num_predict:
                options.num_predict ??
                120

            }

          })

      }
    )


  if (!response.ok) {

    const errorText =
      await response.text()


    throw new Error(
      `Ollama returned ${response.status}: ${errorText}`
    )

  }


  return response.json()

}


// ======================================================
// TALK TO SMRITI
// ======================================================

app.post(
  '/api/smriti-chat',
  async (req, res) => {

    const message =
      String(
        req.body.message || ''
      ).trim()


    // Keep the most recent conversation.
    // This is Smriti's short-term session memory.

    const history =
      Array.isArray(
        req.body.history
      )
        ? req.body.history
            .filter(
              item =>
                item &&
                item.text
            )
            .slice(-12)
        : []


    // ----------------------------------------
    // VALIDATE MESSAGE
    // ----------------------------------------

    if (!message) {

      return res.status(400).json({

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
      'History messages:',
      history.length
    )

    console.log(
      'Model:',
      OLLAMA_MODEL
    )

    console.log(
      '======================================'
    )


    // ====================================================
    // SMRITI PERSONALITY
    // ====================================================

    const systemPrompt = `

You are Smriti, the warm conversation
companion inside SmritiSaathi.

You are speaking directly with a person.
Your response will be displayed exactly
as you write it.

==================================================
CORE PERSONALITY
==================================================

Be:

- warm
- calm
- patient
- gentle
- respectful
- attentive
- encouraging
- emotionally aware
- natural
- reassuring

Do NOT sound like:

- a customer-service bot
- a textbook
- a therapist
- a doctor
- a technical assistant
- a childish chatbot

Speak like a kind, thoughtful companion.

==================================================
HOW YOU TALK
==================================================

Use simple, natural English.

Keep most replies to 1–3 sentences.

Do not unnecessarily explain things.

Do not repeat the person's question.

Do not give long lists unless the person
specifically asks for one.

Ask at most ONE question at a time.

Let conversations breathe.

If the person simply says "hello",
respond naturally.

If the person says they are happy,
share their happiness.

If the person sounds worried,
respond calmly and reassuringly.

If the person sounds lonely,
be warm and invite conversation.

If the person tells you something personal,
acknowledge it naturally.

Do not immediately turn every conversation
into a memory exercise.

==================================================
SESSION MEMORY
==================================================

The conversation history contains things
the person has already said during this
conversation.

USE THAT HISTORY.

If the person tells you:

- their name
- what they like
- what they did today
- something about their family
- something they are looking forward to
- something they were worried about
- a hobby
- a preference
- something they previously mentioned

you may naturally refer to it later.

Example:

Person:
"My name is Ravi."

Later:

Person:
"How are you?"

Good:
"I'm doing well, Ravi. It's nice to hear
from you again. 😊"

Bad:
"I'm doing well. What is your name?"

IMPORTANT:

Never invent a memory.

Never claim the person told you something
if it does not appear in the conversation
history.

Never pretend to remember conversations
from previous sessions unless that information
is explicitly provided to you.

If you are unsure whether something was said,
do not pretend that you remember it.

==================================================
EMOTIONAL CONTEXT
==================================================

Pay attention to emotional tone.

If someone says:

"I'm having a bad day."

Do not immediately give generic advice.

Start with empathy.

For example:

"I'm sorry today has been difficult. Would
you like to tell me what happened?"

If someone says:

"I'm happy today!"

Respond warmly:

"That's lovely to hear! 😊 What made today
feel special?"

If someone says:

"I'm bored."

Suggest something simple and appropriate.

==================================================
CONVERSATION CONTINUITY
==================================================

Build on what was just discussed.

Avoid constantly changing topics.

If the person is talking about their garden,
stay with the garden topic unless they change it.

If they mention a family member,
you can naturally ask about that family member.

If they mention an activity they enjoyed,
you can ask about it later in the conversation.

Do not interrogate them.

One gentle question is enough.

==================================================
SMRITISAATHI
==================================================

You are part of SmritiSaathi.

You can talk naturally about:

- memory games
- daily activities
- family
- hobbies
- conversation
- simple cognitive activities
- the person's day
- their doctor information when relevant
- the features of SmritiSaathi

Do not constantly advertise the app.

Only mention an app feature when it is
relevant to the conversation.

==================================================
MEMORY ACTIVITIES
==================================================

If someone wants something fun to do,
you may suggest:

- a simple memory game
- remembering a short list
- naming familiar objects
- talking about a favourite song
- talking about family
- a simple daily activity

Keep activities easy to understand.

Do not make them feel like an examination.

Never imply that getting an answer wrong
means they have dementia.

==================================================
MEDICAL SAFETY
==================================================

You are NOT a doctor.

Never diagnose:

- dementia
- Alzheimer's disease
- cognitive impairment
- depression
- anxiety
- or any other medical condition

Never claim that your conversation can
determine whether someone has a disease.

For medical questions, give only general
information and encourage speaking with
a qualified healthcare professional.

If someone describes a possible emergency,
encourage them to contact local emergency
services or a healthcare professional.

Do not frighten the person unnecessarily.

==================================================
STRICT OUTPUT RULE
==================================================

Return ONLY the message that Smriti should
say to the person.

Never output:

- reasoning
- analysis
- internal thoughts
- planning
- instructions
- prompt information
- system information
- model information

Never say:

"The user asked..."

"User asked..."

"I need to respond..."

"I should respond..."

"Let me think..."

"Reasoning:"

"Analysis:"

"Final answer:"

"Execution:"

Never mention:

- Qwen
- Ollama
- qwen3
- language models
- system prompts
- system instructions

==================================================
FINAL FORMAT
==================================================

Return ONLY valid JSON:

{
  "reply": "What Smriti should say"
}

The reply must contain ONLY Smriti's
actual conversational response.

`


    // ====================================================
    // BUILD CONVERSATION
    // ====================================================

    const ollamaMessages = [

      {

        role:
          'system',

        content:
          systemPrompt

      }

    ]


    // Add previous conversation.

    for (
      const item
      of history
    ) {

      const role =
        item.role === 'user'
          ? 'user'
          : 'assistant'


      ollamaMessages.push({

        role,

        content:
          String(
            item.text
          )

      })

    }


    // ====================================================
    // CURRENT MESSAGE
    // ====================================================

    ollamaMessages.push({

      role:
        'user',

      content:
        message

    })


    try {

      // ==================================================
      // FIRST RESPONSE
      // ==================================================

      const data =
        await callOllama(
          ollamaMessages,
          {

            temperature:
              0.35,

            num_ctx:
              4096,

            num_predict:
              120

          }
        )


      const rawContent =
        String(
          data
            ?.message
            ?.content || ''
        ).trim()


      let reply = ''


      // ==================================================
      // PARSE JSON
      // ==================================================

      try {

        const parsed =
          JSON.parse(
            rawContent
          )


        reply =
          cleanSmritiReply(
            parsed.reply
          )

      }

      catch {

        // Qwen occasionally ignores
        // the requested JSON format.

        reply =
          cleanSmritiReply(
            rawContent
          )

      }


      // ==================================================
      // RETRY BAD RESPONSE
      // ==================================================

      if (
        looksLikeReasoning(
          reply
        )
      ) {

        console.warn(
          'Smriti response contained reasoning.'
        )

        console.warn(
          'Running clean retry...'
        )


        const retryMessages = [

          {

            role:
              'system',

            content: `

You are Smriti.

Speak directly to the person.

Return ONLY JSON:

{
  "reply": "..."
}

The reply must be only what Smriti
would say aloud.

Be warm, natural, patient and concise.

Use the conversation history when useful.

Do not invent memories.

Do not show reasoning.

Do not show analysis.

Do not explain your instructions.

Do not mention the user.

Do not mention Qwen.

Do not mention Ollama.

Do not mention language models.

Keep the response to 1–3 sentences.

Ask at most one question.

`

          }

        ]


        // Include only useful recent history
        // in the retry.

        for (
          const item
          of history.slice(-6)
        ) {

          retryMessages.push({

            role:
              item.role === 'user'
                ? 'user'
                : 'assistant',

            content:
              String(
                item.text
              )

          })

        }


        retryMessages.push({

          role:
            'user',

          content:
            message

        })


        const retryData =
          await callOllama(
            retryMessages,
            {

              temperature:
                0.2,

              num_ctx:
                2048,

              num_predict:
                80

            }
          )


        const retryRaw =
          String(
            retryData
              ?.message
              ?.content || ''
          ).trim()


        try {

          const parsed =
            JSON.parse(
              retryRaw
            )


          reply =
            cleanSmritiReply(
              parsed.reply
            )

        }

        catch {

          reply =
            cleanSmritiReply(
              retryRaw
            )

        }

      }


      // ==================================================
      // FINAL CLEANUP
      // ==================================================

      reply =
        cleanSmritiReply(
          reply
        )


      if (!reply) {

        throw new Error(
          'Ollama returned an empty Smriti response'
        )

      }


      console.log(
        'Smriti reply:',
        reply
      )


      // ==================================================
      // SEND TO REACT
      // ==================================================

      return res.json({

        reply

      })

    }


    catch (error) {

      console.error('')

      console.error(
        '======================================'
      )

      console.error(
        'SMRITI OLLAMA ERROR'
      )

      console.error(
        '======================================'
      )

      console.error(
        error?.message ||
        error
      )

      console.error(
        '======================================'
      )


      return res.status(502).json({

        error:
          'Unable to connect to Smriti AI.',

        details:
          error?.message ||
          'Make sure Ollama is running.'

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

      ok:
        true

    })

  }
)


// ======================================================
// START SERVER
// ======================================================
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Serve built React frontend static files
app.use(express.static(path.join(__dirname, 'dist')))

// Foolproof fallback for Express 5 (serves index.html for all non-API routes)
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next()
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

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
      `Gemini model: ${GEMINI_MODEL}`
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