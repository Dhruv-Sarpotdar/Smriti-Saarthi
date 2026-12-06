import { useState } from 'react'


const defaultQuestions = [
  {
    id: 1,
    question: 'What is the capital of India?',
    options: [
      'Mumbai',
      'New Delhi',
      'Pune',
      'Kolkata'
    ],
    correctAnswer: 1
  },

  {
    id: 2,
    question: 'Which fruit is usually red?',
    options: [
      'Apple',
      'Banana',
      'Orange',
      'Grapes'
    ],
    correctAnswer: 0
  }
]


// ========================================
// CONVERT OLD / NEW DATA INTO TEXT
// ========================================

function getText(value) {

  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'number') {
    return String(value)
  }

  if (
    value &&
    typeof value === 'object'
  ) {

    if (
      typeof value.value === 'string'
    ) {
      return value.value
    }

    if (
      typeof value.text === 'string'
    ) {
      return value.text
    }

    return ''
  }

  return ''
}


// ========================================
// LOAD QUESTIONS SAFELY
// ========================================

function loadQuestions() {

  const saved =
    localStorage.getItem(
      'quizQuestions'
    )


  if (!saved) {

    localStorage.setItem(
      'quizQuestions',
      JSON.stringify(
        defaultQuestions
      )
    )

    return defaultQuestions
  }


  try {

    const parsed =
      JSON.parse(saved)


    if (!Array.isArray(parsed)) {
      return defaultQuestions
    }


    const cleaned =
      parsed.map(
        question => {

          const cleanedOptions =
            Array.isArray(
              question.options
            )
              ? question.options.map(
                  option =>
                    getText(option)
                )
              : [
                  '',
                  '',
                  '',
                  ''
                ]


          return {

            id:
              question.id ||
              Date.now() +
              Math.random(),

            question:
              getText(
                question.question
              ),

            options:
              cleanedOptions,

            correctAnswer:
              Number.isInteger(
                question.correctAnswer
              )
                ? question.correctAnswer
                : 0

          }

        }
      )


    return cleaned

  } catch {

    return defaultQuestions

  }

}


// ========================================
// QUIZ MAKER
// ========================================

function QuizMaker({
  onBack
}) {

  const [
    questions,
    setQuestions
  ] = useState(
    loadQuestions
  )


  const [
    questionText,
    setQuestionText
  ] = useState('')


  const [
    options,
    setOptions
  ] = useState([
    '',
    '',
    '',
    ''
  ])


  const [
    correctAnswer,
    setCorrectAnswer
  ] = useState(0)


  const [
    editingId,
    setEditingId
  ] = useState(null)


  const [
    message,
    setMessage
  ] = useState('')


  // ========================================
  // SAVE
  // ========================================

  function saveQuestions(
    updatedQuestions
  ) {

    setQuestions(
      updatedQuestions
    )


    localStorage.setItem(
      'quizQuestions',
      JSON.stringify(
        updatedQuestions
      )
    )

  }


  // ========================================
  // RESET FORM
  // ========================================

  function resetForm() {

    setQuestionText('')

    setOptions([
      '',
      '',
      '',
      ''
    ])

    setCorrectAnswer(0)

    setEditingId(null)

  }


  // ========================================
  // UPDATE OPTION
  // ========================================

  function updateOption(
    index,
    value
  ) {

    setOptions(
      previous => {

        const updated =
          [...previous]

        updated[index] =
          value

        return updated

      }
    )

  }


  // ========================================
  // SAVE QUESTION
  // ========================================

  function handleSave() {

    const cleanQuestion =
      questionText.trim()


    const cleanOptions =
      options.map(
        option =>
          getText(option).trim()
      )


    if (!cleanQuestion) {

      setMessage(
        'Please enter a question.'
      )

      return
    }


    if (
      cleanOptions.some(
        option =>
          option === ''
      )
    ) {

      setMessage(
        'Please fill in all four answers.'
      )

      return
    }


    if (
      new Set(
        cleanOptions
      ).size !== 4
    ) {

      setMessage(
        'Please make all four answers different.'
      )

      return
    }


    // ====================================
    // EDIT EXISTING
    // ====================================

    if (
      editingId !== null
    ) {

      const updated =
        questions.map(
          question => {

            if (
              question.id ===
              editingId
            ) {

              return {

                ...question,

                question:
                  cleanQuestion,

                options:
                  cleanOptions,

                correctAnswer

              }

            }


            return question

          }
        )


      saveQuestions(updated)


      setMessage(
        'Question updated successfully.'
      )


      resetForm()

      return

    }


    // ====================================
    // ADD NEW
    // ====================================

    const newQuestion = {

      id:
        Date.now(),

      question:
        cleanQuestion,

      options:
        cleanOptions,

      correctAnswer

    }


    saveQuestions([
      ...questions,
      newQuestion
    ])


    setMessage(
      'Question added successfully.'
    )


    resetForm()

  }


  // ========================================
  // EDIT
  // ========================================

  function editQuestion(
    question
  ) {

    setEditingId(
      question.id
    )


    setQuestionText(
      getText(
        question.question
      )
    )


    setOptions(
      question.options.map(
        option =>
          getText(option)
      )
    )


    setCorrectAnswer(
      question.correctAnswer
    )


    setMessage('')


    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }


  // ========================================
  // DELETE
  // ========================================

  function deleteQuestion(
    id
  ) {

    const confirmed =
      window.confirm(
        'Are you sure you want to delete this question?'
      )


    if (!confirmed) {
      return
    }


    const updated =
      questions.filter(
        question =>
          question.id !== id
      )


    saveQuestions(updated)


    if (
      editingId === id
    ) {

      resetForm()

    }


    setMessage(
      'Question deleted.'
    )

  }


  // ========================================
  // RENDER
  // ========================================

  return (

    <div className="main quiz-maker-page">

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="quiz-maker-header">

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Admin
        </button>


        <div className="quiz-maker-header-title">

          <div className="quiz-maker-header-icon">
            📝
          </div>

          <div>

            <p>
              ADMINISTRATION
            </p>

            <h2>
              Quiz Maker
            </h2>

          </div>

        </div>

      </div>


      {/* ========================================
          INTRO
      ======================================== */}

      <section className="quiz-maker-intro">

        <div className="quiz-maker-intro-icon">
          🧠
        </div>

        <div>

          <h3>
            Create Quiz Questions
          </h3>

          <p>
            Add simple questions that will
            appear in QuizTime for the patient.
          </p>

        </div>

      </section>


      {/* ========================================
          MESSAGE
      ======================================== */}

      {message && (

        <div className="quiz-maker-message">

          <span>
            ✓
          </span>

          <p>
            {message}
          </p>

        </div>

      )}


      {/* ========================================
          QUESTION BUILDER
      ======================================== */}

      <section className="quiz-maker-card">

        <div className="quiz-maker-card-header">

          <div>

            <span className="quiz-maker-step">
              {editingId !== null
                ? 'EDIT QUESTION'
                : 'NEW QUESTION'
              }
            </span>

            <h3>
              {editingId !== null
                ? 'Edit Question'
                : 'Add New Question'
              }
            </h3>

            <p>
              Keep questions short and easy to understand.
            </p>

          </div>

        </div>


        {/* QUESTION */}

        <label className="quiz-maker-field">

          <span>
            Question
          </span>

          <textarea
            value={questionText}
            onChange={event =>
              setQuestionText(
                event.target.value
              )
            }
            placeholder="Type the question here..."
            rows="3"
          />

        </label>


        {/* ANSWER OPTIONS */}

        <div className="quiz-maker-section-heading">

          <div>

            <h4>
              Answer Options
            </h4>

            <p>
              Enter four possible answers.
            </p>

          </div>

        </div>


        <div className="quiz-maker-options">

          {options.map(
            (
              option,
              index
            ) => (

              <div
                key={index}
                className="quiz-maker-option-row"
              >

                <span className="quiz-maker-option-letter">

                  {String.fromCharCode(
                    65 + index
                  )}

                </span>


                <input
                  type="text"
                  value={getText(option)}
                  onChange={event =>
                    updateOption(
                      index,
                      event.target.value
                    )
                  }
                  placeholder={
                    `Answer ${String.fromCharCode(
                      65 + index
                    )}`
                  }
                />

              </div>

            )
          )}

        </div>


        {/* CORRECT ANSWER */}

        <div className="quiz-maker-section-heading correct-heading">

          <div>

            <h4>
              Correct Answer
            </h4>

            <p>
              Choose which answer is correct.
            </p>

          </div>

        </div>


        <div className="quiz-correct-options">

          {options.map(
            (
              option,
              index
            ) => (

              <button
                key={index}
                type="button"
                className={
                  correctAnswer === index
                    ? 'quiz-correct-button selected'
                    : 'quiz-correct-button'
                }
                onClick={() =>
                  setCorrectAnswer(
                    index
                  )
                }
              >

                <span>

                  {String.fromCharCode(
                    65 + index
                  )}

                </span>


                <small>

                  {getText(option) ||
                    `Answer ${
                      String.fromCharCode(
                        65 + index
                      )
                    }`
                  }

                </small>


                {correctAnswer === index && (

                  <strong className="quiz-correct-check">
                    ✓
                  </strong>

                )}

              </button>

            )
          )}

        </div>


        {/* ACTIONS */}

        <div className="quiz-maker-form-actions">

          <button
            type="button"
            className="play-button"
            onClick={handleSave}
          >

            {editingId !== null
              ? '✓ Update Question'
              : '+ Add Question'
            }

          </button>


          {editingId !== null && (

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>

          )}

        </div>

      </section>


      {/* ========================================
          EXISTING QUESTIONS
      ======================================== */}

      <section className="quiz-maker-list">

        <div className="quiz-maker-list-header">

          <div>

            <p>
              QUIZ LIBRARY
            </p>

            <h3>
              Existing Questions
            </h3>

          </div>


          <span>
            {questions.length}
          </span>

        </div>


        {questions.length === 0 ? (

          <div className="quiz-empty">

            <div className="quiz-empty-icon">
              📝
            </div>

            <strong>
              No questions yet
            </strong>

            <p>
              Add your first question above.
            </p>

          </div>

        ) : (

          <div className="quiz-question-list">

            {questions.map(
              (
                question,
                index
              ) => (

                <article
                  key={question.id}
                  className="quiz-maker-question"
                >

                  {/* NUMBER */}

                  <div className="quiz-maker-question-number">

                    {index + 1}

                  </div>


                  {/* QUESTION CONTENT */}

                  <div className="quiz-maker-question-content">

                    <div className="quiz-maker-question-top">

                      <span className="quiz-question-label">
                        QUESTION {index + 1}
                      </span>

                    </div>


                    <strong className="quiz-question-text">

                      {getText(
                        question.question
                      )}

                    </strong>


                    {/* OPTIONS */}

                    <div className="quiz-maker-options-preview">

                      {question.options.map(
                        (
                          option,
                          optionIndex
                        ) => (

                          <span
                            key={optionIndex}
                            className={
                              optionIndex ===
                              question.correctAnswer
                                ? 'correct-preview'
                                : ''
                            }
                          >

                            <b>
                              {String.fromCharCode(
                                65 + optionIndex
                              )}
                            </b>

                            {getText(option)}

                            {optionIndex ===
                              question.correctAnswer && (
                                <em>
                                  ✓
                                </em>
                            )}

                          </span>

                        )
                      )}

                    </div>


                    {/* ACTIONS */}

                    <div className="quiz-maker-actions">

                      <button
                        type="button"
                        className="quiz-edit-button"
                        onClick={() =>
                          editQuestion(
                            question
                          )
                        }
                      >
                        ✏️ Edit
                      </button>


                      <button
                        type="button"
                        className="quiz-delete-button"
                        onClick={() =>
                          deleteQuestion(
                            question.id
                          )
                        }
                      >
                        🗑 Delete
                      </button>

                    </div>

                  </div>

                </article>

              )
            )}

          </div>

        )}

      </section>


      {/* ========================================
          NOTE
      ======================================== */}

      <div className="admin-safety-note">

        <span>
          💡
        </span>

        <div>

          <strong>
            QuizTime
          </strong>

          <p>
            Questions saved here will be available
            automatically in QuizTime.
          </p>

        </div>

      </div>


    </div>

  )

}


export default QuizMaker