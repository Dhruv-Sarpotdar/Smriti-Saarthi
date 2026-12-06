import { useState } from 'react'
import {
  UserRound,
  Building2,
  Phone,
  MapPin,
  Clock3,
  Info,
  LockKeyhole,
  Pencil,
  Upload,
  Trash2
} from 'lucide-react'


const defaultDoctor = {
  name: 'Dr. Anil Sharma',
  specialty: 'Neurologist',
  clinic: 'Sharma Neuro Care',
  phone: '+91 98765 43210',
  address: '123 MG Road, Pune, Maharashtra',
  availability: 'Monday – Saturday, 10:00 AM – 5:00 PM',
  photo: ''
}


function getDoctorDetails() {

  const saved =
    localStorage.getItem('doctorDetails')

  if (!saved) {
    return defaultDoctor
  }

  try {

    const parsed = JSON.parse(saved)

    return {
      ...defaultDoctor,
      ...parsed
    }

  } catch {

    return defaultDoctor

  }

}


function DoctorDetails({
  onBack,
  isAdmin = false
}) {

  const [doctor, setDoctor] =
    useState(getDoctorDetails)

  const [editing, setEditing] =
    useState(false)

  const [saved, setSaved] =
    useState(false)


  // ========================================
  // EDIT FIELD
  // ========================================

  function updateField(field, value) {

    setDoctor(previous => ({
      ...previous,
      [field]: value
    }))

    setSaved(false)

  }


  // ========================================
  // PHOTO UPLOAD
  // ========================================

  function handlePhotoUpload(event) {

    const file =
      event.target.files?.[0]

    if (!file) return


    // Only allow images

    if (!file.type.startsWith('image/')) {

      alert('Please select an image file.')

      return

    }


    // Keep uploaded image size reasonable

    if (file.size > 5 * 1024 * 1024) {

      alert(
        'Please choose an image smaller than 5 MB.'
      )

      return

    }


    const reader =
      new FileReader()


    reader.onload = () => {

      setDoctor(previous => ({
        ...previous,
        photo: reader.result
      }))

      setSaved(false)

    }


    reader.readAsDataURL(file)

  }


  // ========================================
  // REMOVE PHOTO
  // ========================================

  function removePhoto() {

    setDoctor(previous => ({
      ...previous,
      photo: ''
    }))

    setSaved(false)

  }


  // ========================================
  // SAVE
  // ========================================

  function saveDoctorDetails() {

    localStorage.setItem(
      'doctorDetails',
      JSON.stringify(doctor)
    )

    setEditing(false)

    setSaved(true)

  }


  // ========================================
  // CANCEL
  // ========================================

  function cancelEditing() {

    setDoctor(
      getDoctorDetails()
    )

    setEditing(false)

    setSaved(false)

  }


  // ========================================
  // PATIENT VIEW
  // ========================================

  if (!isAdmin) {

    return (

      <div className="main doctor-page">


        {/* HEADER */}

        <div className="doctor-page-header">

          <button
            type="button"
            className="back-button"
            onClick={onBack}
          >
            ← Back
          </button>

        </div>


        {/* DOCTOR HERO */}

        <section className="doctor-hero">

          <div className="doctor-avatar">

            {doctor.photo ? (

              <img
                src={doctor.photo}
                alt={doctor.name || 'Doctor'}
                className="doctor-photo"
              />

            ) : (

              <UserRound
                size={54}
                strokeWidth={1.7}
              />

            )}

          </div>


          <p className="doctor-label">
            YOUR DOCTOR
          </p>


          <h2>
            {doctor.name}
          </h2>


          <p className="doctor-specialty">
            {doctor.specialty}
          </p>

        </section>


        {/* DETAILS */}

        <section className="doctor-info-card">


          {/* CLINIC */}

          <div className="doctor-info-row">

            <div className="doctor-info-icon">

              <Building2
                size={23}
                strokeWidth={1.8}
              />

            </div>


            <div>

              <span>
                Clinic / Hospital
              </span>

              <strong>
                {doctor.clinic}
              </strong>

            </div>

          </div>


          {/* PHONE */}

          <div className="doctor-info-row">

            <div className="doctor-info-icon">

              <Phone
                size={23}
                strokeWidth={1.8}
              />

            </div>


            <div>

              <span>
                Contact Number
              </span>

              <strong>
                {doctor.phone}
              </strong>

            </div>

          </div>


          {/* ADDRESS */}

          <div className="doctor-info-row">

            <div className="doctor-info-icon">

              <MapPin
                size={23}
                strokeWidth={1.8}
              />

            </div>


            <div>

              <span>
                Office Address
              </span>

              <strong>
                {doctor.address}
              </strong>

            </div>

          </div>


          {/* AVAILABILITY */}

          <div className="doctor-info-row">

            <div className="doctor-info-icon">

              <Clock3
                size={23}
                strokeWidth={1.8}
              />

            </div>


            <div>

              <span>
                Availability
              </span>

              <strong>
                {doctor.availability}
              </strong>

            </div>

          </div>


        </section>


        {/* IMPORTANT NOTE */}

        <section className="doctor-note">

          <Info
            size={21}
            strokeWidth={1.8}
          />

          <p>
            Your doctor's contact number is
            provided above. You can call the
            number when you need to speak with
            your doctor.
          </p>

        </section>


      </div>

    )

  }


  // ========================================
  // ADMIN VIEW
  // ========================================

  return (

    <div className="main doctor-page">


      {/* HEADER */}

      <div className="admin-page-header">

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Admin Dashboard
        </button>


        <div>

          <p className="admin-label">
            ADMINISTRATION
          </p>


          <h2>
            <UserRound
              size={28}
              strokeWidth={1.8}
            />

            Doctor Details
          </h2>

        </div>

      </div>


      {/* SAVED MESSAGE */}

      {saved && (

        <div className="doctor-saved-message">

          Doctor details saved successfully.

        </div>

      )}


      {/* DOCTOR PREVIEW */}

      <section className="doctor-admin-card">


        <div className="doctor-admin-avatar">

          {doctor.photo ? (

            <img
              src={doctor.photo}
              alt={doctor.name || 'Doctor'}
              className="doctor-admin-photo"
            />

          ) : (

            <UserRound
              size={42}
              strokeWidth={1.7}
            />

          )}

        </div>


        <div>

          <strong>
            {doctor.name || 'Doctor name'}
          </strong>

          <span>
            {doctor.specialty ||
              'Specialty not added'}
          </span>

        </div>


      </section>


      {/* DETAILS FORM */}

      <section className="doctor-form-card">


        <div className="doctor-form-heading">

          <div>

            <h3>
              Doctor Information
            </h3>

            <p>
              This information is shown to
              the patient.
            </p>

          </div>


          {!editing && (

            <button
              type="button"
              className="edit-button"
              onClick={() => {

                setEditing(true)

                setSaved(false)

              }}
            >

              <Pencil
                size={17}
                strokeWidth={1.8}
              />

              Edit

            </button>

          )}

        </div>


        {/* ==================================
            DOCTOR PHOTO
        ================================== */}

        <div className="doctor-photo-upload">


          <div className="doctor-photo-upload-preview">

            {doctor.photo ? (

              <img
                src={doctor.photo}
                alt="Doctor preview"
                className="doctor-upload-photo"
              />

            ) : (

              <UserRound
                size={46}
                strokeWidth={1.6}
              />

            )}

          </div>


          {editing && (

            <div className="doctor-photo-actions">

              <label className="doctor-upload-button">

                <Upload
                  size={18}
                  strokeWidth={1.8}
                />

                {doctor.photo
                  ? 'Change Photo'
                  : 'Add Doctor Photo'
                }

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  hidden
                />

              </label>


              {doctor.photo && (

                <button
                  type="button"
                  className="doctor-remove-photo"
                  onClick={removePhoto}
                >

                  <Trash2
                    size={17}
                    strokeWidth={1.8}
                  />

                  Remove Photo

                </button>

              )}

            </div>

          )}


          {!editing && !doctor.photo && (

            <p className="doctor-photo-help">
              No doctor photo added yet.
            </p>

          )}


        </div>


        {/* NAME */}

        <label className="doctor-field">

          <span>
            Doctor's Name
          </span>

          <input
            type="text"
            value={doctor.name}
            disabled={!editing}
            onChange={event =>
              updateField(
                'name',
                event.target.value
              )
            }
            placeholder="Enter doctor's name"
          />

        </label>


        {/* SPECIALTY */}

        <label className="doctor-field">

          <span>
            Specialty
          </span>

          <input
            type="text"
            value={doctor.specialty}
            disabled={!editing}
            onChange={event =>
              updateField(
                'specialty',
                event.target.value
              )
            }
            placeholder="e.g. Neurologist"
          />

        </label>


        {/* CLINIC */}

        <label className="doctor-field">

          <span>
            Clinic / Hospital
          </span>

          <input
            type="text"
            value={doctor.clinic}
            disabled={!editing}
            onChange={event =>
              updateField(
                'clinic',
                event.target.value
              )
            }
            placeholder="Enter clinic or hospital"
          />

        </label>


        {/* PHONE */}

        <label className="doctor-field">

          <span>
            Contact Number
          </span>

          <input
            type="tel"
            value={doctor.phone}
            disabled={!editing}
            onChange={event =>
              updateField(
                'phone',
                event.target.value
              )
            }
            placeholder="+91 XXXXX XXXXX"
          />

        </label>


        {/* ADDRESS */}

        <label className="doctor-field">

          <span>
            Office Address
          </span>

          <textarea
            value={doctor.address}
            disabled={!editing}
            onChange={event =>
              updateField(
                'address',
                event.target.value
              )
            }
            placeholder="Enter office address"
            rows="3"
          />

        </label>


        {/* AVAILABILITY */}

        <label className="doctor-field">

          <span>
            Availability
          </span>

          <input
            type="text"
            value={doctor.availability}
            disabled={!editing}
            onChange={event =>
              updateField(
                'availability',
                event.target.value
              )
            }
            placeholder="e.g. Monday – Friday, 10 AM – 5 PM"
          />

        </label>


        {/* ACTIONS */}

        {editing && (

          <div className="doctor-form-actions">


            <button
              type="button"
              className="secondary-button"
              onClick={cancelEditing}
            >
              Cancel
            </button>


            <button
              type="button"
              className="play-button"
              onClick={saveDoctorDetails}
            >
              ✓ Save Details
            </button>


          </div>

        )}


      </section>


      {/* ADMIN NOTE */}

      <section className="doctor-admin-note">

        <LockKeyhole
          size={20}
          strokeWidth={1.8}
        />


        <div>

          <strong>
            Patient-facing information
          </strong>

          <p>
            These details are visible to the
            patient from the home screen.
            There are no automatic calls or
            messages.
          </p>

        </div>

      </section>


    </div>

  )

}


export default DoctorDetails