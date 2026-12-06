import { useState } from 'react'
import { getFamily } from './familyData'
import './FamilyMemoryGame.css'


function FamilyMemoryGame({ onHome }) {

  const family = getFamily()


  const [started, setStarted] =
    useState(false)


  const [questions] =
    useState(() =>
      createQuestions(family)
    )


  const [currentQuestion, setCurrentQuestion] =
    useState(0)


  const [selectedAnswer, setSelectedAnswer] =
    useState(null)


  const [score, setScore] =
    useState(0)


  const [finished, setFinished] =
    useState(false)


  const [questionStartTime, setQuestionStartTime] =
    useState(null)


  // ========================================
  // CREATE QUESTIONS
  // ========================================

  function createQuestions(members) {

    const questionList = []


    members.forEach(member => {

      // ------------------------------------
      // RECOGNITION
      // ------------------------------------

      questionList.push({

        id:
          `${member.id}-recognition`,

        type:
          'recognition',

        member,

        question:
          'Who is this person?',

        correctAnswer:
          member.name

      })


      // ------------------------------------
      // RELATIONSHIP
      // ------------------------------------

      if (
        member.relationship
      ) {

        questionList.push({

          id:
            `${member.id}-relationship`,

          type:
            'relationship',

          member,

          question:
            `What is ${member.name}'s relationship with you?`,

          correctAnswer:
            member.relationship

        })

      }


      // ------------------------------------
      // LIKES
      // ------------------------------------

      if (
        member.likes
      ) {

        questionList.push({

          id:
            `${member.id}-likes`,

          type:
            'likes',

          member,

          question:
            `What does ${member.name} like?`,

          correctAnswer:
            member.likes

        })

      }


      // ------------------------------------
      // OCCUPATION
      // ------------------------------------

      if (
        member.occupation
      ) {

        questionList.push({

          id:
            `${member.id}-occupation`,

          type:
            'occupation',

          member,

          question:
            `What does ${member.name} do?`,

          correctAnswer:
            member.occupation

        })

      }


      // ------------------------------------
      // STUDIES
      // ------------------------------------

      if (
        member.studies
      ) {

        questionList.push({

          id:
            `${member.id}-studies`,

          type:
            'studies',

          member,

          question:
            `What does ${member.name} study?`,

          correctAnswer:
            member.studies

        })

      }

    })


    return questionList
      .sort(
        () =>
          Math.random() -
          0.5
      )
      .slice(
        0,
        Math.min(
          10,
          questionList.length
        )
      )

  }


  // ========================================
  // START GAME
  // ========================================

  function startGame() {

    setStarted(true)

    setCurrentQuestion(0)

    setSelectedAnswer(null)

    setScore(0)

    setFinished(false)

    setQuestionStartTime(
      Date.now()
    )

  }


  // ========================================
  // GET OPTIONS
  // ========================================

  function getOptions(question) {

    const correctAnswer =
      question.correctAnswer


    const possibleAnswers =
      questions
        .filter(
          item =>
            item.type ===
              question.type &&
            item.id !==
              question.id
        )
        .map(
          item =>
            item.correctAnswer
        )


    const uniqueAnswers =
      [
        ...new Set(
          possibleAnswers
        )
      ]


    const wrongAnswers =
      uniqueAnswers
        .filter(
          answer =>
            answer !==
            correctAnswer
        )
        .sort(
          () =>
            Math.random() -
            0.5
        )
        .slice(
          0,
          3
        )


    return [
      correctAnswer,
      ...wrongAnswers
    ]
      .sort(
        () =>
          Math.random() -
          0.5
      )

  }


  // ========================================
  // SAVE RESULT
  // ========================================

  function saveResult(
    question,
    answer,
    correct,
    responseTime
  ) {

    const previousHistory =
      JSON.parse(
        localStorage.getItem(
          'familyMemoryHistory'
        ) || '[]'
      )


    const result = {

      questionId:
        question.id,

      memberId:
        question.member.id,

      memberName:
        question.member.name,

      questionType:
        question.type,

      question:
        question.question,

      selectedAnswer:
        answer,

      correctAnswer:
        question.correctAnswer,

      correct,

      responseTime,

      date:
        new Date().toISOString()

    }


    localStorage.setItem(

      'familyMemoryHistory',

      JSON.stringify([
        ...previousHistory,
        result
      ])

    )

  }


  // ========================================
  // SELECT ANSWER
  // ========================================

  function selectAnswer(answer) {

    if (
      selectedAnswer !== null
    ) {

      return

    }


    const question =
      questions[currentQuestion]


    const responseTime =
      questionStartTime
        ? Math.round(
            (
              Date.now() -
              questionStartTime
            ) / 1000
          )
        : 0


    const correct =
      answer ===
      question.correctAnswer


    setSelectedAnswer(
      answer
    )


    if (correct) {

      setScore(
        previous =>
          previous + 1
      )

    }


    saveResult(
      question,
      answer,
      correct,
      responseTime
    )

  }


  // ========================================
  // NEXT QUESTION
  // ========================================

  function nextQuestion() {

    if (
      currentQuestion >=
      questions.length - 1
    ) {

      setFinished(true)

      return

    }


    setCurrentQuestion(
      previous =>
        previous + 1
    )


    setSelectedAnswer(
      null
    )


    setQuestionStartTime(
      Date.now()
    )

  }


  // ========================================
  // QUESTION LABEL
  // ========================================

  function getQuestionLabel(
    type
  ) {

    if (
      type ===
      'recognition'
    ) {

      return '👤 ABOUT THIS PERSON'

    }


    if (
      type ===
      'relationship'
    ) {

      return '❤️ FAMILY'

    }


    if (
      type ===
      'likes'
    ) {

      return '❤️ LIKES'

    }


    if (
      type ===
      'occupation'
    ) {

      return '💼 WORK'

    }


    if (
      type ===
      'studies'
    ) {

      return '🎓 STUDIES'

    }


    return '🧠 MEMORY'

  }


  // ========================================
  // EMPTY FAMILY
  // ========================================

  if (
    family.length === 0 ||
    questions.length === 0
  ) {

    return (

      <div className="main">

        <button
          type="button"
          className="back-button"
          onClick={onHome}
        >
          ← Family
        </button>


        <div className="quiz-result">

          <div className="quiz-result-icon">
            👨‍👩‍👧
          </div>


          <h2>
            No family information yet
          </h2>


          <p className="quiz-result-text">
            Ask the administrator to
            add family members first.
          </p>

        </div>

      </div>

    )

  }


  // ========================================
  // INTRO
  // ========================================

  if (!started) {

    return (

      <div className="main family-memory-game">

        <button
          type="button"
          className="back-button"
          onClick={onHome}
        >
          ← Family
        </button>


        <div className="family-game-intro">

          <div className="family-game-large-icon">
            🧠
          </div>


          <h2>
            Remember Your Family
          </h2>


          <p>
            A gentle activity to help you
            recognise and remember people
            who are important to you.
          </p>

        </div>


        <section className="family-game-instructions">

          <div>

            <span>
              1
            </span>

            <p>
              Look carefully at the person.
            </p>

          </div>


          <div>

            <span>
              2
            </span>

            <p>
              Think about what you remember.
            </p>

          </div>


          <div>

            <span>
              3
            </span>

            <p>
              Choose the answer you think
              is correct.
            </p>

          </div>

        </section>


        <div className="family-memory-note">

          <span>
            💡
          </span>

          <p>
            Take your time. There is
            no need to hurry.
          </p>

        </div>


        <button
          type="button"
          className="play-button"
          onClick={startGame}
        >
          🧠 Start Activity
        </button>

      </div>

    )

  }


  // ========================================
  // RESULTS
  // ========================================

  // ========================================
// RESULTS
// ========================================

if (finished) {

  const percentage =
    Math.round(
      (score / questions.length) * 100
    )

  let resultTitle = 'Good effort'
  let resultMessage =
    'Every round is a chance to practise and remember.'

  if (percentage === 100) {
    resultTitle = 'Wonderful!'
    resultMessage =
      'You remembered everything. Great work!'
  }
  else if (percentage >= 60) {
    resultTitle = 'Well done!'
    resultMessage =
      'You remembered many of the details.'
  }

  return (

    <div className="main family-memory-result">

      {/* TOP BAR */}

      <div className="family-result-topbar">

        <button
          type="button"
          className="family-result-back"
          onClick={onHome}
        >
          <span className="family-result-back-icon">
            ←
          </span>

          <span>
            Family
          </span>
        </button>

        <div className="family-result-title">
          Family Memory
        </div>

      </div>


      {/* RESULT CARD */}

      <section className="family-result-card">

        {/* SUCCESS ICON */}

        <div className="family-result-icon">

          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M12 21s-7-4.35-9.5-8.5C.5 8.5 3 5 6.5 5c2 0 3.25 1.2 4.5 2.7C12.25 6.2 13.5 5 15.5 5 19 5 21.5 8.5 21.5 12.5 19 16.65 12 21 12 21z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

        </div>


        {/* TITLE */}

        <p className="family-result-eyebrow">
          ACTIVITY COMPLETE
        </p>

        <h1>
          {resultTitle}
        </h1>


        {/* SCORE */}

        <div className="family-result-score">

          <div className="family-result-score-number">
            {percentage}%
          </div>

          <div className="family-result-score-label">
            Memory score
          </div>

        </div>


        {/* SUMMARY */}

        <p className="family-result-summary">

          You remembered{' '}

          <strong>
            {score}
          </strong>

          {' '}out of{' '}

          <strong>
            {questions.length}
          </strong>

          {' '}questions.

        </p>


        {/* MESSAGE */}

        <div className="family-result-message">

          <div className="family-result-message-icon">

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M12 3l2.2 5.1L20 10l-5.8 1.9L12 17l-2.2-5.1L4 10l5.8-1.9L12 3z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

            </svg>

          </div>

          <p>
            {resultMessage}
          </p>

        </div>


        {/* ACTIONS */}

        <div className="family-result-actions">

          <button
            type="button"
            className="family-result-primary"
            onClick={startGame}
          >

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M20 11a8 8 0 0 0-14.9-4M4 5v4h4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <path
                d="M4 13a8 8 0 0 0 14.9 4M20 19v-4h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

            </svg>

            Try Again

          </button>


          <button
            type="button"
            className="family-result-secondary"
            onClick={onHome}
          >

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M19 12H5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />

              <path
                d="M11 6l-6 6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

            </svg>

            Back to Family

          </button>

        </div>

      </section>

    </div>
  )
}


  // ========================================
  // CURRENT QUESTION
  // ========================================

  const question =
    questions[currentQuestion]


  const member =
    question.member


  const options =
    getOptions(question)


  const progress =
    (
      (
        currentQuestion + 1
      ) /
      questions.length
    ) * 100


  // ========================================
  // GAME SCREEN
  // ========================================

  return (

    <div className="main family-memory-game">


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
          {currentQuestion + 1}
          {' '}of{' '}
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


      {/* PERSON */}

      <section className="family-game-person-card">

        <p>
          {getQuestionLabel(
            question.type
          )}
        </p>


        <div className="family-game-person-photo">

          {member.photo &&
          (
            member.photo.startsWith('data:image') ||
            member.photo.startsWith('http')
          ) ? (

            <img
              src={member.photo}
              alt={member.name}
              className="family-game-person-image"
            />

          ) : (

            member.photo || '👤'

          )}

        </div>


        <h2>
          {question.question}
        </h2>


        <span>
          Take your time ❤️
        </span>

      </section>


      {/* ANSWERS */}

      <div className="quiz-options">

        {options.map(
          (
            option,
            index
          ) => {

            const isSelected =
              selectedAnswer ===
              option


            const isCorrect =
              option ===
              question.correctAnswer


            let className =
              'quiz-option'


            if (
              selectedAnswer !== null
            ) {

              if (
                isCorrect
              ) {

                className +=
                  ' correct'

              } else if (
                isSelected
              ) {

                className +=
                  ' incorrect'

              }

            }


            return (

              <button
                key={`${option}-${index}`}
                type="button"
                className={className}
                onClick={() =>
                  selectAnswer(
                    option
                  )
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
            question.correctAnswer

              ? 'quiz-feedback correct-feedback'

              : 'quiz-feedback incorrect-feedback'
          }
        >

          {selectedAnswer ===
          question.correctAnswer ? (

            <>

              <strong>
                ✓ Correct!
              </strong>


              <span>
                You remembered{' '}
                {member.name}! ❤️
              </span>

            </>

          ) : (

            <>

              <strong>
                That's okay ❤️
              </strong>


              <span>

                The correct answer is{' '}

                <strong>
                  {question.correctAnswer}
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


export default FamilyMemoryGame