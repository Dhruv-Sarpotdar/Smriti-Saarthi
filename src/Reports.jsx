import { useMemo } from 'react'
import { jsPDF } from 'jspdf'


function Reports({ onBack }) {

  // ====================================================
  // LOAD DATA
  // ====================================================

  const history =
    JSON.parse(
      localStorage.getItem(
        'memoryHistory'
      ) || '[]'
    )


  const sessions =
    JSON.parse(
      localStorage.getItem(
        'memorySessions'
      ) || '[]'
    )


  // ====================================================
  // BASIC STATISTICS
  // ====================================================

  const totalQuestions =
    history.length


  const correctAnswers =
    history.filter(
      item => item.correct
    ).length


  const incorrectAnswers =
    totalQuestions -
    correctAnswers


  const accuracy =
    totalQuestions
      ? Math.round(
          (
            correctAnswers /
            totalQuestions
          ) * 100
        )
      : 0


  const totalScore =
    history.reduce(
      (sum, item) =>
        sum +
        Number(
          item.pointsEarned || 0
        ),
      0
    )


  const highestLevel =
    history.length
      ? Math.max(
          ...history.map(
            item =>
              Number(
                item.level
              )
          )
        )
      : 0


  const averageResponseTime =
    totalQuestions
      ? Math.round(
          history.reduce(
            (sum, item) =>
              sum +
              Number(
                item.responseTime || 0
              ),
            0
          ) /
          totalQuestions
        )
      : 0


  // ====================================================
  // DOMAIN ANALYSIS
  // ====================================================

  const domains =
    useMemo(() => {

      const map = {}


      history.forEach(
        item => {

          const domain =
            item.domain ||
            'General'


          if (!map[domain]) {

            map[domain] = {
              total: 0,
              correct: 0
            }

          }


          map[domain].total += 1


          if (
            item.correct
          ) {

            map[domain].correct += 1

          }

        }
      )


      return Object.entries(
        map
      ).map(
        ([domain, data]) => ({

          domain,

          total:
            data.total,

          correct:
            data.correct,

          accuracy:
            Math.round(
              (
                data.correct /
                data.total
              ) * 100
            )

        })
      )

    }, [history])


  // ====================================================
  // LEVEL DATA
  // ====================================================

  const levelData =
    useMemo(() => {

      const map = {}


      history.forEach(
        item => {

          const level =
            Number(
              item.level
            )


          if (!map[level]) {

            map[level] = {
              total: 0,
              correct: 0,
              points: 0
            }

          }


          map[level].total += 1


          if (
            item.correct
          ) {

            map[level].correct += 1

          }


          map[level].points +=
            Number(
              item.pointsEarned || 0
            )

        }
      )


      return Object.entries(
        map
      )
        .map(
          ([level, data]) => ({

            level:
              Number(level),

            total:
              data.total,

            correct:
              data.correct,

            points:
              data.points,

            accuracy:
              Math.round(
                (
                  data.correct /
                  data.total
                ) * 100
              )

          })
        )
        .sort(
          (a, b) =>
            a.level -
            b.level
        )

    }, [history])


  // ====================================================
  // GRAPH SCALE
  // ====================================================

  const maxResponse =
    Math.max(
      ...history.map(
        item =>
          Number(
            item.responseTime || 0
          )
      ),
      1
    )


  const maxScore =
    Math.max(
      ...history.map(
        item =>
          Number(
            item.pointsEarned || 0
          )
      ),
      1
    )


  // ====================================================
  // PDF DOWNLOAD
  // ====================================================

  function downloadPDF() {

    try {

      const doc =
        new jsPDF(
          'p',
          'mm',
          'a4'
        )


      const pageWidth =
        doc.internal.pageSize.getWidth()


      const pageHeight =
        doc.internal.pageSize.getHeight()


      const today =
        new Date()


      const dateText =
        today.toLocaleDateString(
          'en-IN',
          {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }
        )


      // ==================================================
      // HELPER FUNCTIONS
      // ==================================================

      function addFooter() {

        doc.setFontSize(8)

        doc.setTextColor(
          120,
          120,
          120
        )

        doc.text(
          'SmritiSaathi — Cognitive Activity Report',
          15,
          pageHeight - 10
        )

        doc.text(
          `Page ${doc.getNumberOfPages()}`,
          pageWidth - 35,
          pageHeight - 10
        )

      }


      function addTitle(
        title,
        subtitle = ''
      ) {

        doc.setTextColor(
          35,
          70,
          55
        )

        doc.setFont(
          'helvetica',
          'bold'
        )

        doc.setFontSize(20)

        doc.text(
          title,
          15,
          25
        )


        if (subtitle) {

          doc.setFont(
            'helvetica',
            'normal'
          )

          doc.setFontSize(10)

          doc.setTextColor(
            90,
            90,
            90
          )

          doc.text(
            subtitle,
            15,
            32
          )

        }

      }


      function addSectionTitle(
        title,
        y
      ) {

        doc.setFont(
          'helvetica',
          'bold'
        )

        doc.setFontSize(14)

        doc.setTextColor(
          35,
          70,
          55
        )

        doc.text(
          title,
          15,
          y
        )

      }


      // ==================================================
      // PAGE 1 — SUMMARY
      // ==================================================

      // Header band

      doc.setFillColor(
        35,
        70,
        55
      )

      doc.rect(
        0,
        0,
        pageWidth,
        38,
        'F'
      )


      doc.setTextColor(
        255,
        255,
        255
      )

      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(24)

      doc.text(
        'SMRITISAATHI',
        15,
        17
      )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(11)

      doc.text(
        'Cognitive Activity Report',
        15,
        26
      )


      doc.setFontSize(9)

      doc.text(
        `Generated: ${dateText}`,
        15,
        33
      )


      // Overview

      addSectionTitle(
        'Session Overview',
        52
      )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(11)

      doc.setTextColor(
        50,
        50,
        50
      )


      const overviewRows = [

        [
          'Questions completed',
          `${totalQuestions}`
        ],

        [
          'Correct answers',
          `${correctAnswers}`
        ],

        [
          'Incorrect answers',
          `${incorrectAnswers}`
        ],

        [
          'Overall accuracy',
          `${accuracy}%`
        ],

        [
          'Total points',
          `${totalScore}`
        ],

        [
          'Highest level reached',
          `Level ${highestLevel}`
        ],

        [
          'Average response time',
          `${averageResponseTime}s`
        ]

      ]


      let tableY = 60


      overviewRows.forEach(
        ([label, value], index) => {

          const rowY =
            tableY +
            index * 11


          if (
            index % 2 === 0
          ) {

            doc.setFillColor(
              245,
              247,
              246
            )

            doc.rect(
              15,
              rowY - 7,
              180,
              10,
              'F'
            )

          }


          doc.setFont(
            'helvetica',
            'normal'
          )

          doc.setFontSize(10)

          doc.setTextColor(
            70,
            70,
            70
          )

          doc.text(
            label,
            20,
            rowY
          )


          doc.setFont(
            'helvetica',
            'bold'
          )

          doc.setTextColor(
            35,
            70,
            55
          )

          doc.text(
            value,
            150,
            rowY
          )

        }
      )


      // Accuracy section

      addSectionTitle(
        'Answer Accuracy',
        145
      )


      const barX = 20
      const barY = 154
      const barWidth = 170
      const barHeight = 12


      doc.setFillColor(
        235,
        235,
        235
      )

      doc.roundedRect(
        barX,
        barY,
        barWidth,
        barHeight,
        3,
        3,
        'F'
      )


      if (accuracy > 0) {

        doc.setFillColor(
          55,
          120,
          80
        )

        doc.roundedRect(
          barX,
          barY,
          barWidth *
            (accuracy / 100),
          barHeight,
          3,
          3,
          'F'
        )

      }


      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(12)

      doc.setTextColor(
        35,
        70,
        55
      )

      doc.text(
        `${accuracy}%`,
        20,
        176
      )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(9)

      doc.setTextColor(
        80,
        80,
        80
      )

      doc.text(
        `${correctAnswers} correct out of ${totalQuestions} questions`,
        45,
        176
      )


      // ==================================================
      // PAGE 2 — QUESTION PERFORMANCE
      // ==================================================

      doc.addPage()


      addTitle(
        'Question-by-Question Performance',
        `${totalQuestions} questions recorded`
      )


      // Chart area

      const chartX = 20
      const chartY = 55
      const chartWidth = 170
      const chartHeight = 100


      // Background

      doc.setFillColor(
        248,
        248,
        248
      )

      doc.rect(
        chartX,
        chartY,
        chartWidth,
        chartHeight,
        'F'
      )


      // Grid lines

      doc.setDrawColor(
        210,
        210,
        210
      )

      doc.setLineWidth(
        0.3
      )


      for (
        let i = 0;
        i <= 5;
        i++
      ) {

        const y =
          chartY +
          chartHeight -
          (
            i / 5
          ) *
          chartHeight


        doc.line(
          chartX,
          y,
          chartX +
            chartWidth,
          y
        )


        doc.setFontSize(7)

        doc.setTextColor(
          100,
          100,
          100
        )

        doc.text(
          `${Math.round(
            (
              i / 5
            ) * maxScore
          )}`,
          10,
          y + 2
        )

      }


      const columnWidth =
        totalQuestions
          ? chartWidth /
            totalQuestions
          : chartWidth


      history.forEach(
        (item, index) => {

          const points =
            Number(
              item.pointsEarned || 0
            )


          const height =
            Math.max(
              5,
              (
                points /
                maxScore
              ) *
              chartHeight
            )


          const x =
            chartX +
            index *
            columnWidth +
            columnWidth *
            0.2


          const width =
            Math.max(
              3,
              columnWidth *
              0.6
            )


          const y =
            chartY +
            chartHeight -
            height


          if (
            item.correct
          ) {

            doc.setFillColor(
              55,
              120,
              80
            )

          }
          else {

            doc.setFillColor(
              190,
              75,
              75
            )

          }


          doc.rect(
            x,
            y,
            width,
            height,
            'F'
          )


          doc.setFontSize(6)

          doc.setTextColor(
            70,
            70,
            70
          )


          doc.text(
            `Q${index + 1}`,
            x,
            chartY +
              chartHeight +
              8
          )

        }
      )


      doc.setFontSize(9)

      doc.setTextColor(
        70,
        70,
        70
      )


      doc.text(
        'Green = correct',
        20,
        178
      )


      doc.text(
        'Red = incorrect',
        80,
        178
      )


      // ==================================================
      // DIFFICULTY PROGRESSION
      // ==================================================

      addSectionTitle(
        'Difficulty Progression',
        200
      )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(10)

      doc.setTextColor(
        70,
        70,
        70
      )


      const progressionText =
        'The adaptive game increases difficulty after correct answers and lowers difficulty after incorrect answers.'


      const progressionLines =
        doc.splitTextToSize(
          progressionText,
          170
        )


      doc.text(
        progressionLines,
        20,
        209
      )


      let levelY = 225


      levelData.forEach(
        item => {

          if (
            levelY >
            270
          ) {

            return

          }


          doc.setFont(
            'helvetica',
            'bold'
          )

          doc.text(
            `Level ${item.level}`,
            20,
            levelY
          )


          doc.setFont(
            'helvetica',
            'normal'
          )

          doc.text(
            `${item.correct}/${item.total} correct`,
            65,
            levelY
          )


          doc.text(
            `${item.accuracy}%`,
            125,
            levelY
          )


          doc.text(
            `${item.points} points`,
            155,
            levelY
          )


          levelY += 9

        }
      )


      // ==================================================
      // PAGE 3 — RESPONSE TIME & DOMAINS
      // ==================================================

      doc.addPage()


      addTitle(
        'Response Time & Cognitive Areas',
        'Observed game performance'
      )


      // Response time chart

      addSectionTitle(
        'Response Time',
        50
      )


      const responseChartX = 20
      const responseChartY = 60
      const responseChartWidth = 170
      const responseChartHeight = 80


      doc.setFillColor(
        248,
        248,
        248
      )

      doc.rect(
        responseChartX,
        responseChartY,
        responseChartWidth,
        responseChartHeight,
        'F'
      )


      const responseColumnWidth =
        totalQuestions
          ? responseChartWidth /
            totalQuestions
          : responseChartWidth


      history.forEach(
        (item, index) => {

          const seconds =
            Number(
              item.responseTime || 0
            )


          const height =
            Math.max(
              4,
              (
                seconds /
                maxResponse
              ) *
              responseChartHeight
            )


          const x =
            responseChartX +
            index *
            responseColumnWidth +
            responseColumnWidth *
            0.2


          const width =
            Math.max(
              3,
              responseColumnWidth *
              0.6
            )


          const y =
            responseChartY +
            responseChartHeight -
            height


          doc.setFillColor(
            80,
            110,
            150
          )


          doc.rect(
            x,
            y,
            width,
            height,
            'F'
          )


          doc.setFontSize(6)

          doc.setTextColor(
            80,
            80,
            80
          )

          doc.text(
            `Q${index + 1}`,
            x,
            responseChartY +
              responseChartHeight +
              7
          )

        }
      )


      doc.setFontSize(9)

      doc.text(
        `Average response time: ${averageResponseTime} seconds`,
        20,
        158
      )


      // Cognitive domains

      addSectionTitle(
        'Cognitive Area Performance',
        180
      )


      let domainY = 191


      if (
        domains.length === 0
      ) {

        doc.setFont(
          'helvetica',
          'normal'
        )

        doc.setFontSize(10)

        doc.text(
          'No domain data is available yet.',
          20,
          domainY
        )

      }
      else {

        domains.forEach(
          item => {

            doc.setFont(
              'helvetica',
              'bold'
            )

            doc.setFontSize(10)

            doc.setTextColor(
              50,
              50,
              50
            )

            doc.text(
              item.domain,
              20,
              domainY
            )


            doc.setFont(
              'helvetica',
              'normal'
            )

            doc.text(
              `${item.correct}/${item.total} correct`,
              75,
              domainY
            )


            // Progress bar

            doc.setFillColor(
              230,
              230,
              230
            )

            doc.rect(
              115,
              domainY - 6,
              55,
              6,
              'F'
            )


            doc.setFillColor(
              55,
              120,
              80
            )

            doc.rect(
              115,
              domainY - 6,
              55 *
                (
                  item.accuracy /
                  100
                ),
              6,
              'F'
            )


            doc.setFont(
              'helvetica',
              'bold'
            )

            doc.text(
              `${item.accuracy}%`,
              175,
              domainY
            )


            domainY += 14

          }
        )

      }


      // ==================================================
      // PAGE 4 — CAREGIVER SUMMARY
      // ==================================================

      doc.addPage()


      addTitle(
        'Caregiver Summary',
        'A plain-language summary of observed game performance'
      )


      let summaryY = 55


      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(13)

      doc.setTextColor(
        35,
        70,
        55
      )

      doc.text(
        'What went well',
        20,
        summaryY
      )


      summaryY += 10


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(10)

      doc.setTextColor(
        60,
        60,
        60
      )


      let wentWell = ''


      if (
        accuracy >= 80
      ) {

        wentWell =
          `Overall accuracy was ${accuracy}%, indicating that most questions in this session were answered correctly.`

      }
      else if (
        accuracy >= 60
      ) {

        wentWell =
          `Overall accuracy was ${accuracy}%, with ${correctAnswers} of ${totalQuestions} questions answered correctly.`

      }
      else {

        wentWell =
          `The session included ${correctAnswers} correctly answered questions out of ${totalQuestions}.`

      }


      const wentWellLines =
        doc.splitTextToSize(
          wentWell,
          170
        )


      doc.text(
        wentWellLines,
        20,
        summaryY
      )


      summaryY +=
        wentWellLines.length *
        5 +
        15


      // Areas more challenging

      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(13)

      doc.setTextColor(
        35,
        70,
        55
      )

      doc.text(
        'Areas that were more challenging',
        20,
        summaryY
      )


      summaryY += 10


      const challengingDomains =
        domains
          .filter(
            item =>
              item.accuracy <
              70
          )


      let challengeText


      if (
        challengingDomains.length
      ) {

        challengeText =
          `The following areas had lower accuracy during this session: ${
            challengingDomains
              .map(
                item =>
                  `${item.domain} (${item.accuracy}%)`
              )
              .join(', ')
          }.`

      }
      else {

        challengeText =
          'No particular cognitive area showed a consistently low accuracy in the available session data.'

      }


      const challengeLines =
        doc.splitTextToSize(
          challengeText,
          170
        )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(10)

      doc.setTextColor(
        60,
        60,
        60
      )

      doc.text(
        challengeLines,
        20,
        summaryY
      )


      summaryY +=
        challengeLines.length *
        5 +
        15


      // Difficulty progression

      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(13)

      doc.setTextColor(
        35,
        70,
        55
      )

      doc.text(
        'Difficulty progression',
        20,
        summaryY
      )


      summaryY += 10


      const difficultyText =
        `The highest difficulty level reached in this session was Level ${highestLevel}. The game is designed to increase difficulty after correct answers and reduce it after incorrect answers.`


      const difficultyLines =
        doc.splitTextToSize(
          difficultyText,
          170
        )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(10)

      doc.setTextColor(
        60,
        60,
        60
      )

      doc.text(
        difficultyLines,
        20,
        summaryY
      )


      summaryY +=
        difficultyLines.length *
        5 +
        15


      // Session summary

      doc.setFont(
        'helvetica',
        'bold'
      )

      doc.setFontSize(13)

      doc.setTextColor(
        35,
        70,
        55
      )

      doc.text(
        'Session summary',
        20,
        summaryY
      )


      summaryY += 10


      const sessionText =
        `This session contained ${totalQuestions} questions. The participant answered ${correctAnswers} correctly and ${incorrectAnswers} incorrectly, with an overall accuracy of ${accuracy}%. The total score was ${totalScore} points and the average response time was ${averageResponseTime} seconds.`


      const sessionLines =
        doc.splitTextToSize(
          sessionText,
          170
        )


      doc.setFont(
        'helvetica',
        'normal'
      )

      doc.setFontSize(10)

      doc.setTextColor(
        60,
        60,
        60
      )

      doc.text(
        sessionLines,
        20,
        summaryY
      )


      // Disclaimer

      const disclaimer =
        'This report describes observed performance during memory-game activities. It is not a medical diagnosis or clinical assessment.'


      const disclaimerLines =
        doc.splitTextToSize(
          disclaimer,
          165
        )


      doc.setFont(
        'helvetica',
        'italic'
      )

      doc.setFontSize(8)

      doc.setTextColor(
        100,
        100,
        100
      )

      doc.text(
        disclaimerLines,
        20,
        pageHeight - 28
      )


      // ==================================================
      // FOOTERS
      // ==================================================

      const pageCount =
        doc.getNumberOfPages()


      for (
        let i = 1;
        i <= pageCount;
        i++
      ) {

        doc.setPage(i)

        addFooter()

      }


      // ==================================================
      // SAVE
      // ==================================================

      const filename =
        `SmritiSaathi-Report-${
          today
            .toISOString()
            .slice(0, 10)
        }.pdf`


      doc.save(
        filename
      )

    }

    catch (error) {

      console.error(
        'PDF generation failed:',
        error
      )


      alert(
        'Unable to download the report. Please try again.'
      )

    }

  }


  // ====================================================
  // EMPTY STATE
  // ====================================================

  if (
    !history.length
  ) {

    return (

      <div className="main">
<button
  type="button"
  className="back-button"
  onClick={() => {
    if (typeof onBack === 'function') {
      onBack()
    }
  }}
>
  ← Admin Dashboard
</button>


        <div className="progress-card report-empty">

          <div className="report-empty-icon">
            📊
          </div>


          <h2>
            No Memory Data Yet
          </h2>


          <p>
            Complete a memory challenge
            to see your performance report.
          </p>

        </div>

      </div>

    )

  }


  // ====================================================
  // PAGE
  // ====================================================

  return (

    <div className="main reports-page">

      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="game-topbar">

        <button
  type="button"
  className="back-button"
  onClick={() => {
    if (typeof onBack === 'function') {
      onBack()
    }
  }}
>
  ← Admin Dashboard
</button>


        <span>
          Caregiver Memory Report
        </span>

      </div>


      <div className="report-header">

        <div className="report-header-icon">
          🧠
        </div>


        <div>

          <h1>
            Memory Performance
          </h1>


          <p>
            A summary of observed
            memory-game performance.
          </p>

        </div>

      </div>


      {/* ==================================================
          DOWNLOAD BUTTON
      ================================================== */}

      <div
        className="progress-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap'
        }}
      >

        <div>

          <h2
            style={{
              margin: 0
            }}
          >
            📄 Caregiver Report
          </h2>


          <p
            style={{
              marginBottom: 0
            }}
          >
            Download the complete performance
            report as a PDF.
          </p>

        </div>


        <button
          type="button"
          className="play-button"
          onClick={downloadPDF}
        >
          📥 Download PDF Report
        </button>

      </div>


      {/* ==================================================
          SUMMARY CARDS
      ================================================== */}

      <div className="report-stat-grid">

        <div className="report-stat-card">

          <span className="report-stat-icon">
            🎯
          </span>


          <strong>
            {accuracy}%
          </strong>


          <small>
            Overall accuracy
          </small>

        </div>


        <div className="report-stat-card">

          <span className="report-stat-icon">
            ⭐
          </span>


          <strong>
            {totalScore}
          </strong>


          <small>
            Total points
          </small>

        </div>


        <div className="report-stat-card">

          <span className="report-stat-icon">
            🏆
          </span>


          <strong>
            Level {highestLevel}
          </strong>


          <small>
            Highest level reached
          </small>

        </div>


        <div className="report-stat-card">

          <span className="report-stat-icon">
            ⏱️
          </span>


          <strong>
            {averageResponseTime}s
          </strong>


          <small>
            Average response time
          </small>

        </div>

      </div>


      {/* ==================================================
          CORRECT / INCORRECT
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            🎯 Answer Accuracy
          </h2>


          <span>
            {correctAnswers} correct
            {' · '}
            {incorrectAnswers} incorrect
          </span>

        </div>


        <div className="accuracy-bar">

          <div
            className="accuracy-bar-correct"
            style={{
              width:
                `${accuracy}%`
            }}
          />

        </div>


        <div className="accuracy-labels">

          <span>
            ✓ Correct {accuracy}%
          </span>


          <span>
            ✗ Incorrect {100 - accuracy}%
          </span>

        </div>

      </div>


      {/* ==================================================
          QUESTION PERFORMANCE GRAPH
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            📈 Question-by-Question Performance
          </h2>


          <span>
            {totalQuestions} questions
          </span>

        </div>


        <div className="question-graph">

          {history.map(
            (item, index) => {

              const height =
                Math.max(
                  15,
                  (
                    Number(
                      item.pointsEarned || 0
                    ) /
                    maxScore
                  ) * 100
                )


              return (

                <div
                  className="question-column"
                  key={index}
                >

                  <div
                    className={
                      item.correct
                        ? 'graph-bar graph-correct'
                        : 'graph-bar graph-wrong'
                    }

                    style={{
                      height:
                        `${height}%`
                    }}
                  >

                    <span>
                      {item.pointsEarned}
                    </span>

                  </div>


                  <small>
                    Q{index + 1}
                  </small>

                </div>

              )

            }
          )}

        </div>


        <div className="graph-legend">

          <span>
            🟢 Correct
          </span>


          <span>
            🔴 Incorrect
          </span>

        </div>

      </div>


      {/* ==================================================
          DIFFICULTY PROGRESSION
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            📊 Difficulty Progression
          </h2>


          <span>
            Adaptive performance
          </span>

        </div>


        <div className="difficulty-chart">

          {history.map(
            (item, index) => {

              const height =
                Math.max(
                  10,
                  (
                    Number(
                      item.level
                    ) / 8
                  ) * 100
                )


              return (

                <div
                  className="difficulty-column"
                  key={index}
                >

                  <div
                    className={
                      item.correct
                        ? 'difficulty-bar'
                        : 'difficulty-bar difficulty-bar-wrong'
                    }

                    style={{
                      height:
                        `${height}%`
                    }}
                  />


                  <small>
                    {item.level}
                  </small>


                  <span>
                    Q{index + 1}
                  </span>

                </div>

              )

            }
          )}

        </div>


        <p className="chart-description">

          The game increases difficulty
          after correct answers and lowers
          difficulty after incorrect answers.

        </p>

      </div>


      {/* ==================================================
          RESPONSE TIME GRAPH
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            ⏱️ Response Time
          </h2>


          <span>
            Average {averageResponseTime}s
          </span>

        </div>


        <div className="response-chart">

          {history.map(
            (item, index) => {

              const seconds =
                Number(
                  item.responseTime || 0
                )


              const height =
                Math.max(
                  10,
                  (
                    seconds /
                    maxResponse
                  ) * 100
                )


              return (

                <div
                  className="response-column"
                  key={index}
                >

                  <div
                    className="response-bar"
                    style={{
                      height:
                        `${height}%`
                    }}
                  >

                    <span>
                      {seconds}s
                    </span>

                  </div>


                  <small>
                    Q{index + 1}
                  </small>

                </div>

              )

            }
          )}

        </div>

      </div>


      {/* ==================================================
          COGNITIVE DOMAIN
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            🧩 Cognitive Area Performance
          </h2>


          <span>
            Observed during games
          </span>

        </div>


        <div className="domain-report">

          {domains.map(
            item => (

              <div
                className="domain-row"
                key={item.domain}
              >

                <div className="domain-name">

                  <strong>
                    {item.domain}
                  </strong>


                  <small>
                    {item.correct}
                    {' / '}
                    {item.total}
                    {' correct'}
                  </small>

                </div>


                <div className="domain-progress">

                  <div
                    className="domain-progress-fill"
                    style={{
                      width:
                        `${item.accuracy}%`
                    }}
                  />

                </div>


                <strong>
                  {item.accuracy}%
                </strong>

              </div>

            )
          )}

        </div>

      </div>


      {/* ==================================================
          SESSION INFORMATION
      ================================================== */}

      <div className="progress-card">

        <div className="report-section-title">

          <h2>
            📋 Session Summary
          </h2>

        </div>


        <div className="report-summary-list">

          <div>

            <span>
              Questions completed
            </span>


            <strong>
              {totalQuestions}
            </strong>

          </div>


          <div>

            <span>
              Correct answers
            </span>


            <strong>
              {correctAnswers}
            </strong>

          </div>


          <div>

            <span>
              Incorrect answers
            </span>


            <strong>
              {incorrectAnswers}
            </strong>

          </div>


          <div>

            <span>
              Highest difficulty
            </span>


            <strong>
              Level {highestLevel}
            </strong>

          </div>


          <div>

            <span>
              Average response time
            </span>


            <strong>
              {averageResponseTime}s
            </strong>

          </div>

        </div>

      </div>


      {/* ==================================================
          DISCLAIMER
      ================================================== */}

      <div className="report-disclaimer">

        <span>
          ℹ️
        </span>


        <p>
          This report describes observed
          performance during memory-game
          activities. It is not a medical
          diagnosis or clinical assessment.
        </p>

      </div>

    </div>

  )

}


export default Reports