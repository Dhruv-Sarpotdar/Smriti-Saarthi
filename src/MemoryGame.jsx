import { useEffect, useState } from 'react'
import './MemoryGame.css'


// ======================================================
// MEMORY OBJECTS
// ======================================================

const OBJECTS = [
  ['apple','🍎','Apple'],
  ['banana','🍌','Banana'],
  ['orange','🍊','Orange'],
  ['dog','🐕','Dog'],
  ['cat','🐈','Cat'],
  ['elephant','🐘','Elephant'],
  ['car','🚗','Car'],
  ['bicycle','🚲','Bicycle'],
  ['train','🚂','Train'],
  ['flower','🌸','Flower'],
  ['tree','🌳','Tree'],
  ['sun','☀️','Sun'],
  ['moon','🌙','Moon'],
  ['book','📖','Book'],
  ['key','🔑','Key'],
  ['cup','☕','Cup'],
  ['house','🏠','House'],
  ['clock','🕐','Clock'],
  ['phone','📱','Phone'],
  ['umbrella','☂️','Umbrella'],
  ['bread','🍞','Bread'],
  ['milk','🥛','Milk'],
  ['shoe','👟','Shoe'],
  ['hat','👒','Hat'],
  ['fish','🐟','Fish'],
  ['bird','🐦','Bird'],
  ['carrot','🥕','Carrot'],
  ['cake','🍰','Cake'],
  ['camera','📷','Camera'],
  ['pencil','✏️','Pencil']
].map(([id, emoji, name]) => ({
  id,
  emoji,
  name
}))


// ======================================================
// DIFFICULTY LEVELS
// ======================================================

const LEVELS = {

  1: {
    label: 'Very Easy',
    points: 2,
    items: 2,
    options: 3,
    studyTime: 10,
    domains: ['recognition', 'visual']
  },

  2: {
    label: 'Easy',
    points: 3,
    items: 3,
    options: 4,
    studyTime: 9,
    domains: ['recognition', 'visual', 'sequence']
  },

  3: {
    label: 'Easy+',
    points: 4,
    items: 3,
    options: 4,
    studyTime: 8,
    domains: ['visual', 'sequence', 'spatial']
  },

  4: {
    label: 'Medium',
    points: 5,
    items: 4,
    options: 5,
    studyTime: 8,
    domains: [
      'visual',
      'sequence',
      'recognition',
      'spatial'
    ]
  },

  5: {
    label: 'Medium+',
    points: 6,
    items: 4,
    options: 5,
    studyTime: 7,
    domains: [
      'sequence',
      'spatial',
      'change',
      'delayed'
    ]
  },

  6: {
    label: 'Hard',
    points: 8,
    items: 5,
    options: 6,
    studyTime: 7,
    domains: [
      'sequence',
      'spatial',
      'change',
      'delayed',
      'working'
    ]
  },

  7: {
    label: 'Hard+',
    points: 10,
    items: 5,
    options: 6,
    studyTime: 6,
    domains: [
      'change',
      'delayed',
      'working',
      'sequence'
    ]
  },

  8: {
    label: 'Very Hard',
    points: 12,
    items: 6,
    options: 7,
    studyTime: 6,
    domains: [
      'delayed',
      'working',
      'change',
      'spatial'
    ]
  }

}


// ======================================================
// HELPERS
// ======================================================

const pick = array =>
  array[Math.floor(Math.random() * array.length)]


const shuffle = array =>
  [...array].sort(() => Math.random() - 0.5)


const sample = (array, number) =>
  shuffle(array).slice(0, number)


// ======================================================
// LOCAL FALLBACK QUESTION
// ======================================================

function localQuestion(level, domain) {

  const settings = LEVELS[level]

  const items =
    sample(
      OBJECTS,
      settings.items
    )


  // ----------------------------------------------------
  // SEQUENCE
  // ----------------------------------------------------

  if (domain === 'sequence') {

    const answer =
      items[1] || items[0]

    return {

      type: 'sequence',

      domain,

      level,

      points:
        settings.points,

      title:
        'Sequence Memory',

      icon:
        '🔢',

      instruction:
        `Remember the order: ${items
          .map(x => x.emoji)
          .join(' → ')}`,

      studyItems:
        items,

      question:
        'Which object appeared second?',

      options:
        shuffle([
          answer.name,
          ...sample(
            OBJECTS.filter(
              x => x.id !== answer.id
            ),
            settings.options - 1
          ).map(x => x.name)
        ]),

      answer:
        [answer.name],

      multi:
        false
    }
  }


  // ----------------------------------------------------
  // SPATIAL
  // ----------------------------------------------------

  if (domain === 'spatial') {

    const board =
      Array(9).fill(null)

    const positions =
      sample(
        [0,1,2,3,4,5,6,7,8],
        Math.min(settings.items, 6)
      )

    items
      .slice(0, positions.length)
      .forEach(
        (item, index) => {
          board[positions[index]] = item
        }
      )


    const targetIndex =
      pick(positions)

    const target =
      board[targetIndex]


    return {

      type: 'spatial',

      domain,

      level,

      points:
        settings.points,

      title:
        'Spatial Memory',

      icon:
        '📍',

      instruction:
        'Remember where the objects are placed.',

      board,

      studyItems:
        items,

      question:
        `Where was the ${target.name}?`,

      options:
        shuffle([
          String(targetIndex),
          ...sample(
            [0,1,2,3,4,5,6,7,8]
              .filter(
                x => x !== targetIndex
              ),
            Math.min(
              3,
              settings.options - 1
            )
          ).map(String)
        ]),

      answer:
        [String(targetIndex)],

      multi:
        false
    }
  }


  // ----------------------------------------------------
  // CHANGE
  // ----------------------------------------------------

  if (domain === 'change') {

    const original =
      sample(
        OBJECTS,
        settings.items
      )

    const removed =
      pick(original)

    const replacement =
      pick(
        OBJECTS.filter(
          x =>
            !original.some(
              y => y.id === x.id
            )
        )
      )


    const changed =
      original.map(
        x =>
          x.id === removed.id
            ? replacement
            : x
      )


    return {

      type: 'change',

      domain,

      level,

      points:
        settings.points,

      title:
        'Change Detection',

      icon:
        '🔄',

      instruction:
        'Remember this group carefully.',

      studyItems:
        original,

      changedItems:
        changed,

      question:
        'Which object replaced one of the original objects?',

      options:
        shuffle([
          replacement.name,
          ...sample(
            OBJECTS.filter(
              x =>
                !original.some(
                  y => y.id === x.id
                ) &&
                x.id !== replacement.id
            ),
            settings.options - 1
          ).map(x => x.name)
        ]),

      answer:
        [replacement.name],

      multi:
        false
    }
  }


  // ----------------------------------------------------
  // WORKING MEMORY
  // ----------------------------------------------------

  if (domain === 'working') {

    const numbers =
      sample(
        [1,2,3,4,5,6,7,8,9],
        Math.min(
          4 + Math.floor(level / 3),
          6
        )
      )


    const answer =
      [...numbers]
        .reverse()
        .join(' → ')


    return {

      type: 'working',

      domain,

      level,

      points:
        settings.points,

      title:
        'Working Memory',

      icon:
        '🧩',

      instruction:
        `Remember this number sequence: ${numbers.join(' → ')}`,

      question:
        'Which sequence is the reverse of the one you saw?',

      options:
        shuffle([
          answer,

          `${numbers[0]} → ${numbers[1]}`,

          `${numbers[1]} → ${numbers[0]}`,

          `${numbers[numbers.length - 1]} → ${numbers[0]}`,

          '1 → 2 → 3',

          '2 → 4 → 6'
        ]).slice(
          0,
          settings.options
        ),

      answer:
        [answer],

      multi:
        false
    }
  }


  // ----------------------------------------------------
  // VISUAL / RECOGNITION
  // ----------------------------------------------------

  const remembered =
    pick(items)


  return {

    type:
      domain === 'recognition'
        ? 'recognition'
        : 'visual',

    domain,

    level,

    points:
      settings.points,

    title:
      domain === 'recognition'
        ? 'Recognition'
        : 'Visual Recall',

    icon:
      domain === 'recognition'
        ? '🎯'
        : '👀',

    instruction:
      `Remember these objects: ${items
        .map(
          x =>
            `${x.emoji} ${x.name}`
        )
        .join('   ')}`,

    studyItems:
      items,

    question:
      'Which object was shown?',

    options:
      shuffle([
        remembered.name,

        ...sample(
          OBJECTS.filter(
            x =>
              !items.some(
                y => y.id === x.id
              )
          ),
          settings.options - 1
        ).map(x => x.name)
      ]),

    // IMPORTANT:
    // The previous version had answer: []
    // which made fallback questions impossible
    // to answer correctly.

    answer:
      [remembered.name],

    multi:
      false
  }

}


// ======================================================
// COMPONENT
// ======================================================

function MemoryGame({ onHome }) {

  const [level, setLevel] =
    useState(4)

  const [round, setRound] =
    useState(null)

  const [phase, setPhase] =
    useState('intro')

  const [selected, setSelected] =
    useState([])

  const [score, setScore] =
    useState(0)

  const [roundNumber, setRoundNumber] =
    useState(0)

  const [results, setResults] =
    useState([])

  const [timeLeft, setTimeLeft] =
    useState(8)

  const [startTime, setStartTime] =
    useState(Date.now())

  const [sessionId] =
    useState(
      () =>
        `memory-${Date.now()}`
    )


  
  // ====================================================
// GENERATE QUESTION
// ====================================================

const makeQuestion = async (nextLevel) => {

  const chosenDomain =
    pick(LEVELS[nextLevel].domains)

  try {

    const response = await fetch(
      '/api/memory-question',
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          level: nextLevel,
          domain: chosenDomain,
          previousResults: results.slice(-6)
        })
      }
    )

    if (!response.ok) {
      throw new Error(
        `Memory API returned ${response.status}`
      )
    }

    const ai = await response.json()

    // Validate AI response
    if (
      !ai.question ||
      !Array.isArray(ai.options) ||
      !Array.isArray(ai.answer) ||
      ai.answer.length === 0
    ) {
      throw new Error(
        'Invalid AI question'
      )
    }

    // Make sure the answer exists in options
    if (
      !ai.options.includes(
        String(ai.answer[0])
      )
    ) {
      throw new Error(
        'AI answer is not present in options'
      )
    }

    return {
      ...ai,

      level: nextLevel,

      points:
        LEVELS[nextLevel].points
    }

  } catch (error) {

    // AI unavailable — use local question.
    // This is expected fallback behaviour.
    console.info(
      'AI unavailable. Using local memory question.'
    )

    return localQuestion(
      nextLevel,
      chosenDomain
    )
  }
}


  // ====================================================
  // START
  // ====================================================

  const start =
    async () => {

      setScore(0)

      setResults([])

      setRoundNumber(1)

      setLevel(4)

      const question =
        await makeQuestion(4)


      setRound(question)

      setSelected([])

      setTimeLeft(
        LEVELS[4].studyTime
      )

      setStartTime(
        Date.now()
      )

      setPhase(
        question.instruction
          ? 'study'
          : 'question'
      )

    }


  // ====================================================
  // STUDY TIMER
  // ====================================================

  useEffect(() => {

    if (
      phase !== 'study' ||
      !round
    )
      return


    setTimeLeft(
      LEVELS[
        round.level
      ].studyTime
    )


    const timer =
      setInterval(() => {

        setTimeLeft(
          previous => {

            if (
              previous <= 1
            ) {

              clearInterval(timer)

              setPhase(
                'question'
              )

              setStartTime(
                Date.now()
              )

              return 0

            }


            return previous - 1

          }
        )

      }, 1000)


    return () =>
      clearInterval(timer)

  }, [phase, round])


  // ====================================================
  // SUBMIT ANSWER
  // ====================================================

  const submit =
    async () => {

      if (
        !selected.length ||
        !round
      )
        return


      const responseTime =
        Math.max(
          1,
          Math.round(
            (
              Date.now() -
              startTime
            ) / 1000
          )
        )


      const correctAnswers =
        round.answer.map(
          String
        )


      const chosenAnswers =
        selected.map(
          String
        )


      const correct =
        chosenAnswers.length ===
          correctAnswers.length &&
        chosenAnswers.every(
          answer =>
            correctAnswers.includes(
              answer
            )
        )


      const earned =
        correct
          ? round.points
          : 0


      const result = {

        sessionId,

        round:
          roundNumber,

        level:
          round.level,

        difficulty:
          LEVELS[
            round.level
          ].label,

        domain:
          round.domain,

        type:
          round.type,

        pointsAvailable:
          round.points,

        pointsEarned:
          earned,

        correct,

        responseTime,

        timestamp:
          new Date().toISOString()

      }


      const updatedResults =
        [
          ...results,
          result
        ]


      setResults(
        updatedResults
      )


      setScore(
        previous =>
          previous + earned
      )


      // ----------------------------------------------
      // SAVE EVERY ANSWER
      // ----------------------------------------------

      const history =
        JSON.parse(
          localStorage.getItem(
            'memoryHistory'
          ) || '[]'
        )


      localStorage.setItem(
        'memoryHistory',
        JSON.stringify([
          ...history,
          result
        ])
      )


      setPhase(
        'feedback'
      )

    }


  // ====================================================
  // NEXT QUESTION
  // ====================================================

  const next =
    async () => {

      const last =
        results[
          results.length - 1
        ]


      if (!last)
        return


      const nextLevel =
        last.correct
          ? Math.min(
              8,
              level + 1
            )
          : Math.max(
              1,
              level - 1
            )


      // ----------------------------------------------
      // END SESSION
      // ----------------------------------------------

      if (
        roundNumber >= 10
      ) {

        const finalResults =
          [...results]


        const finalScore =
          finalResults.reduce(
            (total, result) =>
              total +
              result.pointsEarned,
            0
          )


        const maxScore =
          finalResults.reduce(
            (total, result) =>
              total +
              result.pointsAvailable,
            0
          )


        const highestLevel =
          finalResults.length
            ? Math.max(
                ...finalResults.map(
                  result =>
                    result.level
                )
              )
            : 4


        const session = {

          sessionId,

          results:
            finalResults,

          score:
            finalScore,

          maxScore,

          accuracy:
            finalResults.length
              ? Math.round(
                  (
                    finalResults.filter(
                      result =>
                        result.correct
                    ).length /
                    finalResults.length
                  ) * 100
                )
              : 0,

          highestLevel,

          completedAt:
            new Date().toISOString()

        }


        // ------------------------------------------
        // SAVE COMPLETE SESSION
        // ------------------------------------------

        const sessions =
          JSON.parse(
            localStorage.getItem(
              'memorySessions'
            ) || '[]'
          )


        localStorage.setItem(
          'memorySessions',
          JSON.stringify([
            ...sessions,
            session
          ])
        )


        localStorage.setItem(
          'memoryLastSession',
          JSON.stringify(
            session
          )
        )


        setPhase(
          'result'
        )

        return

      }


      setLevel(
        nextLevel
      )


      const question =
        await makeQuestion(
          nextLevel
        )


      setRound(
        question
      )

      setSelected([])

      setRoundNumber(
        previous =>
          previous + 1
      )

      setTimeLeft(
        LEVELS[
          nextLevel
        ].studyTime
      )

      setStartTime(
        Date.now()
      )


      setPhase(
        question.instruction
          ? 'study'
          : 'question'
      )

    }


  // ====================================================
  // SELECT ANSWER
  // ====================================================

  const select =
    value => {

      if (
        phase !== 'question'
      )
        return


      setSelected([
        String(value)
      ])

    }


  // ====================================================
  // RESET
  // ====================================================

  const reset =
    () => {

      setPhase(
        'intro'
      )

      setRound(
        null
      )

      setSelected([])

      setScore(0)

      setRoundNumber(0)

      setResults([])

      setLevel(4)

    }


  // ====================================================
  // OPTIONS
  // ====================================================

  const renderOptions =
    () => (

      <div className="quiz-options">

        {round.options.map(
          (option, index) => {

            const value =
              typeof option ===
              'string'
                ? option
                : option.id


            const label =
              typeof option ===
              'string'
                ? option
                : `${option.emoji} ${option.name}`


            return (

              <button

                key={
                  `${value}-${index}`
                }

                type="button"

                className={
                  selected.includes(
                    String(value)
                  )
                    ? 'quiz-option correct'
                    : 'quiz-option'
                }

                onClick={() =>
                  select(value)
                }

              >

                <span className="option-letter">

                  {String.fromCharCode(
                    65 + index
                  )}

                </span>


                <span className="option-text">

                  {label}

                </span>

              </button>

            )

          }
        )}

      </div>

    )


  // ====================================================
  // INTRO
  // ====================================================

  if (
    phase === 'intro'
  ) {

    return (

      <div className="main memory-game-app">

        <button
          className="back-button"
          onClick={onHome}
        >
          ← Home
        </button>


        <div className="family-game-intro">

          <div className="family-game-large-icon">
            🧠
          </div>

          <h2>
            Adaptive Memory Challenge
          </h2>

          <p>
            The game starts at Medium
            and adjusts itself to you.
          </p>

        </div>


        <div className="progress-card">

          <div className="adaptive-intro-card">

            <div className="adaptive-level-badge">
              LEVEL 4
            </div>

            <h3>
              Medium difficulty
            </h3>

            <p>
              Correct answers lead to
              harder, higher-point
              challenges.
              Incorrect answers lead
              to gentler challenges.
            </p>


            <div className="adaptive-flow">
              <span>✓ Correct</span>
              <b>→</b>
              <span>
                Harder + more points
              </span>
            </div>


            <div className="adaptive-flow">
              <span>✗ Incorrect</span>
              <b>→</b>
              <span>
                Easier + fewer points
              </span>
            </div>

          </div>


          <button
            className="play-button"
            onClick={start}
          >
            🧠 Start Adaptive Challenge
          </button>

        </div>

      </div>

    )

  }


  // ====================================================
  // FINAL RESULT
  // ====================================================

  if (
    phase === 'result'
  ) {

    const max =
      results.reduce(
        (total, result) =>
          total +
          result.pointsAvailable,
        0
      )


    const earned =
      results.reduce(
        (total, result) =>
          total +
          result.pointsEarned,
        0
      )


    const accuracy =
      results.length
        ? Math.round(
            (
              results.filter(
                result =>
                  result.correct
              ).length /
              results.length
            ) * 100
          )
        : 0


    const highest =
      results.length
        ? Math.max(
            ...results.map(
              result =>
                result.level
            )
          )
        : 4


    return (

      <div className="main memory-game-app">

        <div className="game-topbar">

          <button
            className="back-button"
            onClick={onHome}
          >
            ← Home
          </button>

          <span>
            Memory Report
          </span>

        </div>


        <div className="quiz-result">

          <div className="quiz-result-icon">
            🧠
          </div>


          <h2>
            Challenge Complete
          </h2>


          <div className="quiz-score">
            {accuracy}%
          </div>


          <p>
            You earned
            <strong> {earned} </strong>
            /
            <strong> {max} </strong>
            points.
          </p>


          <div className="adaptive-report-grid">

            <div>
              <strong>
                {highest}
              </strong>

              <span>
                Highest level
              </span>
            </div>


            <div>
              <strong>
                {results.length}
              </strong>

              <span>
                Questions
              </span>
            </div>


            <div>
              <strong>
                {
                  results.filter(
                    result =>
                      result.correct
                  ).length
                }
              </strong>

              <span>
                Correct
              </span>
            </div>

          </div>


          <p className="quiz-message">
            Your performance has been
            saved for the caregiver report.
          </p>


          <button
            className="play-button"
            onClick={reset}
          >
            🔄 New Challenge
          </button>


          <button
            className="secondary-button"
            onClick={onHome}
          >
            ← Back to Home
          </button>

        </div>

      </div>

    )

  }


  if (!round)
    return null


  // ====================================================
  // STUDY
  // ====================================================

  if (
    phase === 'study'
  ) {

    return (

      <div className="main memory-game-app">

        <div className="game-topbar">

          <button
            className="back-button"
            onClick={onHome}
          >
            ← Exit
          </button>

          <span>
            Question {roundNumber} / 10
          </span>

        </div>


        <div className="progress-card">

          <div className="adaptive-level-row">

            <span>
              Level {round.level}
              {' · '}
              {LEVELS[
                round.level
              ].label}
            </span>

            <strong>
              {round.points} points
            </strong>

          </div>


          <div className="memory-round-heading">

            <div className="memory-round-icon">
              {round.icon}
            </div>

            <h2>
              {round.title}
            </h2>

            <p>
              {round.instruction}
            </p>

          </div>


          <div className="memory-timer">

            {timeLeft}

            <small>
              seconds
            </small>

          </div>


          {round.studyItems && (

            <div className="memory-study-items">

              {round.studyItems.map(
                (item, index) => (

                  <div
                    className="memory-study-item"
                    key={
                      `${item.id || item.name}-${index}`
                    }
                  >

                    <span>
                      {item.emoji}
                    </span>

                    <small>
                      {item.name}
                    </small>

                  </div>

                )
              )}

            </div>

          )}


          {round.board && (

            <div className="memory-spatial-board">

              {round.board.map(
                (item, index) => (

                  <div
                    className="memory-spatial-cell"
                    key={index}
                  >
                    {item?.emoji || ''}
                  </div>

                )
              )}

            </div>

          )}


          {round.changedItems && (

            <div className="memory-change-group">

              {round.changedItems.map(
                (item, index) => (

                  <div
                    className="memory-change-item"
                    key={index}
                  >

                    <span>
                      {item.emoji}
                    </span>

                    <small>
                      {item.name}
                    </small>

                  </div>

                )
              )}

            </div>

          )}

        </div>

      </div>

    )

  }


  // ====================================================
  // QUESTION
  // ====================================================

  if (
    phase === 'question'
  ) {

    return (

      <div className="main memory-game-app">

        <div className="game-topbar">

          <button
            className="back-button"
            onClick={onHome}
          >
            ← Exit
          </button>

          <span>
            Question {roundNumber} / 10
          </span>

        </div>


        <div className="progress-card">

          <div className="adaptive-level-row">

            <span>
              Level {round.level}
              {' · '}
              {LEVELS[
                round.level
              ].label}
            </span>

            <strong>
              {round.points} points
            </strong>

          </div>


          <div className="memory-question-heading">

            <div className="memory-question-icon">
              {round.icon}
            </div>

            <h2>
              {round.question}
            </h2>

          </div>


          {round.type === 'spatial'

            ? (

              <div className="memory-spatial-board">

                {round.board.map(
                  (_, index) => (

                    <button
                      key={index}

                      className={
                        selected.includes(
                          String(index)
                        )
                          ? 'memory-spatial-cell selected'
                          : 'memory-spatial-cell'
                      }

                      onClick={() =>
                        select(index)
                      }
                    >

                      {
                        selected.includes(
                          String(index)
                        )
                          ? '✓'
                          : ''
                      }

                    </button>

                  )
                )}

              </div>

            )

            : renderOptions()
          }


          <button
            className="play-button"
            disabled={
              !selected.length
            }
            onClick={submit}
          >
            ✓ Submit Answer
          </button>

        </div>

      </div>

    )

  }


  // ====================================================
  // FEEDBACK
  // ====================================================

  const last =
    results[
      results.length - 1
    ]


  return (

    <div className="main memory-game-app">

      <div className="game-topbar">

        <button
          className="back-button"
          onClick={onHome}
        >
          ← Exit
        </button>

        <span>
          Adaptive Feedback
        </span>

      </div>


      <div className="quiz-result">

        <div className="quiz-result-icon">
          {last?.correct
            ? '🌟'
            : '💪'}
        </div>


        <h2>
          {last?.correct
            ? 'Excellent!'
            : 'Good effort!'}
        </h2>


        <div className="quiz-score">

          {last?.correct
            ? `+${last.pointsEarned}`
            : '0'}

        </div>


        <p>

          {last?.correct
            ? 'The next challenge will be harder.'
            : 'The next challenge will be a little easier.'}

        </p>


        <p>
          Current level:
          <strong>
            {' '}
            {level}
          </strong>
        </p>


        <button
          className="play-button"
          onClick={next}
        >

          {roundNumber >= 10
            ? '🏁 Finish'
            : 'Next Adaptive Question →'}

        </button>

      </div>

    </div>

  )

}


export default MemoryGame