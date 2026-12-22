import { useCallback, useEffect, useMemo, useState } from 'react'
import './CareerDevelopment.css'

const API = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api`
const GOAL_STATUSES = ['Not Started', 'In Progress', 'Completed']
const APPLICATION_STATUSES = ['Applied', 'Under Review', 'Interview', 'Selected', 'Rejected']
const CAREER_ROLES = {
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
  'Backend Developer': ['Java', 'Spring Boot', 'REST APIs', 'SQL', 'Git'],
  'Full Stack Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Java', 'SQL'],
  'Data Analyst': ['SQL', 'Python', 'Excel', 'Statistics', 'Data Visualization'],
  'UI/UX Designer': ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Design Systems'],
  'Cybersecurity Analyst': ['Networking', 'Linux', 'Python', 'Security Fundamentals', 'SIEM']
}

async function request(path, options) {
  const response = await fetch(`${API}${path}`, options)
  const body = await response.text()
  if (!response.ok) throw new Error(body || `Request failed (${response.status})`)
  return body ? JSON.parse(body) : null
}

const jsonOptions = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
})

function CareerDevelopment({ activePage, studentId, skills, onNavigate }) {
  const roleKey = `skillsphere-career-role-${studentId}`
  const [role, setRole] = useState(() => {
    const savedRole = localStorage.getItem(roleKey)
    return CAREER_ROLES[savedRole] ? savedRole : 'Frontend Developer'
  })
  const [goals, setGoals] = useState([])
  const [applications, setApplications] = useState([])
  const [goalDraft, setGoalDraft] = useState({ title: '', resourceUrl: '', deadline: '', status: 'Not Started' })
  const [applicationDraft, setApplicationDraft] = useState(() => ({
    companyName: '', jobRole: '', applicationDate: new Date().toISOString().slice(0, 10), status: 'Applied'
  }))
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const requiredSkills = CAREER_ROLES[role]
  const currentSkills = useMemo(
    () => new Set(skills.map(skill => skill.name.trim().toLocaleLowerCase())),
    [skills]
  )
  const matchedSkills = requiredSkills.filter(skill => currentSkills.has(skill.toLocaleLowerCase()))
  const missingSkills = requiredSkills.filter(skill => !currentSkills.has(skill.toLocaleLowerCase()))
  const matchPercent = Math.round((matchedSkills.length / requiredSkills.length) * 100)
  const completedGoals = goals.filter(goal => goal.status === 'Completed').length
  const inProgressGoals = goals.filter(goal => goal.status === 'In Progress').length
  const applicationCounts = APPLICATION_STATUSES.map(status => ({
    status,
    count: applications.filter(application => application.status === status).length
  }))

  const fetchCareerData = useCallback(() => Promise.all([
    request(`/roadmap-goals/${studentId}`),
    request(`/applications/${studentId}`)
  ]), [studentId])

  const applyCareerData = useCallback(([goalData, applicationData]) => {
    setError('')
    setGoals(Array.isArray(goalData) ? goalData : [])
    setApplications(Array.isArray(applicationData) ? applicationData : [])
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      applyCareerData(await fetchCareerData())
    } catch (loadError) {
      setError(`Could not load career development data: ${loadError.message}`)
    } finally {
      setLoading(false)
    }
  }, [applyCareerData, fetchCareerData])

  useEffect(() => {
    let active = true
    fetchCareerData()
      .then(data => {
        if (active) applyCareerData(data)
      })
      .catch(loadError => {
        if (active) setError(`Could not load career development data: ${loadError.message}`)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [applyCareerData, fetchCareerData])

  const retryLoad = loadData

  const changeRole = event => {
    const nextRole = event.target.value
    setRole(nextRole)
    localStorage.setItem(roleKey, nextRole)
  }

  const addGoal = async event => {
    event.preventDefault()
    const title = goalDraft.title.trim()
    const url = goalDraft.resourceUrl.trim()
    if (!title) return
    if (url) {
      try {
        const parsed = new URL(url)
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error()
      } catch {
        setError('Enter a valid learning resource URL beginning with http:// or https://.')
        return
      }
    }

    setSaving(true)
    setError('')
    try {
      const created = await request('/roadmap-goals', jsonOptions('POST', {
        ...goalDraft,
        title,
        resourceUrl: url || null,
        deadline: goalDraft.deadline || null,
        studentId: Number(studentId)
      }))
      setGoals(previous => [...previous, created].sort((a, b) => (a.deadline || '').localeCompare(b.deadline || '')))
      setGoalDraft({ title: '', resourceUrl: '', deadline: '', status: 'Not Started' })
    } catch (saveError) {
      setError(`Could not save learning goal: ${saveError.message}`)
    } finally {
      setSaving(false)
    }
  }

  const updateGoal = async (goal, changes) => {
    setError('')
    try {
      const updated = await request(`/roadmap-goals/${goal.id}?studentId=${studentId}`, jsonOptions('PUT', { ...goal, ...changes }))
      setGoals(previous => previous.map(item => item.id === goal.id ? updated : item))
    } catch (updateError) {
      setError(`Could not update learning goal: ${updateError.message}`)
    }
  }

  const deleteGoal = async goal => {
    setError('')
    try {
      await request(`/roadmap-goals/${goal.id}?studentId=${studentId}`, { method: 'DELETE' })
      setGoals(previous => previous.filter(item => item.id !== goal.id))
    } catch (deleteError) {
      setError(`Could not delete learning goal: ${deleteError.message}`)
    }
  }

  const addApplication = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const created = await request('/applications', jsonOptions('POST', {
        ...applicationDraft,
        companyName: applicationDraft.companyName.trim(),
        jobRole: applicationDraft.jobRole.trim(),
        studentId: Number(studentId)
      }))
      setApplications(previous => [created, ...previous])
      setApplicationDraft({
        companyName: '', jobRole: '', applicationDate: new Date().toISOString().slice(0, 10), status: 'Applied'
      })
    } catch (saveError) {
      setError(`Could not save application: ${saveError.message}`)
    } finally {
      setSaving(false)
    }
  }

  const updateApplication = async (application, status) => {
    setError('')
    try {
      const updated = await request(`/applications/${application.id}?studentId=${studentId}`, jsonOptions('PUT', { ...application, status }))
      setApplications(previous => previous.map(item => item.id === application.id ? updated : item))
    } catch (updateError) {
      setError(`Could not update application: ${updateError.message}`)
    }
  }

  const deleteApplication = async application => {
    setError('')
    try {
      await request(`/applications/${application.id}?studentId=${studentId}`, { method: 'DELETE' })
      setApplications(previous => previous.filter(item => item.id !== application.id))
    } catch (deleteError) {
      setError(`Could not delete application: ${deleteError.message}`)
    }
  }

  const startGoalForSkill = skill => {
    setGoalDraft(previous => ({ ...previous, title: `Learn ${skill}` }))
    document.getElementById('learning-goal-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const skillAnalysis = (
    <section className="panel content-panel career-panel">
      <div className="career-section-heading">
        <div>
          <h2>Skill gap analysis</h2>
          <p>Compare your profile with the skills expected for your target role.</p>
        </div>
        <label className="career-role-select">
          Target career
          <select value={role} onChange={changeRole}>
            {Object.keys(CAREER_ROLES).map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div className="career-match-layout">
        <div className="career-match-ring" style={{ '--match': `${matchPercent}%` }}>
          <div><strong>{matchPercent}%</strong><span>skill match</span></div>
        </div>
        <div className="career-skill-summary">
          <div><strong>{matchedSkills.length}</strong><span>Skills you have</span></div>
          <div><strong>{missingSkills.length}</strong><span>Skills to develop</span></div>
          <p>Match = skills in your profile ÷ skills required for {role}.</p>
        </div>
      </div>
      <div className="career-skill-list">
        {requiredSkills.map(skill => {
          const hasSkill = currentSkills.has(skill.toLocaleLowerCase())
          return (
            <div className={`career-skill-row ${hasSkill ? 'is-matched' : 'is-missing'}`} key={skill}>
              <span className="career-skill-check">{hasSkill ? '✓' : '＋'}</span>
              <span>{skill}</span>
              <span className="career-skill-state">{hasSkill ? 'In your skills' : 'Gap'}</span>
              {!hasSkill && <button className="career-text-button" onClick={() => startGoalForSkill(skill)}>Add to roadmap</button>}
            </div>
          )
        })}
      </div>
      {missingSkills.length > 0 && (
        <p className="career-hint">Tip: add a missing skill to your profile after learning it to update your match.</p>
      )}
    </section>
  )

  const roadmapForm = (
    <section className="panel content-panel career-panel" id="learning-goal-form">
      <div className="career-section-heading">
        <div><h2>Create a learning goal</h2><p>Turn a skill gap into a practical next step.</p></div>
      </div>
      <form className="form-grid" onSubmit={addGoal}>
        <label className="field"><span>Learning goal</span><input required maxLength="160" placeholder="e.g. Build a React portfolio project" value={goalDraft.title} onChange={event => setGoalDraft({ ...goalDraft, title: event.target.value })} /></label>
        <label className="field"><span>Deadline</span><input type="date" value={goalDraft.deadline} onChange={event => setGoalDraft({ ...goalDraft, deadline: event.target.value })} /></label>
        <label className="field"><span>Learning resource URL (optional)</span><input type="url" placeholder="https://..." value={goalDraft.resourceUrl} onChange={event => setGoalDraft({ ...goalDraft, resourceUrl: event.target.value })} /></label>
        <label className="field"><span>Progress</span><select value={goalDraft.status} onChange={event => setGoalDraft({ ...goalDraft, status: event.target.value })}>{GOAL_STATUSES.map(status => <option key={status}>{status}</option>)}</select></label>
        <div className="form-actions"><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : '+ Add learning goal'}</button></div>
      </form>
    </section>
  )

  const roadmapList = (
    <section className="panel content-panel career-panel">
      <div className="career-section-heading">
        <div><h2>Your learning roadmap</h2><p>{completedGoals} completed · {inProgressGoals} in progress · {goals.length} total</p></div>
        <div className="career-mini-progress"><span style={{ width: `${goals.length ? completedGoals / goals.length * 100 : 0}%` }} /></div>
      </div>
      {goals.length === 0 ? <div className="career-empty">No learning goals yet. Add one above or pick a missing skill from your analysis.</div> : (
        <div className="career-record-list">
          {goals.map(goal => (
            <article className="career-record" key={goal.id}>
              <span className={`career-record-mark ${goal.status === 'Completed' ? 'complete' : ''}`}>{goal.status === 'Completed' ? '✓' : '↗'}</span>
              <div className="career-record-main">
                <strong>{goal.title}</strong>
                <span>{goal.deadline ? `Due ${goal.deadline}` : 'No deadline set'}{goal.resourceUrl ? ' · Resource available' : ''}</span>
              </div>
              {goal.resourceUrl && <a className="career-resource-link" href={goal.resourceUrl} target="_blank" rel="noopener noreferrer">Open resource ↗</a>}
              <select aria-label={`Progress for ${goal.title}`} value={goal.status} onChange={event => updateGoal(goal, { status: event.target.value })}>{GOAL_STATUSES.map(status => <option key={status}>{status}</option>)}</select>
              <button className="career-delete" aria-label={`Delete ${goal.title}`} onClick={() => deleteGoal(goal)}>×</button>
            </article>
          ))}
        </div>
      )}
    </section>
  )

  const applicationForm = (
    <section className="panel content-panel career-panel">
      <div className="career-section-heading"><div><h2>Log an application</h2><p>Keep every opportunity and follow-up in one place.</p></div></div>
      <form className="form-grid" onSubmit={addApplication}>
        <label className="field"><span>Company</span><input required maxLength="160" placeholder="Company name" value={applicationDraft.companyName} onChange={event => setApplicationDraft({ ...applicationDraft, companyName: event.target.value })} /></label>
        <label className="field"><span>Job or internship role</span><input required maxLength="160" placeholder="e.g. Software Engineer Intern" value={applicationDraft.jobRole} onChange={event => setApplicationDraft({ ...applicationDraft, jobRole: event.target.value })} /></label>
        <label className="field"><span>Application date</span><input required type="date" value={applicationDraft.applicationDate} onChange={event => setApplicationDraft({ ...applicationDraft, applicationDate: event.target.value })} /></label>
        <label className="field"><span>Status</span><select value={applicationDraft.status} onChange={event => setApplicationDraft({ ...applicationDraft, status: event.target.value })}>{APPLICATION_STATUSES.map(status => <option key={status}>{status}</option>)}</select></label>
        <div className="form-actions"><button className="primary-button" disabled={saving}>{saving ? 'Saving…' : '+ Add application'}</button></div>
      </form>
    </section>
  )

  const applicationList = (
    <section className="panel content-panel career-panel">
      <div className="career-section-heading"><div><h2>Application tracker</h2><p>{applications.length} opportunities tracked</p></div></div>
      {applications.length === 0 ? <div className="career-empty">Applications you add will appear here.</div> : (
        <div className="career-record-list">
          {applications.map(application => (
            <article className="career-record" key={application.id}>
              <span className="career-record-mark">↗</span>
              <div className="career-record-main"><strong>{application.jobRole}</strong><span>{application.companyName} · Applied {application.applicationDate}</span></div>
              <select aria-label={`Status for ${application.jobRole} at ${application.companyName}`} value={application.status} onChange={event => updateApplication(application, event.target.value)}>{APPLICATION_STATUSES.map(status => <option key={status}>{status}</option>)}</select>
              <button className="career-delete" aria-label={`Delete ${application.jobRole} at ${application.companyName}`} onClick={() => deleteApplication(application)}>×</button>
            </article>
          ))}
        </div>
      )}
    </section>
  )

  if (loading) return <div className="panel career-panel career-loading">Loading your career data…</div>

  return (
    <div className="career-development">
      {error && <div className="career-error" role="alert"><span>{error}</span><button onClick={retryLoad}>Retry loading</button></div>}
      {activePage === 'Skill Gap Analysis' && skillAnalysis}
      {activePage === 'Learning Roadmap' && <>{skillAnalysis}{roadmapForm}{roadmapList}</>}
      {activePage === 'Application Tracking' && <>{applicationForm}{applicationList}</>}
      {activePage === 'Career Development Dashboard' && (
        <>
          <section className="career-overview-grid">
            <article className="career-overview-card"><span>Target role match</span><strong>{matchPercent}%</strong><small>{role} · {missingSkills.length} skills to build</small></article>
            <article className="career-overview-card"><span>Learning progress</span><strong>{completedGoals}<small> / {goals.length}</small></strong><small>Goals completed</small></article>
            <article className="career-overview-card"><span>Applications</span><strong>{applications.length}</strong><small>{applications.filter(application => application.status === 'Interview').length} interviews</small></article>
          </section>
          {skillAnalysis}
          <section className="panel content-panel career-panel">
            <div className="career-section-heading"><div><h2>Learning progress</h2><p>Current status of your roadmap goals.</p></div><button className="career-text-button" onClick={() => onNavigate('Learning Roadmap')}>Open roadmap →</button></div>
            <div className="career-progress-stats">
              {GOAL_STATUSES.map(status => {
                const count = goals.filter(goal => goal.status === status).length
                return <div key={status}><div><span>{status}</span><strong>{count}</strong></div><div className="career-progress-track"><i style={{ width: `${goals.length ? count / goals.length * 100 : 0}%` }} /></div></div>
              })}
            </div>
          </section>
          <section className="panel content-panel career-panel">
            <div className="career-section-heading"><div><h2>Application pipeline</h2><p>Your opportunities grouped by their latest status.</p></div><button className="career-text-button" onClick={() => onNavigate('Application Tracking')}>Open tracker →</button></div>
            <div className="career-pipeline">
              {applicationCounts.map(item => <div key={item.status} className="career-pipeline-item"><strong>{item.count}</strong><span>{item.status}</span><i style={{ height: `${Math.max(item.count ? Math.min(item.count / Math.max(applications.length, 1) * 100, 100) : 5, 5)}%` }} /></div>)}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default CareerDevelopment
