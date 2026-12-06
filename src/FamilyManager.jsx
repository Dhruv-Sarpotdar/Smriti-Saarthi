import { useState } from 'react'
import {
  getFamily,
  saveFamily
} from './familyData'


function FamilyManager({ onBack }) {

  const [family, setFamily] =
    useState(() => getFamily())


  const [editingId, setEditingId] =
    useState(null)


  const [message, setMessage] =
    useState('')


  const [form, setForm] =
    useState({
      name: '',
      relationship: '',
      photo: '',
      likes: '',
      dislikes: '',
      studies: '',
      occupation: '',
      details: '',
      parentId: ''
    })


  // ========================================
  // UPDATE FORM
  // ========================================

  function updateField(
    field,
    value
  ) {

    setForm(previous => ({
      ...previous,
      [field]: value
    }))

  }



  // ========================================
  // PHOTO UPLOAD
  // ========================================

  function handlePhotoUpload(event) {

    const file =
      event.target.files?.[0]

    if (!file) {
      return
    }

    if (!file.type.startsWith('image/')) {

      setMessage(
        'Please choose an image file.'
      )

      return
    }

    if (file.size > 5 * 1024 * 1024) {

      setMessage(
        'Please choose an image smaller than 5 MB.'
      )

      return
    }

    const reader =
      new FileReader()

    reader.onload = uploadEvent => {

      const image =
        new Image()

      image.onload = () => {

        const MAX_SIZE = 800

        let width =
          image.width

        let height =
          image.height

        if (width > height) {

          if (width > MAX_SIZE) {

            height =
              Math.round(
                height *
                (MAX_SIZE / width)
              )

            width =
              MAX_SIZE
          }

        } else {

          if (height > MAX_SIZE) {

            width =
              Math.round(
                width *
                (MAX_SIZE / height)
              )

            height =
              MAX_SIZE
          }
        }

        const canvas =
          document.createElement('canvas')

        canvas.width =
          width

        canvas.height =
          height

        const context =
          canvas.getContext('2d')

        context.drawImage(
          image,
          0,
          0,
          width,
          height
        )

        const compressedPhoto =
          canvas.toDataURL(
            'image/jpeg',
            0.78
          )

        updateField(
          'photo',
          compressedPhoto
        )

        setMessage('')
      }

      image.src =
        uploadEvent.target.result
    }

    reader.readAsDataURL(file)

    event.target.value = ''
  }


  // ========================================
  // RESET FORM
  // ========================================

  function resetForm() {

    setForm({
      name: '',
      relationship: '',
      photo: '',
      likes: '',
      dislikes: '',
      studies: '',
      occupation: '',
      details: '',
      parentId: ''
    })

    setEditingId(null)

  }


  // ========================================
  // SAVE FAMILY
  // ========================================

  function saveFamilyData(
    updatedFamily
  ) {

    setFamily(
      updatedFamily
    )

    saveFamily(
      updatedFamily
    )

  }


  // ========================================
  // ADD / UPDATE MEMBER
  // ========================================

  function handleSave() {

    if (
      !form.name.trim()
    ) {

      setMessage(
        'Please enter the family member\'s name.'
      )

      return

    }


    if (
      !form.relationship.trim()
    ) {

      setMessage(
        'Please enter their relationship.'
      )

      return

    }


    const memberData = {

      name:
        form.name.trim(),

      relationship:
        form.relationship.trim(),

      photo:
        form.photo || '👤',

      likes:
        form.likes.trim(),

      dislikes:
        form.dislikes.trim(),

      studies:
        form.studies.trim(),

      occupation:
        form.occupation.trim(),

      details:
        form.details.trim(),

      parentId:
        form.parentId === ''
          ? null
          : Number(form.parentId)

    }


    // ====================================
    // UPDATE
    // ====================================

    if (
      editingId !== null
    ) {

      const updatedFamily =
        family.map(
          member => {

            if (
              member.id ===
              editingId
            ) {

              return {

                ...member,

                ...memberData,

                id:
                  member.id

              }

            }


            return member

          }
        )


      saveFamilyData(
        updatedFamily
      )


      setMessage(
        'Family member updated successfully.'
      )


      resetForm()

      return

    }


    // ====================================
    // ADD
    // ====================================

    const newMember = {

      id:
        Date.now(),

      ...memberData

    }


    const updatedFamily = [

      ...family,

      newMember

    ]


    saveFamilyData(
      updatedFamily
    )


    setMessage(
      'New family member added successfully.'
    )


    resetForm()

  }


  // ========================================
  // EDIT MEMBER
  // ========================================

  function editMember(
    member
  ) {

    setEditingId(
      member.id
    )


    setForm({

      name:
        member.name || '',

      relationship:
        member.relationship || '',

      photo:
        member.photo || '',

      likes:
        member.likes || '',

      dislikes:
        member.dislikes || '',

      studies:
        member.studies || '',

      occupation:
        member.occupation || '',

      details:
        member.details || '',

      parentId:
        member.parentId === null ||
        member.parentId === undefined
          ? ''
          : String(member.parentId)

    })


    setMessage('')


    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }


  // ========================================
  // DELETE MEMBER
  // ========================================

  function deleteMember(
    id
  ) {

    const member =
      family.find(
        item =>
          item.id === id
      )


    const confirmed =
      window.confirm(
        `Delete ${member?.name || 'this family member'}?`
      )


    if (!confirmed) {
      return
    }


    // ------------------------------------
    // Remove member
    // ------------------------------------

    let updatedFamily =
      family.filter(
        item =>
          item.id !== id
      )


    // ------------------------------------
    // Remove broken parent references
    // ------------------------------------

    updatedFamily =
      updatedFamily.map(
        item => {

          if (
            item.parentId === id
          ) {

            return {
              ...item,
              parentId: null
            }

          }

          return item

        }
      )


    saveFamilyData(
      updatedFamily
    )


    if (
      editingId === id
    ) {

      resetForm()

    }


    setMessage(
      'Family member deleted.'
    )

  }


  // ========================================
  // RENDER
  // ========================================

  return (

<div className="main family-manager-page admin-family-manager">

      {/* HEADER */}

      <div className="family-manager-topbar">

  <button
    type="button"
    className="back-button"
    onClick={onBack}
  >
    ← Admin
  </button>

  <span>
    Family Manager
  </span>

</div>


      {/* TITLE */}

      <div className="family-manager-header">

        <div className="family-manager-header-icon">
          👨‍👩‍👧‍👦
        </div>


        <h2>
          Family Manager
        </h2>


        <p>
          Add and manage family information.
        </p>

      </div>


      {/* MESSAGE */}

      {message && (

        <div className="family-manager-message">
          ✓ {message}
        </div>

      )}


      {/* FORM */}

     <section className="family-manager-card family-manager-form-card">

        <div className="family-manager-form-header">

          <h3>
            {editingId !== null
              ? 'Edit Family Member'
              : 'Add Family Member'
            }
          </h3>


          <p>
            This information helps SmritiSaathi
            create personalised memory activities.
          </p>

        </div>


        {/* FAMILY PHOTO */}

        <label>
          Family Member Photo
        </label>


        <div className="family-photo-upload">

          <div className="family-photo-preview">

            {form.photo &&
            (
              form.photo.startsWith('data:image') ||
              form.photo.startsWith('http')
            ) ? (

              <img
                src={form.photo}
                alt="Family member preview"
              />

            ) : (

              <div className="family-photo-placeholder">

                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="8"
                    r="3.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />

                  <path
                    d="M5.5 19c.8-3.1 3-5 6.5-5s5.7 1.9 6.5 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>

              </div>

            )}

          </div>


          <div className="family-photo-upload-content">

            <strong>
              Add a photo
            </strong>

            <p>
              Use a clear photo that makes this person easy to recognise.
            </p>

            <label
              htmlFor="family-photo-upload"
              className="family-photo-upload-button"
            >

              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 16V4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                <path
                  d="M7 9l5-5 5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>

              {form.photo
                ? 'Change Photo'
                : 'Choose Photo'
              }

            </label>

            <input
              id="family-photo-upload"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="family-photo-hidden-input"
            />

            {form.photo && (
              <button
                type="button"
                className="family-photo-remove"
                onClick={() =>
                  updateField(
                    'photo',
                    ''
                  )
                }
              >
                Remove photo
              </button>
            )}

          </div>

        </div>


        <p className="family-photo-help">
          JPG, PNG or other image formats · Max 5 MB
        </p>


        {/* NAME */}

        <label>
          Name *
        </label>


        <input
          type="text"
          value={form.name}
          onChange={event =>
            updateField(
              'name',
              event.target.value
            )
          }
          placeholder="e.g. Rajesh"
        />


        {/* RELATIONSHIP */}

        <label>
          Relationship *
        </label>


        <input
          type="text"
          value={form.relationship}
          onChange={event =>
            updateField(
              'relationship',
              event.target.value
            )
          }
          placeholder="e.g. Son"
        />


        {/* FAMILY CONNECTION */}

        <label>
          Family Connection
        </label>


        <select
          value={form.parentId}
          onChange={event =>
            updateField(
              'parentId',
              event.target.value
            )
          }
        >

          <option value="">
            No parent / Top level
          </option>


          {family

            .filter(
              member =>
                member.id !==
                editingId
            )

            .map(
              member => (

                <option
                  key={member.id}
                  value={member.id}
                >

                  {member.name}
                  {' — '}
                  {member.relationship}

                </option>

              )
            )}

        </select>


        {/* LIKES */}

        <label>
          ❤️ Likes
        </label>


        <input
          type="text"
          value={form.likes}
          onChange={event =>
            updateField(
              'likes',
              event.target.value
            )
          }
          placeholder="e.g. Cricket, gardening"
        />


        {/* DISLIKES */}

        <label>
          🚫 Dislikes
        </label>


        <input
          type="text"
          value={form.dislikes}
          onChange={event =>
            updateField(
              'dislikes',
              event.target.value
            )
          }
          placeholder="e.g. Very spicy food"
        />


        {/* STUDIES */}

        <label>
          🎓 Studies
        </label>


        <input
          type="text"
          value={form.studies}
          onChange={event =>
            updateField(
              'studies',
              event.target.value
            )
          }
          placeholder="e.g. Engineering"
        />


        {/* OCCUPATION */}

        <label>
          💼 Occupation
        </label>


        <input
          type="text"
          value={form.occupation}
          onChange={event =>
            updateField(
              'occupation',
              event.target.value
            )
          }
          placeholder="e.g. Software Engineer"
        />


        {/* DETAILS */}

        <label>
          ℹ️ About
        </label>


        <textarea
          value={form.details}
          onChange={event =>
            updateField(
              'details',
              event.target.value
            )
          }
          placeholder="A short description about this person..."
          rows="4"
        />


        {/* SAVE */}

        <button
          type="button"
          className="play-button"
          onClick={handleSave}
        >

          {editingId !== null
            ? '✓ Update Member'
            : '+ Add Family Member'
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

      </section>


      {/* EXISTING FAMILY */}

      <section className="family-manager-list">

        <div className="family-manager-list-header">

          <h3>
            Family Members
          </h3>


          <span>
            {family.length}
          </span>

        </div>


        {family.length === 0 ? (

          <div className="family-manager-empty">

            <span>
              👨‍👩‍👧
            </span>


            <p>
              No family members added yet.
            </p>

          </div>

        ) : (

          family.map(
            member => (

              <div
  key={member.id}
  className="family-manager-member family-member-row"
>

                <div className="family-manager-photo">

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


                <div className="family-manager-info">

                  <strong>
                    {member.name}
                  </strong>


                  <span>
                    {member.relationship}
                  </span>


                  {member.occupation && (

                    <small>
                      {member.occupation}
                    </small>

                  )}

                </div>


                <div className="family-manager-actions">

                  <button
                    type="button"
                    onClick={() =>
                      editMember(
                        member
                      )
                    }
                  >
                    ✏️
                  </button>


                  <button
                    type="button"
                    onClick={() =>
                      deleteMember(
                        member.id
                      )
                    }
                  >
                    🗑️
                  </button>

                </div>

              </div>

            )
          )

        )}

      </section>


      {/* NOTE */}

      <div className="admin-safety-note">

        <span>
          💡
        </span>


        <p>
          Changes are saved automatically and
          will appear in the patient's Family
          section and memory activities.
        </p>

      </div>

    </div>

  )

}


export default FamilyManager