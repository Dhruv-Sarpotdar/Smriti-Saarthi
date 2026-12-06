import { useEffect, useRef, useState } from 'react'

function TalkToSmriti({ onHome }) {

  // =====================================================
  // INITIAL MESSAGE
  // =====================================================

  const [messages, setMessages] = useState([
    {
      role: 'smriti',
      text:
        "Hello! I'm Smriti. 😊 It's lovely to talk with you. How are you today?"
    }
  ])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const messagesEndRef = useRef(null)


  // =====================================================
  // SCROLL TO LATEST MESSAGE
  // =====================================================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    })

  }, [messages])


  // =====================================================
  // SEND MESSAGE TO SMRITI
  // =====================================================

  async function sendMessage(messageOverride = null) {

    const message = (
      messageOverride !== null
        ? messageOverride
        : input
    ).trim()


    // Don't send empty messages
    if (!message || loading) {
      return
    }


    // =====================================================
    // ADD USER MESSAGE
    // =====================================================

    const userMessage = {
      role: 'user',
      text: message
    }


    const updatedMessages = [
      ...messages,
      userMessage
    ]


    setMessages(updatedMessages)
    setInput('')
    setLoading(true)


    try {

      console.log(
        'Sending message to Smriti:',
        message
      )


      // ===================================================
      // IMPORTANT:
      // Your Node server is running on port 5001.
      // ===================================================

      const response = await fetch(
        'http://localhost:5001/api/smriti-chat',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({

            message: message,

            history:
              updatedMessages
                .slice(-10)
                .map(item => ({
                  role: item.role,
                  text: item.text
                }))

          })

        }
      )


      // ===================================================
      // READ RESPONSE
      // ===================================================

      const data = await response.json()


      console.log(
        'Smriti API response:',
        data
      )


      // ===================================================
      // HANDLE SERVER ERROR
      // ===================================================

      if (!response.ok) {

        throw new Error(
          data.error ||
          data.details ||
          'Unable to connect to Smriti'
        )

      }


      // ===================================================
      // GET SMRITI RESPONSE
      // ===================================================

      const reply =
        data.reply ||
        data.response ||
        data.message


      if (!reply) {

        throw new Error(
          'Smriti returned an empty response.'
        )

      }


      // ===================================================
      // ADD SMRITI MESSAGE
      // =====================================================

      setMessages(previous => [

        ...previous,

        {
          role: 'smriti',
          text: reply
        }

      ])

    }


    // =====================================================
    // ERROR HANDLING
    // =====================================================

    catch (error) {

      console.error(
        'Talk to Smriti error:',
        error
      )


      setMessages(previous => [

        ...previous,

        {
          role: 'smriti',

          text:
            "I'm having a little trouble connecting right now. Please try again in a moment. 😊"
        }

      ])

    }


    // =====================================================
    // FINISH LOADING
    // =====================================================

    finally {

      setLoading(false)

    }

  }


  // =====================================================
  // ENTER KEY
  // =====================================================

  function handleKeyDown(event) {

    if (
      event.key === 'Enter' &&
      !event.shiftKey
    ) {

      event.preventDefault()

      sendMessage()

    }

  }


  // =====================================================
  // QUICK MESSAGE
  // =====================================================

  function chooseQuickMessage(message) {

    sendMessage(message)

  }


  // =====================================================
  // CLEAR CONVERSATION
  // =====================================================

  function clearConversation() {

    setMessages([

      {
        role: 'smriti',

        text:
          "Hello again! 😊 What would you like to talk about?"
      }

    ])

    setInput('')

  }


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="main">


      {/* =================================================
          TOP BAR
      ================================================= */}

      <div className="smriti-topbar">

        <button
          type="button"
          className="smriti-home-button"
          onClick={onHome}
        >
          ← Home
        </button>


        <h1 className="smriti-topbar-title">
          💬 Talk to Smriti
        </h1>


        <button
          type="button"
          className="smriti-clear-button"
          onClick={clearConversation}
        >
          Clear
        </button>

      </div>


      {/* =================================================
          SMRITI INTRO
      ================================================= */}

      <div
        className="progress-card"
        style={{
          textAlign: 'center',
          padding: '25px'
        }}
      >

        <div
          style={{
            fontSize: '4rem',
            marginBottom: '8px'
          }}
        >
          🧠
        </div>


        <h1
          style={{
            marginBottom: '8px'
          }}
        >
          Talk to Smriti
        </h1>


        <p
          style={{
            margin: 0
          }}
        >
          Have a friendly conversation,
          ask a simple question, or talk
          about your day. 😊
        </p>

      </div>


      {/* =================================================
          QUICK OPTIONS
      ================================================= */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}
      >


        {/* SOMETHING NICE */}

        <button
          type="button"
          onClick={() =>
            chooseQuickMessage(
              'Tell me something nice.'
            )
          }
          style={{
            padding: '16px',
            borderRadius: '16px',
            border: '1px solid #ddd',
            background: '#fff',
            cursor: 'pointer'
          }}
        >

          <div
            style={{
              fontSize: '1.7rem'
            }}
          >
            🌸
          </div>

          <strong>
            Something nice
          </strong>

          <div>
            Tell me something cheerful
          </div>

        </button>


        {/* MY DAY */}

        <button
          type="button"
          onClick={() =>
            chooseQuickMessage(
              'What can I do today?'
            )
          }
          style={{
            padding: '16px',
            borderRadius: '16px',
            border: '1px solid #ddd',
            background: '#fff',
            cursor: 'pointer'
          }}
        >

          <div
            style={{
              fontSize: '1.7rem'
            }}
          >
            ☀️
          </div>

          <strong>
            My day
          </strong>

          <div>
            Give me a simple idea
          </div>

        </button>


        {/* MEMORY ACTIVITY */}

        <button
          type="button"
          onClick={() =>
            chooseQuickMessage(
              'Give me a simple memory activity.'
            )
          }
          style={{
            padding: '16px',
            borderRadius: '16px',
            border: '1px solid #ddd',
            background: '#fff',
            cursor: 'pointer'
          }}
        >

          <div
            style={{
              fontSize: '1.7rem'
            }}
          >
            🧩
          </div>

          <strong>
            Memory activity
          </strong>

          <div>
            Try something simple
          </div>

        </button>

      </div>


      {/* =================================================
          CHAT WINDOW
      ================================================= */}

      <div
        className="progress-card"
        style={{
          padding: '18px'
        }}
      >

        <div
          style={{
            minHeight: '330px',
            maxHeight: '480px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            padding: '5px'
          }}
        >

          {/* =================================================
              MESSAGES
          ================================================= */}

          {messages.map(
            (message, index) => {

              const isUser =
                message.role === 'user'


              return (

                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent:
                      isUser
                        ? 'flex-end'
                        : 'flex-start'
                  }}
                >

                  <div
                    style={{
                      maxWidth: '78%',
                      padding:
                        '13px 17px',
                      borderRadius:
                        '18px',

                      background:
                        isUser
                          ? '#e8f5e9'
                          : '#f3f3f3',

                      lineHeight:
                        '1.5',

                      fontSize:
                        '1rem'
                    }}
                  >

                    <div
                      style={{
                        fontSize:
                          '0.75rem',
                        fontWeight:
                          'bold',
                        marginBottom:
                          '4px'
                      }}
                    >

                      {isUser
                        ? 'You'
                        : '🧠 Smriti'}

                    </div>


                    {message.text}

                  </div>

                </div>

              )

            }
          )}


          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (

            <div
              style={{
                alignSelf:
                  'flex-start',
                padding:
                  '13px 17px',
                borderRadius:
                  '18px',
                background:
                  '#f3f3f3'
              }}
            >
              Smriti is thinking... 💭
            </div>

          )}


          <div
            ref={messagesEndRef}
          />

        </div>


        {/* =================================================
            MESSAGE INPUT
        ================================================= */}

        <div
          style={{
            display: 'flex',
            gap: '10px',
            marginTop: '15px'
          }}
        >

          <input
            type="text"
            value={input}

            onChange={event =>
              setInput(
                event.target.value
              )
            }

            onKeyDown={
              handleKeyDown
            }

            placeholder="Talk to Smriti..."

            disabled={loading}

            style={{
              flex: 1,
              padding:
                '14px 16px',
              border:
                '1px solid #ccc',
              borderRadius:
                '14px',
              fontSize:
                '1rem',
              outline: 'none'
            }}
          />


          <button
            type="button"

            className="play-button"

            disabled={
              loading ||
              !input.trim()
            }

            onClick={() =>
              sendMessage()
            }
          >
            ➤ Send
          </button>

        </div>

      </div>


      {/* =================================================
          SAFETY MESSAGE
      ================================================= */}

      <div
        className="report-disclaimer"
        style={{
          marginTop: '20px'
        }}
      >

        <span>
          ℹ️
        </span>


        <p>

          Smriti is a friendly companion.
          She does not provide medical
          diagnoses or replace a doctor.
          For medical concerns, please
          speak with a qualified healthcare
          professional.

        </p>

      </div>


    </div>

  )

}


export default TalkToSmriti