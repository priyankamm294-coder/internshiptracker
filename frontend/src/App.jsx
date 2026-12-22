import CertificateVerification from './CertificateVerification'
import { useState, useEffect } from 'react'
import './App.css'
import CareerDevelopment from './CareerDevelopment'

const API = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api`

const safeExternalUrl = value => {
  try {
    const url = new URL(value.trim())
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

const menu = [
  { name: 'Dashboard', icon: '⌂' },
  { name: 'My Profile', icon: '◉' },
  { name: 'My Skills', icon: '✧' },
  { name: 'Certificates', icon: '▤' },
  { name: 'Courses', icon: '▣' },
  { name: 'Projects', icon: '⌘' },
  { name: 'Completed Internships', icon: '◈' },
  { name: 'Available Internships', icon: '✦' },
  { name: 'Saved Internships', icon: '♡' },
  { name: 'Recommended Internships', icon: '★' },
  // Member 3 - Skill Gap & Career Development
  { name: 'Skill Gap Analysis', icon: '◎' },
  { name: 'Learning Roadmap', icon: '➜' },
  { name: 'Application Tracking', icon: '▣' },
  { name: 'Career Development Dashboard', icon: '▥' }
]
async function apiRequest(url, options = {}) {
  const response = await fetch(url, options)
  const text = await response.text()

  if (!response.ok) {
    throw new Error(text || `Request failed: ${response.status}`)
  }

  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

const yearToSemester = {
  '1st Year': 2,
  '2nd Year': 4,
  '3rd Year': 6,
  '4th Year': 8
}

function calculateMatch(studentSkills, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) {
    return 0
  }

  const studentSkillNames = studentSkills.map(skill =>
    skill.name.toLowerCase()
  )

  const matchedSkills = requiredSkills.filter(skill =>
    studentSkillNames.includes(skill.toLowerCase())
  )

  return Math.round(
    (matchedSkills.length / requiredSkills.length) * 100
  )
}
function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  const [studentId, setStudentId] = useState(
    localStorage.getItem('studentId') || ''
  )

  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem('studentId'))
  )

  const [authMode, setAuthMode] = useState('login')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [signupName, setSignupName] = useState('')
  const [signupPassword, setSignupPassword] = useState('')

  const [profile, setProfile] = useState({
    fullName: '',
    usn: '',
    email: '',
    branch: '',
    year: ''
  })

  const [password, setPassword] = useState('')

  const [skills, setSkills] = useState([])
  const [savedInternships, setSavedInternships] = useState([])
  const [skillName, setSkillName] = useState('')
  const [skillType, setSkillType] = useState('Technical')

  const [certificates, setCertificates] = useState([])
  const [certificateName, setCertificateName] = useState('')
  const [certificateFile, setCertificateFile] = useState(null)

  const [courses, setCourses] = useState([])
  const [courseName, setCourseName] = useState('')
  const [courseProvider, setCourseProvider] = useState('')
  const [courseStatus, setCourseStatus] = useState('Ongoing')

  const [projects, setProjects] = useState([])
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectTechnologies, setProjectTechnologies] = useState('')
  const [projectLink, setProjectLink] = useState('')

  const [internships, setInternships] = useState([])
  const [internshipRole, setInternshipRole] = useState('')
  const [internshipCompany, setInternshipCompany] = useState('')
  const [internshipDuration, setInternshipDuration] = useState('')

  // Available Internships - Member 2
  const [availableInternships, setAvailableInternships] = useState([])
  const [requiredSkills, setRequiredSkills] = useState({})
  const [internshipSearch, setInternshipSearch] = useState('')
  
  const [internshipLocation, setInternshipLocation] = useState('All')
  const [internshipSkill, setInternshipSkill] = useState('All')
  const [internshipEligibility, setInternshipEligibility] = useState('All')
  const [selectedInternship, setSelectedInternship] = useState(null)

  const [mobileMenu, setMobileMenu] = useState(false)
  const [loading, setLoading] = useState(false)

const fetchAvailableInternships = async () => {
  try {
    const data = await apiRequest(`${API}/available-internships`)

    const internships = Array.isArray(data) ? data : []

    setAvailableInternships(internships)

    await fetchRequiredSkills(internships)

  } catch (error) {
    console.error('Failed to fetch available internships:', error)
  }
}

const fetchSavedInternships = async () => {
  try {
    if (!studentId) return

    const data = await apiRequest(
      `${API}/saved-internships/${studentId}`
    )

    setSavedInternships(Array.isArray(data) ? data : [])
  } catch (error) {
    console.error('Failed to fetch saved internships:', error)
  }
}

  const fetchRequiredSkills = async (internships) => {
    try {
      const results = await Promise.all(
        internships.map(async (internship) => {
          const data = await apiRequest(
            `${API}/available-internships/${internship.id}/skills`
          )

          return [
            internship.id,
            (Array.isArray(data) ? data : []).map(item => item.skillName)
          ]
        })
      )

      setRequiredSkills(Object.fromEntries(results))
    } catch (error) {
      console.error('Failed to fetch required skills:', error)
    }

  }
 useEffect(() => {
  console.log('CURRENT PAGE:', activePage)

  if (
    activePage === 'Available Internships' ||
    activePage === 'Saved Internships'
  ) {
    fetchAvailableInternships()
    fetchSavedInternships()
  }
}, [activePage, studentId])
  // Load student information from the backend
  useEffect(() => {
    if (!studentId) return

    const loadData = async () => {
      setLoading(true)

      try {
        const id = Number(studentId)


        const [
          student,
          skillData,
          projectData,
          internshipData,
          certificateData,
          courseData
        ] = await Promise.all([
          apiRequest(`${API}/students/${id}`),
          apiRequest(`${API}/skills/${id}`),
          apiRequest(`${API}/projects/${id}`),
          apiRequest(`${API}/internships/${id}`),
          apiRequest(`${API}/certificates/${id}`),
          apiRequest(`${API}/courses/${id}`)
        ])



        setProfile({
          fullName: student.name || '',
          usn: student.usn || '',
          email: student.email || '',
          branch: student.branch || '',
          year:
            Object.keys(yearToSemester).find(
              year => yearToSemester[year] === student.semester
            ) || ''
        })

        setSkills(
          (skillData || []).map(item => ({
            id: item.id,
            name: item.skillName,
            type: item.skillType
          }))
        )


        setProjects(
          (projectData || []).map(item => ({
            id: item.id,
            title: item.projectName,
            description: item.description,
            technologies: item.technology,
            link: item.projectLink || ''
          }))
        )

        console.log('COURSES FROM DATABASE:', courseData)

        setCourses(
          (courseData || []).map(item => ({
            id: item.id,
            name: item.courseName,
            provider: item.provider,
            status: item.status
          }))
        )



        setInternships(
          (internshipData || []).map(item => ({
            id: item.id,
            role: item.role,
            company: item.companyName,
            duration: item.duration
          }))
        )

        setCertificates(
          (certificateData || []).map(item => ({
            id: item.id,
            name: item.certificateName,
            file: item.fileName
          }))
        )
      } catch (error) {
        console.error(error)
        alert('Unable to load some data. Please check your backend.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [studentId])




  // Update profile form fields
  const changeProfile = e => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })
  }

  // Register a new student account
  const handleSignup = async e => {
    e.preventDefault()

    if (!signupName.trim() || !loginEmail.trim() || !signupPassword.trim()) {
      alert('Please enter your name, email and password.')
      return
    }

    try {
      const result = await apiRequest(`${API}/students/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupName.trim(),
          email: loginEmail.trim(),
          password: signupPassword
        })
      })

      localStorage.setItem('studentId', String(result.id))
      setStudentId(String(result.id))
      setLoggedIn(true)

      setSignupName('')
      setSignupPassword('')
      setLoginEmail('')

      alert('Registration successful! Welcome to SkillSphere.')
    } catch (error) {
      if (error.message.includes('Email already registered')) {
        alert('Email already registered. Please login.')
        setAuthMode('login')
      } else {
        alert('Registration failed: ' + error.message)
      }
    }
  }

  // Login an existing student
  const handleLogin = async e => {
    e.preventDefault()

    if (!loginEmail.trim() || !loginPassword.trim()) {
      alert('Please enter your email and password.')
      return
    }

    try {
      const result = await apiRequest(`${API}/students/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword
        })
      })

      localStorage.setItem('studentId', String(result.id))
      setStudentId(String(result.id))
      setLoggedIn(true)
      setLoginPassword('')

      alert('Login successful! Welcome to SkillSphere.')
    } catch (error) {
      alert('Invalid email or password. Please try again.')
    }
  }

  // Register student or update existing profile
  const saveProfile = async e => {
    e.preventDefault()

    if (
      !profile.fullName.trim() ||
      !profile.email.trim() ||
      !profile.usn.trim()
    ) {
      alert('Please enter your name, USN and email.')
      return
    }

    try {
      const studentData = {
        name: profile.fullName,
        usn: profile.usn,
        email: profile.email,
        branch: profile.branch,
        semester: yearToSemester[profile.year] || null
      }

      let result

      if (!studentId) {
        if (!password.trim()) {
          alert('Please enter a password for student registration.')
          return
        }

        result = await apiRequest(`${API}/students/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...studentData,
            password
          })
        })

        const newId = String(result.id)

        localStorage.setItem('studentId', newId)
        setStudentId(newId)

        alert('Student registered and profile saved successfully!')
      } else {
        await apiRequest(`${API}/students/${studentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData)
        })

        alert('Profile updated successfully!')
      }
    } catch (error) {
      console.error(error)
      alert('Could not save profile: ' + error.message)
    }
  }

  // Add skill
  const addSkill = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!skillName.trim()) {
      alert('Please enter a skill name.')
      return
    }

    try {
      const result = await apiRequest(`${API}/skills/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillName: skillName.trim(),
          skillType,
          proficiency: 1,
          studentId: Number(studentId)
        })
      })

      setSkills(previous => [
        ...previous,
        {
          id: result.id,
          name: result.skillName,
          type: result.skillType
        }
      ])

      setSkillName('')
      alert('Skill saved to database!')
    } catch (error) {
      alert('Could not save skill: ' + error.message)
    }
  }

  // Upload certificate PDF
  const addCertificate = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!certificateName.trim() || !certificateFile) {
      alert('Enter certificate name and select a PDF file.')
      return
    }

    if (certificateFile.type !== 'application/pdf') {
      alert('Please select a PDF file.')
      return
    }

    const formData = new FormData()
    formData.append('certificateName', certificateName.trim())
    formData.append('studentId', studentId)
    formData.append('file', certificateFile)

    try {
      const result = await apiRequest(`${API}/certificates/upload`, {
        method: 'POST',
        body: formData
      })

      setCertificates(previous => [
        ...previous,
        {
          id: result.id,
          name: result.certificateName,
          file: result.fileName
        }
      ])

      setCertificateName('')
      setCertificateFile(null)
      e.target.reset()

      alert('Certificate uploaded! PDF text extracted successfully.')
    } catch (error) {
      alert('Certificate upload failed: ' + error.message)
    }
  }

  const addCourse = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!courseName.trim() || !courseProvider.trim()) {
      alert('Please enter the course name and provider.')
      return
    }

    try {
      await apiRequest(`${API}/courses/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courseName: courseName.trim(),
          provider: courseProvider.trim(),
          status: courseStatus,
          studentId: Number(studentId)
        })
      })

      const updatedCourses = await apiRequest(`${API}/courses/${studentId}`)

      setCourses(
        (updatedCourses || []).map(item => ({
          id: item.id,
          name: item.courseName,
          provider: item.provider,
          status: item.status
        }))
      )

      setCourseName('')
      setCourseProvider('')
      setCourseStatus('Ongoing')

      alert('Course saved successfully!')
    } catch (error) {
      alert('Could not save course: ' + error.message)
    }
  }


  // Add project
  const addProject = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!projectTitle.trim() || !projectDescription.trim()) {
      alert('Please enter the project title and description.')
      return
    }

    const cleanProjectLink = projectLink.trim()
      ? safeExternalUrl(projectLink.trim())
      : ''

    if (projectLink.trim() && !cleanProjectLink) {
      alert('Please enter a valid HTTP or HTTPS project URL.')
      return
    }

    try {
      const result = await apiRequest(`${API}/projects/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: projectTitle.trim(),
          description: projectDescription.trim(),
          technology: projectTechnologies.trim(),
          projectLink: cleanProjectLink,
          studentId: Number(studentId)
        })
      })



      setProjects(previous => [
        ...previous,
        {
          id: result.id,
          title: result.projectName,
          description: result.description,
          technologies: result.technology,
          link: cleanProjectLink
        }
      ])

      setProjectTitle('')
      setProjectDescription('')
      setProjectTechnologies('')
      setProjectLink('')

      alert('Project saved to database!')
    } catch (error) {
      alert('Could not save project: ' + error.message)
    }
  }

  // Add completed internship
  const addInternship = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    const duration = Number.parseInt(internshipDuration, 10)

    if (
      !internshipRole.trim() ||
      !internshipCompany.trim() ||
      !Number.isFinite(duration) ||
      duration <= 0
    ) {
      alert('Enter the role, company and duration in months (example: 3).')
      return
    }

    try {
      const result = await apiRequest(`${API}/internships/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: internshipRole.trim(),
          companyName: internshipCompany.trim(),
          duration,
          studentId: Number(studentId)
        })
      })

      setInternships(previous => [
        ...previous,
        {
          id: result.id,
          role: result.role,
          company: result.companyName,
          duration: result.duration
        }
      ])

      setInternshipRole('')
      setInternshipCompany('')
      setInternshipDuration('')

      alert('Internship saved to database!')
    } catch (error) {
      alert('Could not save internship: ' + error.message)
    }
  }

  // Delete a database record
  const deleteDatabaseItem = async (endpoint, setter, items, id) => {
    try {
      await apiRequest(`${API}/${endpoint}/${id}`, {
        method: 'DELETE'
      })

      setter(items.filter(item => item.id !== id))



      alert('Record deleted successfully.')
    } catch (error) {
      alert('Could not delete record: ' + error.message)
    }
  }

  // Delete course from MySQL
  const removeCourse = async id => {
    try {
      await apiRequest(`${API}/courses/${id}`, {
        method: 'DELETE'
      })

      setCourses(previous => previous.filter(item => item.id !== id))

      alert('Course deleted successfully!')
    } catch (error) {
      alert('Could not delete course: ' + error.message)
    }
  }
const recommendedInternships = [...availableInternships]
  .map(internship => {
    const required = requiredSkills[internship.id] || []

    return {
      ...internship,
      match: calculateMatch(skills, required)
    }
  })
  .filter(internship => internship.match > 0)
  .sort((a, b) => b.match - a.match)
  .slice(0, 3)

  const pageDescription = {
    Dashboard: 'Your learning journey, all in one place.',
    'My Profile': 'Build your professional student identity.',
    'My Skills': 'Showcase what you know and what you can do.',
    Certificates: 'Keep your achievements organised.',
    Courses: 'Track your learning and progress.',
    Projects: 'Turn your ideas into a portfolio.',
    'Completed Internships': 'Showcase your real-world experience.',
    'Available Internships': 'Explore opportunities that match your skills.',
    'Saved Internships': 'Internships you have bookmarked for later.',
    'Recommended Internships': 'Internships selected based on your skills.',
    // Member 3 - Skill Gap & Career Development
    'Skill Gap Analysis': 'Identify the skills you need for your dream career.',
    'Learning Roadmap': 'Plan and track your learning goals.',
    'Application Tracking': 'Track your job and internship applications.',
    'Career Development Dashboard': 'Monitor your overall career development.'
  }

  const stats = [
    { icon: '✧', label: 'Skills', count: skills.length, page: 'My Skills' },
    {
      icon: '▤',
      label: 'Certificates',
      count: certificates.length,
      page: 'Certificates'
    },
    { icon: '▣', label: 'Courses', count: courses.length, page: 'Courses' },
    { icon: '⌘', label: 'Projects', count: projects.length, page: 'Projects' }
  ]

  const field = (label, name, placeholder, type = 'text') => (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={profile[name]}
        onChange={changeProfile}
      />
    </label>
  )

  const sectionTitle = (title, subtitle) => (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  )

  const emptyState = message => (
    <div className="empty-state">
      <span>✧</span>
      <p>{message}</p>
    </div>
  )
  return (
    <>
      {!loggedIn ? (
        <div className="auth-page">
          <div className="auth-card">
            <h1>SkillSphere</h1>
            <p>Smart Student Skills and Internship Tracker</p>

            <div className="auth-tabs">
              <button type="button" onClick={() => setAuthMode('login')}>Login</button>
              <button type="button" onClick={() => setAuthMode('signup')}>Sign Up</button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLogin}>
                <h2>Welcome Back!</h2>
                <input type="email" placeholder="Email address" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
                <input type="password" placeholder="Password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
                <button type="submit">Login</button>
                <p>New student? <span onClick={() => setAuthMode('signup')}>Create an account</span></p>
              </form>
            ) : (
              <form onSubmit={handleSignup}>
                <h2>Create Your Account</h2>
                <input type="text" placeholder="Full name" value={signupName} onChange={e => setSignupName(e.target.value)} required />
                <input type="email" placeholder="Email address" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
                <input type="password" placeholder="Create password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} required />
                <button type="submit">Create Account</button>
                <p>Already registered? <span onClick={() => setAuthMode('login')}>Login</span></p>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="app-shell">

          <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
            <div className="brand">
              <div className="brand-icon">S</div>
              <div>
                <h2>
                  Skill<span>Sphere</span>
                </h2>
                <small>STUDENT CAREER HUB</small>
              </div>
            </div>

            <div className="nav-label">WORKSPACE</div>

            <nav className="navigation">
              {menu.map(item => (
                <button
                  key={item.name}
                  className={
                    activePage === item.name ? 'nav-item active' : 'nav-item'
                  }
                  onClick={() => {
                    setActivePage(item.name)
                    setMobileMenu(false)
                  }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.name}
                  {activePage === item.name && (
                    <span className="nav-indicator" />
                  )}
                </button>
              ))}
            </nav>

            <div className="sidebar-bottom">
              <div className="sidebar-note">
                <span>✦</span>
                <strong>Keep growing!</strong>
                <p>
                  Every skill you learn brings you closer to your dream career.
                </p>
              </div>

              <button
                className="nav-item logout-btn"
                onClick={() => {
                  localStorage.removeItem('studentId')
                  setStudentId('')
                  setLoggedIn(false)
                  setActivePage('Dashboard')
                }}
              >
                <span className="nav-icon">↪</span>
                Logout
              </button>

              <div className="sidebar-footer">
                SkillSphere · Student Edition
              </div>
            </div>
          </aside>

          <main className="main-area">
            <header className="topbar">
              <button
                className="mobile-toggle"
                onClick={() => setMobileMenu(!mobileMenu)}
              >
                ☰
              </button>

              <div className="breadcrumb">
                Workspace <span>/</span> {activePage}
              </div>

              <div className="topbar-right">
                <span className="status-dot" />
                <span className="topbar-label">Student Portal</span>
                <div className="avatar">
                  {profile.fullName
                    ? profile.fullName.charAt(0).toUpperCase()
                    : 'S'}
                </div>
              </div>
            </header>

            <div className="page-container">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">YOUR PERSONAL CAREER SPACE</div>
                  <h1>
                    {activePage === 'Dashboard'
                      ? 'Welcome to your journey'
                      : activePage}
                  </h1>
                  <p>{pageDescription[activePage]}</p>
                </div>

                <div className="date-chip">
                  ✦ &nbsp; YOUR FUTURE STARTS HERE
                </div>
              </div>

              {loading && <p>Loading your saved information...</p>}

              {!studentId && activePage !== 'My Profile' && (
                <div className="panel content-panel">
                  <strong>Start by creating your student profile.</strong>
                  <p>
                    Save your profile before adding skills, certificates, projects
                    or internships.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => setActivePage('My Profile')}
                  >
                    Create profile →
                  </button>
                </div>
              )}

              {/* DASHBOARD */}
              {activePage === 'Dashboard' && (
                <>
                  <section className="hero-banner">
                    <div className="hero-content">
                      <div className="hero-tag">✦ YOUR CAREER. YOUR STORY.</div>
                      <h2>
                        Build skills.
                        <br />
                        Create opportunities.
                      </h2>
                      <p>
                        Track your growth, organise your achievements and get
                        ready for what's next.
                      </p>
                      <button
                        onClick={() => setActivePage('My Profile')}
                        className="hero-button"
                      >
                        Complete your profile <span>→</span>
                      </button>
                    </div>

                    <div className="hero-art">
                      <div className="orbit orbit-one" />
                      <div className="orbit orbit-two" />
                      <div className="hero-star">✦</div>
                      <div className="hero-circle">S</div>
                      <span className="floating f-one">✧</span>
                      <span className="floating f-two">✦</span>
                      <span className="floating f-three">✧</span>
                    </div>
                  </section>

                  <div className="section-heading stats-heading">
                    <div>
                      <h2>Your overview</h2>
                      <p>A snapshot of your achievements so far.</p>
                    </div>
                    <span className="live-label">
                      <i /> LIVE OVERVIEW
                    </span>
                  </div>

                  <div className="stats-grid">
                    {stats.map((stat, index) => (
                      <button
                        className="stat-card"
                        key={stat.label}
                        onClick={() => setActivePage(stat.page)}
                      >
                        <div className={`stat-icon stat-${index}`}>
                          {stat.icon}
                        </div>
                        <div className="stat-number">{stat.count}</div>
                        <div className="stat-label">{stat.label} added</div>
                        <div className="stat-link">
                          View details <span>↗</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="dashboard-bottom">
                    <section className="panel quick-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Quick actions</h3>
                          <p>Keep your portfolio updated.</p>
                        </div>
                        <span className="panel-symbol">✦</span>
                      </div>

                      <div className="quick-grid">
                        {[
                          ['✧', 'Add a skill', 'My Skills'],
                          ['▤', 'Upload certificate', 'Certificates'],
                          ['⌘', 'Add a project', 'Projects'],
                          ['◈', 'Add internship', 'Completed Internships']
                        ].map(([icon, label, page]) => (
                          <button
                            className="quick-action"
                            key={page}
                            onClick={() => setActivePage(page)}
                          >
                            <span>{icon}</span>
                            {label}
                            <b>→</b>
                          </button>
                        ))}
                      </div>
                    </section>

                    <section className="panel profile-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Profile snapshot</h3>
                          <p>Your student identity.</p>
                        </div>
                        <span className="panel-symbol">◉</span>
                      </div>

                      <div className="profile-mini">
                        <div className="profile-mini-avatar">
                          {profile.fullName
                            ? profile.fullName[0].toUpperCase()
                            : 'S'}
                        </div>
                        <div>
                          <strong>{profile.fullName || 'Your name here'}</strong>
                          <p>
                            {profile.branch || 'Add your branch'} ·{' '}
                            {profile.year || 'Study year'}
                          </p>
                        </div>
                      </div>

                      <button
                        className="text-link"
                        onClick={() => setActivePage('My Profile')}
                      >
                        Edit profile →
                      </button>
                    </section>
                  </div>
                </>
              )}

              {/* MY PROFILE */}
              {activePage === 'My Profile' && (
                <section className="panel content-panel">
                  {sectionTitle(
                    'Personal information',
                    'Your details help build your student portfolio.'
                  )}

                  <form onSubmit={saveProfile} className="form-grid">
                    {field('Full name', 'fullName', 'Enter your full name')}
                    {field(
                      'University seat number',
                      'usn',
                      'Enter your USN'
                    )}
                    {field('Email address', 'email', 'you@example.com', 'email')}
                    {field('Branch', 'branch', 'e.g. Computer Science')}

                    <label className="field">
                      <span>Year of study</span>
                      <select
                        name="year"
                        value={profile.year}
                        onChange={changeProfile}
                      >
                        <option value="">Select year</option>
                        <option>1st Year</option>
                        <option>2nd Year</option>
                        <option>3rd Year</option>
                        <option>4th Year</option>
                      </select>
                    </label>

                    {!studentId && (
                      <label className="field">
                        <span>Create password</span>
                        <input
                          type="password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Create a password"
                          required
                        />
                      </label>
                    )}

                    <div className="form-actions">
                      <button
                        className="primary-button"
                        disabled={loading}
                      >
                        {studentId
                          ? 'Update profile'
                          : 'Register & save profile'}{' '}
                        <span>→</span>
                      </button>
                    </div>
                  </form>

                  {studentId && (
                    <p className="profile-saved-note">
                      Student ID: {studentId} · Connected to database
                    </p>
                  )}
                </section>
              )}

              {/* MY SKILLS */}
              {activePage === 'My Skills' && (
                <>
                  <section className="panel content-panel">
                    {sectionTitle(
                      'Add a new skill',
                      'Highlight your technical and interpersonal strengths.'
                    )}

                    <form className="form-grid" onSubmit={addSkill}>
                      <label className="field">
                        <span>Skill name</span>
                        <input
                          placeholder="e.g. Java, Communication"
                          value={skillName}
                          onChange={e => setSkillName(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Skill category</span>
                        <select
                          value={skillType}
                          onChange={e => setSkillType(e.target.value)}
                        >
                          <option>Technical</option>
                          <option>Non-Technical</option>
                        </select>
                      </label>

                      <div className="form-actions">
                        <button className="primary-button">+ Add skill</button>
                      </div>
                    </form>
                  </section>

                  <section className="panel content-panel list-panel">
                    {sectionTitle(
                      'Your skills',
                      `${skills.length} skills in your portfolio`
                    )}

                    {skills.length === 0 ? (
                      emptyState(
                        'Your skills will appear here. Add your first skill above.'
                      )
                    ) : (
                      <div className="item-grid">
                        {skills.map(item => (
                          <div className="data-card" key={item.id}>
                            <span className="data-icon">✧</span>

                            <div>
                              <strong>{item.name}</strong>
                              <small>{item.type}</small>
                            </div>

                            <button
                              type="button"
                              className="delete-button"
                              onClick={() =>
                                deleteDatabaseItem(
                                  'skills',
                                  setSkills,
                                  skills,
                                  item.id
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* CERTIFICATES */}
              {activePage === 'Certificates' && (
                <CertificateVerification studentId={studentId} />
              )}

              {/* COURSES */}
              {activePage === 'Courses' && (
                <>
                  <section className="panel content-panel">
                    {sectionTitle(
                      'Add a course',
                      'Keep a record of everything you are learning.'
                    )}

                    <form onSubmit={addCourse} className="form-grid">
                      <label className="field">
                        <span>Course name</span>
                        <input
                          placeholder="Enter course name"
                          value={courseName}
                          onChange={e => setCourseName(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Course provider</span>
                        <input
                          placeholder="e.g. NPTEL, Coursera"
                          value={courseProvider}
                          onChange={e => setCourseProvider(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Course status</span>
                        <select
                          value={courseStatus}
                          onChange={e => setCourseStatus(e.target.value)}
                        >
                          <option>Ongoing</option>
                          <option>Completed</option>
                        </select>
                      </label>

                      <div className="form-actions">
                        <button className="primary-button">+ Add course</button>
                      </div>
                    </form>


                  </section>

                  <section className="panel content-panel list-panel">
                    {sectionTitle(
                      'Your learning',
                      `${courses.length} courses added`
                    )}


                    {courses.length === 0 ? (
                      emptyState('Your learning journey will show up here.')
                    ) : (
                      <div className="item-grid">
                        {courses.map(item => (
                          <div className="data-card" key={item.id}>
                            <span className="data-icon">▣</span>

                            <div>
                              <strong>{item.name}</strong>
                              <small>
                                {item.provider} · {item.status}
                              </small>
                            </div>

                            <button
                              className="delete-button"
                              onClick={() => removeCourse(item.id)}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* PROJECTS */}
              {activePage === 'Projects' && (
                <>
                  <section className="panel content-panel">
                    {sectionTitle(
                      'Add a project',
                      'Showcase the things you have built.'
                    )}

                    <form onSubmit={addProject} className="form-grid">
                      <label className="field">
                        <span>Project title</span>
                        <input
                          placeholder="Enter project title"
                          value={projectTitle}
                          onChange={e => setProjectTitle(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Technologies used</span>
                        <input
                          placeholder="Java, React, MySQL"
                          value={projectTechnologies}
                          onChange={e =>
                            setProjectTechnologies(e.target.value)
                          }
                        />
                      </label>

                      <label className="field full-width">
                        <span>Description</span>
                        <textarea
                          placeholder="Describe your project..."
                          value={projectDescription}
                          onChange={e =>
                            setProjectDescription(e.target.value)
                          }
                        />
                      </label>

                      <label className="field full-width">
                        <span>GitHub / project link (optional)</span>
                        <input
                          type="url"
                          placeholder="https://github.com/..."
                          value={projectLink}
                          onChange={e => setProjectLink(e.target.value)}
                        />
                      </label>

                      <div className="form-actions">
                        <button className="primary-button">+ Add project</button>
                      </div>
                    </form>
                  </section>

                  <section className="panel content-panel list-panel">
                    {sectionTitle(
                      'Your projects',
                      `${projects.length} projects in your portfolio`
                    )}

                    {projects.length === 0 ? (
                      emptyState('Your project portfolio will appear here.')
                    ) : (
                      <div className="item-grid">
                        {projects.map(item => (
                          <div className="data-card" key={item.id}>
                            <span className="data-icon">⌘</span>

                            <div>
                              <strong>{item.title}</strong>
                              <small>
                                {item.technologies || item.description}
                              </small>

                              {item.link && (
                                <a
                                  href={safeExternalUrl(item.link)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="project-link"
                                >
                                  View GitHub Repository ↗
                                </a>
                              )}
                            </div>

                            <button
                              className="delete-button"
                              onClick={() =>
                                deleteDatabaseItem(
                                  'projects',
                                  setProjects,
                                  projects,
                                  item.id
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* COMPLETED INTERNSHIPS */}
              {activePage === 'Completed Internships' && (
                <>
                  <section className="panel content-panel">
                    {sectionTitle(
                      'Add completed internship',
                      'Record your professional experience.'
                    )}

                    <form onSubmit={addInternship} className="form-grid">
                      <label className="field">
                        <span>Internship role</span>
                        <input
                          placeholder="e.g. Java Developer Intern"
                          value={internshipRole}
                          onChange={e => setInternshipRole(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Company name</span>
                        <input
                          placeholder="Enter company name"
                          value={internshipCompany}
                          onChange={e => setInternshipCompany(e.target.value)}
                        />
                      </label>

                      <label className="field">
                        <span>Duration (months)</span>
                        <input
                          type="number"
                          min="1"
                          placeholder="e.g. 3"
                          value={internshipDuration}
                          onChange={e =>
                            setInternshipDuration(e.target.value)
                          }
                        />
                      </label>

                      <div className="form-actions">
                        <button className="primary-button">
                          + Add internship
                        </button>
                      </div>
                    </form>
                  </section>

                  <section className="panel content-panel list-panel">
                    {sectionTitle(
                      'Your experience',
                      `${internships.length} internships added`
                    )}

                    {internships.length === 0 ? (
                      emptyState(
                        'Your completed internships will appear here.'
                      )
                    ) : (
                      <div className="item-grid">
                        {internships.map(item => (
                          <div className="data-card" key={item.id}>
                            <span className="data-icon">◈</span>

                            <div>
                              <strong>{item.role}</strong>
                              <small>
                                {item.company} · {item.duration} months
                              </small>
                            </div>

                            <button
                              className="delete-button"
                              onClick={() =>
                                deleteDatabaseItem(
                                  'internships',
                                  setInternships,
                                  internships,
                                  item.id
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
             
{/* RECOMMENDED INTERNSHIPS */}
{activePage === 'Recommended Internships' && (
  <section className="panel content-panel">
    <h2>Recommended for You ✨</h2>
    <p>Top internships based on your current skills.</p>

    {recommendedInternships.length === 0 ? (
      <p>
        No matching internships yet. Add more skills to your profile
        to get recommendations.
      </p>
    ) : (
      <div className="internship-grid">
        {recommendedInternships.map(internship => (
          <div className="internship-card" key={internship.id}>
            <h3>{internship.companyName}</h3>
            <h4>{internship.role}</h4>
            <p>{internship.description}</p>
            <p>
              <strong>Location:</strong> {internship.location}
            </p>
            <div className="match-badge">
              ✨ {internship.match}% Skill Match
            </div>
            <button
              onClick={() => {
                setSelectedInternship(internship)
                setActivePage('Available Internships')
              }}
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    )}
  </section>
)}

{/* AVAILABLE INTERNSHIPS */}

{/* SAVED INTERNSHIPS */}
{activePage === 'Saved Internships' && (
  <section className="panel content-panel">
    <h2>Saved Internships ♡</h2>
    <p>Your bookmarked internship opportunities.</p>

    {savedInternships.length === 0 ? (
      <p>You haven't saved any internships yet.</p>
    ) : (
      <div className="internship-grid">
        {savedInternships.map(saved => {
          const internship = availableInternships.find(
            item => item.id === saved.internshipId
          )

          if (!internship) return null

          return (
            <div className="internship-card" key={saved.id}>
              <h3>{internship.companyName}</h3>
              <h4>{internship.role}</h4>
              <p>{internship.description}</p>
              <p>
                <strong>Location:</strong> {internship.location}
              </p>

              <button
                onClick={() => {
                  setSelectedInternship(internship)
                  setActivePage('Available Internships')
                }}
              >
                View Details
              </button>

              <button
                onClick={async () => {
                  try {
                    await apiRequest(
                      `${API}/saved-internships/${saved.id}`,
                      { method: 'DELETE' }
                    )
                    await fetchSavedInternships()
                  } catch (error) {
                    console.error('Failed to remove saved internship:', error)
                  }
                }}
              >
                Remove
              </button>
            </div>
          )
        })}
      </div>
    )}
  </section>
)}

{activePage === 'Available Internships' && (
  <>
    {!selectedInternship ? (
      <section className="panel content-panel">
        <h2>Available Internships</h2>
        <p>Explore opportunities and find your best match.</p>

       
{/* Search and Filters */}
<div className="internship-filters">

  {/* Company Search */}
  <input
    type="text"
    placeholder="Search company, role or location..."
    value={internshipSearch}
    onChange={(e) => setInternshipSearch(e.target.value)}
  />

  {/* Location Filter */}
  <select
    value={internshipLocation}
    onChange={(e) => setInternshipLocation(e.target.value)}
  >
    <option value="All">All Locations</option>

    {[...new Set(availableInternships.map(item => item.location))]
      .map(location => (
        <option key={location} value={location}>
          {location}
        </option>
      ))}
  </select>

  {/* Skills Filter */}
  <select
    value={internshipSkill}
    onChange={(e) => setInternshipSkill(e.target.value)}
  >
    <option value="All">All Skills</option>

    {[...new Set(Object.values(requiredSkills).flat())]
      .map(skill => (
        <option key={skill} value={skill}>
          {skill}
        </option>
      ))}
  </select>

  {/* Eligibility Filter */}
  <select
    value={internshipEligibility}
    onChange={(e) => setInternshipEligibility(e.target.value)}
  >
    <option value="All">All Eligibility</option>
    <option value="BE/BTech students">BE/BTech students</option>
  </select>

</div>

        {/* Internship Cards */}
        <div className="internship-grid">
          {availableInternships
            .filter((internship) => {
              const search = internshipSearch.toLowerCase()

              const matchesSearch =
                internship.companyName.toLowerCase().includes(search) ||
                internship.role.toLowerCase().includes(search) ||
                internship.location.toLowerCase().includes(search)

              const matchesLocation =
                internshipLocation === 'All' ||
                internship.location === internshipLocation

              const internshipRequiredSkills =
                requiredSkills[internship.id] || []

              const matchesSkill =
                internshipSkill === 'All' ||
                internshipRequiredSkills.some(
                  skill =>
                    skill.toLowerCase() === internshipSkill.toLowerCase()
                )

              const matchesEligibility =
                internshipEligibility === 'All' ||
                (internship.eligibility || '').toLowerCase().includes(
                  internshipEligibility.toLowerCase()
                )

              return (
                matchesSearch &&
                matchesLocation &&
                matchesSkill &&
                matchesEligibility
              )
            })
            .map((internship) => {
              const required = requiredSkills[internship.id] || []
              const match = calculateMatch(skills, required)

              return (
                <div className="internship-card" key={internship.id}>
                  <h3>{internship.companyName}</h3>
                  <h4>{internship.role}</h4>

                  <p>{internship.description}</p>

                  <p>
                    <strong>Location:</strong> {internship.location}
                  </p>

                  <p>
                    <strong>Duration:</strong> {internship.duration}
                  </p>

                  <p>
                    <strong>Deadline:</strong> {internship.deadline}
                  </p>

                  <p>
                    <strong>Required Skills:</strong>{' '}
                    {required.length > 0
                      ? required.join(', ')
                      : 'Not specified'}
                  </p>

                  <div className="match-badge">
                    ✨ {match}% Skill Match
                  </div>

                  <button
                    onClick={() => setSelectedInternship(internship)}
                  >
                    View Details
                  </button>

<button
  onClick={async () => {
    try {
      await apiRequest(
        `${API}/saved-internships?studentId=${studentId}&internshipId=${internship.id}`,
        { method: 'POST' }
      )

      await fetchSavedInternships()
    } catch (error) {
      console.error('Failed to save internship:', error)
    }
  }}
  disabled={savedInternships.some(
    saved => Number(saved.internshipId) === Number(internship.id)
  )}
>
  {savedInternships.some(
    saved => Number(saved.internshipId) === Number(internship.id)
  ) ? 'Saved ✓' : '♡ Save Internship'}
</button>

                </div>
              )
            })}
        </div>
      </section>
    ) : (
      <section className="panel content-panel">
        <button onClick={() => setSelectedInternship(null)}>
          ← Back to internships
        </button>

        <h2>{selectedInternship.companyName}</h2>
        <h3>{selectedInternship.role}</h3>

        <p>{selectedInternship.description}</p>

        <p>
          <strong>Location:</strong> {selectedInternship.location}
        </p>

        <p>
          <strong>Duration:</strong> {selectedInternship.duration}
        </p>

        <p>
          <strong>Eligibility:</strong> {selectedInternship.eligibility}
        </p>

        <p>
          <strong>Deadline:</strong> {selectedInternship.deadline}
        </p>

        {selectedInternship.applicationLink && (
          <a
            href={selectedInternship.applicationLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Apply Now ↗
          </a>
        )}
      </section>
    )}
  </>
)}
{studentId && [
  'Skill Gap Analysis',
  'Learning Roadmap',
  'Application Tracking',
  'Career Development Dashboard'
].includes(activePage) && (
  <CareerDevelopment
    activePage={activePage}
    studentId={studentId}
    skills={skills}
    onNavigate={setActivePage}
  />
)}
            </div>
          </main>
        </div>
      )}
    </>
  )
}

export default App
