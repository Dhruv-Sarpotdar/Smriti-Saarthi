import { useEffect, useState } from 'react'


const newsData = {

  local: [
    {
      id: 1,
      category: 'Local',
      emoji: '🏙️',
      headline: 'Pune prepares for a cleaner city drive',
      summary:
        'A new city campaign encourages residents to keep public places clean and reduce waste.',
      question:
        'What is the new city campaign encouraging residents to do?',
      options: [
        'Keep public places clean',
        'Build new houses',
        'Plant only flowers',
        'Open new shops'
      ],
      answer: 'Keep public places clean'
    },

    {
      id: 2,
      category: 'Local',
      emoji: '🌳',
      headline: 'New green spaces planned for the city',
      summary:
        'The city is planning additional green spaces where people can relax and spend time outdoors.',
      question:
        'What is being planned for the city?',
      options: [
        'New green spaces',
        'New airports',
        'New factories',
        'New railway stations'
      ],
      answer: 'New green spaces'
    },

    {
      id: 3,
      category: 'Local',
      emoji: '🚌',
      headline: 'Public transport receives attention',
      summary:
        'City officials are working on improvements to make public transport more convenient for residents.',
      question:
        'What is being improved?',
      options: [
        'Public transport',
        'Private gardens',
        'Movie theatres',
        'Shopping malls'
      ],
      answer: 'Public transport'
    }
  ],


  international: [
    {
      id: 4,
      category: 'International',
      emoji: '🌍',
      headline: 'Countries work together on climate action',
      summary:
        'Countries around the world continue to discuss ways to reduce pollution and protect the environment.',
      question:
        'What are countries discussing?',
      options: [
        'Climate action',
        'New sports teams',
        'Movie awards',
        'School uniforms'
      ],
      answer: 'Climate action'
    },

    {
      id: 5,
      category: 'International',
      emoji: '🚀',
      headline: 'Space research continues around the world',
      summary:
        'Scientists and space agencies continue researching planets, stars and the possibility of future missions.',
      question:
        'What are scientists researching?',
      options: [
        'Space and planets',
        'New recipes',
        'Fashion trends',
        'Football stadiums'
      ],
      answer: 'Space and planets'
    },

    {
      id: 6,
      category: 'International',
      emoji: '🤝',
      headline: 'Countries discuss cooperation',
      summary:
        'International leaders continue meetings focused on cooperation and solving common problems.',
      question:
        'What is the main focus of the meetings?',
      options: [
        'Cooperation',
        'Cooking',
        'Music competitions',
        'Car racing'
      ],
      answer: 'Cooperation'
    }
  ]

}


function GeneralAffairs({ onHome }) {

  const [mode, setMode] =
    useState(null)


  const [questions, setQuestions] =
    useState([])


  const [currentQuestion, setCurrentQuestion] =
    useState(0)


  const [selectedAnswer, setSelectedAnswer] =
    useState(null)


  const [score, setScore] =
    useState(0)


  const [finished, setFinished] =
    useState(false)


  const [questionStartTime, setQuestionStartTime] =
    useState(Date.now())


  // ========================================
  // START MODE
  // ========================================

  function startMode(selectedMode) {

    let selectedNews = []


    if (selectedMode === 'local') {

      selectedNews = [
        ...newsData.local
      ]

    }


    if (selectedMode === 'international') {

      selectedNews = [
        ...newsData.international
      ]

    }


    if (selectedMode === 'hybrid') {

      selectedNews = [
        ...newsData.local,
        ...newsData.international
      ]

    }


    const shuffled =
      selectedNews.sort(
        () => Math.random() - 0.5
      )


    setQuestions(shuffled)

    setMode(selectedMode)

    setCurrentQuestion(0)

    setSelectedAnswer(null)

    setScore(0)

    setFinished(false)

    setQuestionStartTime(Date.now())

  }


  // ========================================
  // TIMER RESET
  // ========================================

  useEffect(() => {

    setQuestionStartTime(
      Date.now()
    )

  }, [currentQuestion])


  // ========================================
  // ANSWER
  // ========================================

  function selectAnswer(answer) {

    if (selectedAnswer !== null) {
      return
    }


    const question =
      questions[currentQuestion]


    const responseTime =
      Math.round(
        (Date.now() -
          questionStartTime) / 1000
      )


    const correct =
      answer === question.answer


    setSelectedAnswer(answer)


    if (correct) {

      setScore(
        previous =>
          previous + 1
      )

    }


    const previousHistory =
      JSON.parse(
        localStorage.getItem(
          'generalAffairsHistory'
        ) || '[]'
      )


    const result = {

      question:
        question.question,

      headline:
        question.headline,

      category:
        question.category,

      selectedAnswer:
        answer,

      correctAnswer:
        question.answer,

      correct:
        correct,

      responseTime:
        responseTime,

      date:
        new Date().toISOString()

    }


    localStorage.setItem(

      'generalAffairsHistory',

      JSON.stringify([
        ...previousHistory,
        result
      ])

    )

  }


  // ========================================
  // NEXT
  // ========================================

  function nextQuestion() {

    if (
      currentQuestion ===
      questions.length - 1
    ) {

      setFinished(true)

      return

    }


    setCurrentQuestion(
      previous =>
        previous + 1
    )

    setSelectedAnswer(null)

  }


  // ========================================
  // MODE SELECTION
  // ========================================

  if (!mode) {

    return (

      <div className="main general-affairs-page">

        <button
          type="button"
          className="back-button"
          onClick={onHome}
        >
          ← Home
        </button>


        <div className="general-affairs-intro">

          <div className="general-affairs-icon">
            📰
          </div>

          <h2>
            General Affairs
          </h2>

          <p>
            Learn about things happening
            around you and around the world.
          </p>

        </div>


        <div className="news-mode-list">

          <button
            type="button"
            className="news-mode-card"
            onClick={() =>
              startMode('local')
            }
          >

            <span>
              🏙️
            </span>

            <div>

              <strong>
                Local News
              </strong>

              <small>
                News and events from your area
              </small>

            </div>

            <b>
              →
            </b>

          </button>


          <button
            type="button"
            className="news-mode-card"
            onClick={() =>
              startMode('international')
            }
          >

            <span>
              🌍
            </span>

            <div>

              <strong>
                International News
              </strong>

              <small>
                Important news from around the world
              </small>

            </div>

            <b>
              →
            </b>

          </button>


          <button
            type="button"
            className="news-mode-card"
            onClick={() =>
              startMode('hybrid')
            }
          >

            <span>
              🌏
            </span>

            <div>

              <strong>
                Hybrid
              </strong>

              <small>
                A mixture of local and international news
              </small>

            </div>

            <b>
              →
            </b>

          </button>

        </div>


        <div className="news-memory-note">

          🧠

          <p>
            Each story is followed by a simple
            question to help you remember what
            you read.
          </p>

        </div>

      </div>

    )

  }


  // ========================================
  // RESULT
  // ========================================

  if (finished) {

    const percentage =
      Math.round(
        (score / questions.length) * 100
      )


    return (

      <div className="main">

        <div className="game-topbar">

          <button
            type="button"
            className="back-button"
            onClick={onHome}
          >
            ← Home
          </button>

          <span>
            General Affairs
          </span>

        </div>


        <div className="quiz-result">

          <div className="quiz-result-icon">
            📰
          </div>


          <h2>
            Activity Complete!
          </h2>


          <div className="quiz-score">
            {percentage}%
          </div>


          <p className="quiz-result-text">

            You remembered{' '}

            <strong>
              {score}
            </strong>

            {' '}out of{' '}

            <strong>
              {questions.length}
            </strong>

            {' '}stories correctly.

          </p>


          {percentage === 100 && (

            <p className="quiz-message">
              🌟 Excellent memory!
            </p>

          )}


          {percentage >= 60 &&
            percentage < 100 && (

              <p className="quiz-message">
                👍 Well done! Keep practising.
              </p>

            )
          }


          {percentage < 60 && (

            <p className="quiz-message">
              💪 Good effort! Let's try again.
            </p>

          )}


          <button
            type="button"
            className="play-button"
            onClick={() =>
              startMode(mode)
            }
          >
            🔄 Try Again
          </button>


          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              setMode(null)
            }
          >
            📰 Choose Another News Mode
          </button>

        </div>

      </div>

    )

  }


  // ========================================
  // QUESTION
  // ========================================

  const question =
    questions[currentQuestion]


  const progress =
    (
      (currentQuestion + 1) /
      questions.length
    ) * 100


  return (

    <div className="main general-affairs-page">

      {/* TOP BAR */}

      <div className="game-topbar">

        <button
          type="button"
          className="back-button"
          onClick={onHome}
        >
          ← Exit
        </button>


        <span>
          {currentQuestion + 1} of{' '}
          {questions.length}
        </span>

      </div>


      {/* PROGRESS */}

      <div className="quiz-progress">

        <div
          className="quiz-progress-fill"
          style={{
            width:
              `${progress}%`
          }}
        />

      </div>


      {/* CATEGORY */}

      <div className="news-category">

        {question.category === 'Local'
          ? '🏙️ Local News'
          : '🌍 International News'
        }

      </div>


      {/* NEWS STORY */}

      <section className="news-story-card">

        <div className="news-story-icon">
          {question.emoji}
        </div>


        <p className="news-story-label">
          TODAY'S STORY
        </p>


        <h2>
          {question.headline}
        </h2>


        <p className="news-summary">
          {question.summary}
        </p>

      </section>


      {/* QUESTION */}

      <section className="news-question-card">

        <p>
          🧠 Remember this:
        </p>


        <h2>
          {question.question}
        </h2>

      </section>


      {/* OPTIONS */}

      <div className="quiz-options">

        {question.options.map(
          (option, index) => {

            const isSelected =
              selectedAnswer === option


            const isCorrect =
              option === question.answer


            let className =
              'quiz-option'


            if (
              selectedAnswer !== null
            ) {

              if (isCorrect) {

                className +=
                  ' correct'

              } else if (isSelected) {

                className +=
                  ' incorrect'

              }

            }


            return (

              <button
                key={option}
                type="button"
                className={className}
                onClick={() =>
                  selectAnswer(option)
                }
              >

                <span className="option-letter">
                  {String.fromCharCode(
                    65 + index
                  )}
                </span>


                <span className="option-text">
                  {option}
                </span>


                {selectedAnswer !== null &&
                  isCorrect && (

                    <span className="answer-icon">
                      ✓
                    </span>

                  )
                }


                {selectedAnswer !== null &&
                  isSelected &&
                  !isCorrect && (

                    <span className="answer-icon">
                      ✕
                    </span>

                  )
                }

              </button>

            )

          }
        )}

      </div>


      {/* FEEDBACK */}

      {selectedAnswer !== null && (

        <div
          className={
            selectedAnswer ===
            question.answer

              ? 'quiz-feedback correct-feedback'

              : 'quiz-feedback incorrect-feedback'
          }
        >

          {selectedAnswer ===
          question.answer ? (

            <>

              <strong>
                ✓ Correct!
              </strong>

              <span>
                You remembered the story! 🌟
              </span>

            </>

          ) : (

            <>

              <strong>
                ✕ That's okay
              </strong>

              <span>

                The answer was{' '}

                <strong>
                  {question.answer}
                </strong>

              </span>

            </>

          )}

        </div>

      )}


      {/* NEXT */}

      {selectedAnswer !== null && (

        <button
          type="button"
          className="play-button next-button"
          onClick={nextQuestion}
        >

          {currentQuestion ===
          questions.length - 1

            ? '✓ Finish'

            : 'Next →'

          }

        </button>

      )}

    </div>

  )
}


export default GeneralAffairs