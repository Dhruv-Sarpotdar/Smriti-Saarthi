import { useState } from 'react'
import { getFamily } from './familyData'
import './Family.css'


function Family({
  onHome,
  onFamilyMemory
}) {

  const [family] =
    useState(getFamily)

  const [selectedMember, setSelectedMember] =
    useState(null)


  // ========================================
  // FIND FAMILY MEMBER
  // ========================================

  function getMember(id) {

    return family.find(
      member =>
        member.id === id
    )

  }


  function getMembers(ids = []) {

    return ids
      .map(id => getMember(id))
      .filter(Boolean)

  }


  // ========================================
  // RENDER TREE MEMBER
  // ========================================

  function renderTreeMember(
    member,
    isYou = false
  ) {

    if (!member) {
      return null
    }


    return (

      <button
        type="button"
        key={member.id}
        className={
          isYou
            ? 'family-tree-member family-tree-you'
            : 'family-tree-member'
        }
        onClick={() =>
          setSelectedMember(member)
        }
      >

        <div className="family-tree-photo">

          {member.photo &&
          (
            member.photo.startsWith('data:image') ||
            member.photo.startsWith('http')
          ) ? (

            <img
              src={member.photo}
              alt={member.name}
            />

          ) : (

            member.photo || '👤'

          )}

        </div>


        <strong>

          {member.name}

        </strong>


        <span>

          {member.relationship}

        </span>

      </button>

    )

  }


  // ========================================
  // PERSON DETAILS
  // ========================================

  if (selectedMember) {

    return (

      <div className="main family-page">

        <button
          type="button"
          className="back-button"
          onClick={() =>
            setSelectedMember(null)
          }
        >
          ← My Family
        </button>


        {/* PERSON HEADER */}

        <section className="family-person-hero">

          <div className="family-person-photo">

            {selectedMember.photo &&
            (
              selectedMember.photo.startsWith('data:image') ||
              selectedMember.photo.startsWith('http')
            ) ? (

              <img
                src={selectedMember.photo}
                alt={selectedMember.name}
              />

            ) : (

              selectedMember.photo || '👤'

            )}

          </div>


          <p className="family-person-label">

            FAMILY MEMBER

          </p>


          <h2>

            {selectedMember.name}

          </h2>


          <p className="family-person-relation">

            {selectedMember.relationship}

          </p>

        </section>


        {/* ABOUT */}

        <section className="family-info-card">

          <h3>

            👤 About {selectedMember.name}

          </h3>


          <p className="family-description">

            {selectedMember.details}

          </p>


          <div className="family-info-row">

            <span>
              🎓 Studies
            </span>

            <strong>
              {selectedMember.studies}
            </strong>

          </div>


          <div className="family-info-row">

            <span>
              💼 Occupation
            </span>

            <strong>
              {selectedMember.occupation}
            </strong>

          </div>

        </section>


        {/* LIKES */}

        <section className="family-info-card">

          <h3>
            ❤️ Likes
          </h3>


          <div className="family-tag-list">

            <span className="family-tag like-tag">

              ❤️ {selectedMember.likes}

            </span>

          </div>

        </section>


        {/* DISLIKES */}

        <section className="family-info-card">

          <h3>
            🚫 Dislikes
          </h3>


          <div className="family-tag-list">

            <span className="family-tag dislike-tag">

              🚫 {selectedMember.dislikes}

            </span>

          </div>

        </section>


        {/* MEMORY MESSAGE */}

        <section className="family-memory-prompt">

          <span>
            🧠
          </span>


          <div>

            <strong>
              Take a moment to remember
            </strong>


            <p>

              Look at {selectedMember.name}'s
              information and take your time.

            </p>

          </div>

        </section>


        {/* MEMORY GAME */}

        <button
          type="button"
          className="play-button"
          onClick={onFamilyMemory}
        >
          🧠 Remember My Family
        </button>

      </div>

    )

  }


  // ========================================
  // FAMILY MEMBERS
  // ========================================

  const kamla =
    getMember(1)


  const father =
    getMember(2)


  const mother =
    getMember(3)


  const grandfather =
    getMember(8)


  const grandmother =
    getMember(9)


  const children =
    getMembers(
      kamla?.children || []
    )


  // ========================================
  // GRANDCHILDREN
  // ========================================

  const grandchildren =
    children.flatMap(
      child =>
        getMembers(
          child.children || []
        )
    )


  // ========================================
  // FAMILY TREE
  // ========================================

  return (

    <div className="main family-page">


      {/* BACK */}

      <button
        type="button"
        className="back-button"
        onClick={onHome}
      >
        ← Home
      </button>


      {/* HEADER */}

      <div className="family-header">

        <div className="family-header-icon">

          👨‍👩‍👧

        </div>


        <h2>

          My Family

        </h2>


        <p>

          Your family, starting with you.
          Tap someone to learn more.

        </p>

      </div>


      {/* ====================================
          FAMILY TREE
      ==================================== */}

      <section className="family-tree-card">


        <div className="family-tree-title">

          <span>
            🌳
          </span>

          <h3>
            Family Tree
          </h3>

        </div>


        <p className="family-tree-subtitle">

          People who are part of your family

        </p>


        {/* ==================================
            GRANDPARENTS
        ================================== */}

        {(grandfather || grandmother) && (

          <>

            <div className="family-tree-generation family-tree-grandparents">

              {renderTreeMember(
                grandfather
              )}

              {renderTreeMember(
                grandmother
              )}

            </div>


            <div className="family-tree-line">

              ↓

            </div>

          </>

        )}


        {/* ==================================
            PARENTS
        ================================== */}

        {(father || mother) && (

          <>

            <div className="family-tree-generation family-tree-parents">

              {renderTreeMember(
                father
              )}

              {renderTreeMember(
                mother
              )}

            </div>


            <div className="family-tree-line">

              ↓

            </div>

          </>

        )}


        {/* ==================================
            YOU
        ================================== */}

        <div className="family-tree-generation family-tree-current">

          {renderTreeMember(
            kamla,
            true
          )}

        </div>


        <div className="family-tree-you-label">

          <span>
            💚
          </span>

          <strong>
            This is you
          </strong>

        </div>


        {/* ==================================
            CHILDREN
        ================================== */}

        {children.length > 0 && (

          <>

            <div className="family-tree-line">

              ↓

            </div>


            <div className="family-tree-generation family-tree-children-row">

              {children.map(
                child =>
                  renderTreeMember(child)
              )}

            </div>

          </>

        )}


        {/* ==================================
            GRANDCHILDREN
        ================================== */}

        {grandchildren.length > 0 && (

          <>

            <div className="family-tree-line">

              ↓

            </div>


            <div className="family-tree-generation family-tree-grandchildren">

              {grandchildren.map(
                child =>
                  renderTreeMember(child)
              )}

            </div>

          </>

        )}

      </section>


      {/* ====================================
          MEMORY GAME
      ==================================== */}

      <section className="family-game-card">

        <div className="family-game-icon">

          🧠

        </div>


        <div>

          <h3>

            Remember Your Family

          </h3>


          <p>

            A simple activity to help you
            recognise and remember people
            in your family.

          </p>

        </div>


        <button
          type="button"
          className="play-button"
          onClick={onFamilyMemory}
        >

          Start

        </button>

      </section>


      {/* ====================================
          HELP
      ==================================== */}

      <div className="family-help">

        <span>
          💡
        </span>


        <p>

          Take your time. You can tap any
          person whenever you want to see
          their information.

        </p>

      </div>


    </div>

  )

}


export default Family