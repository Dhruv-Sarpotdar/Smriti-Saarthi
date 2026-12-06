function AdminDashboard({
  onHome,
  onQuizMaker,
  onFamilyManager,
  onReports,
  onDoctorDetails,
  onReminders
}) {

  return (

    <div className="main admin-dashboard">

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="admin-dashboard-topbar">

        <button
          type="button"
          className="admin-back-button"
          onClick={onHome}
        >
          ← Logout
        </button>

        <span className="admin-topbar-title">
          Admin Dashboard
        </span>

      </div>


      {/* ========================================
          WELCOME
      ======================================== */}

      <section className="admin-welcome">

        <div className="admin-welcome-icon">
          🔐
        </div>

        <div className="admin-label">
          ADMINISTRATION
        </div>

        <h1>
          Admin Dashboard
        </h1>

        <p>
          Manage SmritiSaathi for the patient.
        </p>

      </section>


      {/* ========================================
          PATIENT MANAGEMENT
      ======================================== */}

      <section className="admin-section">

        <h2 className="admin-section-title">
          Patient Management
        </h2>


        <div className="admin-card-grid">

          {/* REMINDERS */}

          <button
            type="button"
            className="admin-management-card"
            onClick={onReminders}
          >

            <div className="admin-card-icon">
              🔔
            </div>

            <div className="admin-card-content">

              <strong>
                Reminders
              </strong>

              <span>
                Manage medicines, appointments
                and daily routines
              </span>

            </div>

            <div className="admin-card-arrow">
              →
            </div>

          </button>


          {/* FAMILY */}

          <button
            type="button"
            className="admin-management-card"
            onClick={onFamilyManager}
          >

            <div className="admin-card-icon">
              👨‍👩‍👧
            </div>

            <div className="admin-card-content">

              <strong>
                Family Manager
              </strong>

              <span>
                Add and manage family members
              </span>

            </div>

            <div className="admin-card-arrow">
              →
            </div>

          </button>


          {/* DOCTOR */}

          <button
            type="button"
            className="admin-management-card"
            onClick={onDoctorDetails}
          >

            <div className="admin-card-icon">
              👨‍⚕️
            </div>

            <div className="admin-card-content">

              <strong>
                Doctor Details
              </strong>

              <span>
                Manage patient doctor information
              </span>

            </div>

            <div className="admin-card-arrow">
              →
            </div>

          </button>

        </div>

      </section>


      {/* ========================================
          COGNITIVE ACTIVITIES
      ======================================== */}

      <section className="admin-section">

        <h2 className="admin-section-title">
          Cognitive Activities
        </h2>


        <button
          type="button"
          className="admin-management-card"
          onClick={onQuizMaker}
        >

          <div className="admin-card-icon">
            🧠
          </div>

          <div className="admin-card-content">

            <strong>
              Quiz Maker
            </strong>

            <span>
              Create and manage memory questions
            </span>

          </div>

          <div className="admin-card-arrow">
            →
          </div>

        </button>

      </section>


      {/* ========================================
          MONITORING
      ======================================== */}

      <section className="admin-section">

        <h2 className="admin-section-title">
          Monitoring
        </h2>


        <button
          type="button"
          className="admin-management-card"
          onClick={onReports}
        >

          <div className="admin-card-icon">
            📊
          </div>

          <div className="admin-card-content">

            <strong>
              Reports
            </strong>

            <span>
              View cognitive activity and progress
            </span>

          </div>

          <div className="admin-card-arrow">
            →
          </div>

        </button>

      </section>


      {/* ========================================
          ADMIN NOTE
      ======================================== */}

      <div className="admin-security-note">

        <div className="admin-security-icon">
          🔒
        </div>

        <div>
          <strong>
            Caregiver access
          </strong>

          <p>
            These settings are intended for
            caregivers or authorised administrators.
          </p>
        </div>

      </div>

    </div>

  )

}


export default AdminDashboard