import { useCallback, useEffect, useState } from 'react'

const API = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/certificates`
const MAX_FILE_SIZE = 10 * 1024 * 1024

const inputStyle = {
  width: '100%', padding: '11px 12px', border: '1px solid #d7deea',
  borderRadius: 9, font: 'inherit', boxSizing: 'border-box', background: '#fff'
}
const labelStyle = { display: 'grid', gap: 7, fontWeight: 600, color: '#344054', fontSize: 14 }
const buttonStyle = {
  border: 0, borderRadius: 9, padding: '11px 16px', fontWeight: 700,
  cursor: 'pointer', background: '#3157d5', color: '#fff'
}

async function request(url, options = {}) {
  const response = await fetch(url, options)
  const body = await response.text()
  if (!response.ok) throw new Error(body || `Request failed (${response.status})`)
  if (!body) return null
  try { return JSON.parse(body) } catch { return body }
}

function statusInfo(status) {
  const value = (status || 'NOT_VERIFIED').toUpperCase()
  if (value === 'VERIFIED') return { label: 'Verified', color: '#067647', background: '#ecfdf3' }
  if (value === 'REJECTED') return { label: 'Rejected', color: '#b42318', background: '#fef3f2' }
  if (value === 'PENDING_REVIEW' || value === 'MANUAL_REVIEW_REQUIRED') {
    return { label: 'Pending manual review', color: '#9a6700', background: '#fffaeb' }
  }
  return { label: 'Not verified', color: '#475467', background: '#f2f4f7' }
}

export default function CertificateVerification({ studentId }) {
  const [certificates, setCertificates] = useState([])
  const [certificateName, setCertificateName] = useState('')
  const [certificateId, setCertificateId] = useState('')
  const [issuerName, setIssuerName] = useState('')
  const [verificationUrl, setVerificationUrl] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [savingId, setSavingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({ certificateId: '', issuerName: '', verificationUrl: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadCertificates = useCallback(async () => {
    if (!studentId) {
      setCertificates([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const data = await request(`${API}/${encodeURIComponent(studentId)}`)
      setCertificates(Array.isArray(data) ? data : [])
      setError('')
    } catch (err) {
      setError(`Could not load certificates: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => { loadCertificates() }, [loadCertificates])

  const uploadCertificate = async event => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!studentId) return setError('Please sign in again. Your student ID is missing.')
    if (!certificateName.trim()) return setError('Enter a certificate name.')
    if (!file) return setError('Choose a PDF file.')
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return setError('Only PDF files are accepted.')
    }
    if (file.size > MAX_FILE_SIZE) return setError('The PDF must be 10 MB or smaller.')
    if (verificationUrl.trim()) {
      try {
        const url = new URL(verificationUrl.trim())
        if (url.protocol !== 'https:') throw new Error()
      } catch {
        return setError('The verification link must be a valid HTTPS URL.')
      }
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('certificateName', certificateName.trim())
    formData.append('studentId', studentId)
    if (certificateId.trim()) formData.append('certificateId', certificateId.trim())
    if (issuerName.trim()) formData.append('issuerName', issuerName.trim())
    if (verificationUrl.trim()) formData.append('verificationUrl', verificationUrl.trim())

    setUploading(true)
    try {
      await request(`${API}/upload`, { method: 'POST', body: formData })
      setCertificateName('')
      setCertificateId('')
      setIssuerName('')
      setVerificationUrl('')
      setFile(null)
      event.target.reset()
      setMessage('Certificate uploaded. It is saved as pending manual review; it has not been authenticated yet.')
      await loadCertificates()
    } catch (err) {
      setError(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const beginEdit = item => {
    setEditingId(item.id)
    setEditForm({
      certificateId: item.certificateId || '',
      issuerName: item.issuerName || '',
      verificationUrl: item.verificationUrl || ''
    })
  }

  const saveDetails = async id => {
    setError('')
    setMessage('')
    if (editForm.verificationUrl.trim()) {
      try {
        const url = new URL(editForm.verificationUrl.trim())
        if (url.protocol !== 'https:') throw new Error()
      } catch {
        return setError('The verification link must be a valid HTTPS URL.')
      }
    }
    setSavingId(id)
    try {
      await request(`${API}/${id}/verification-details`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      })
      setEditingId(null)
      setMessage('Certificate details updated. The certificate remains unverified until the issuer confirms it.')
      await loadCertificates()
    } catch (err) {
      setError(`Could not update details: ${err.message}`)
    } finally {
      setSavingId(null)
    }
  }

  const deleteCertificate = async id => {
    if (!window.confirm('Delete this certificate and its uploaded PDF?')) return
    setError('')
    try {
      await request(`${API}/${id}`, { method: 'DELETE' })
      setCertificates(current => current.filter(item => item.id !== id))
      setMessage('Certificate deleted.')
    } catch (err) {
      setError(`Delete failed: ${err.message}`)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <section className="panel content-panel">
        <h2 style={{ marginTop: 0 }}>Upload a certificate</h2>
        <p style={{ color: '#667085', marginTop: -6 }}>Add the certificate details and its original PDF. Maximum file size: 10 MB.</p>
        <form onSubmit={uploadCertificate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <label style={labelStyle}>Certificate name
            <input style={inputStyle} value={certificateName} onChange={e => setCertificateName(e.target.value)} placeholder="e.g. Java Programming" required />
          </label>
          <label style={labelStyle}>Certificate ID / credential number
            <input style={inputStyle} value={certificateId} onChange={e => setCertificateId(e.target.value)} placeholder="Enter ID if available" />
          </label>
          <label style={labelStyle}>Issuing organisation
            <input style={inputStyle} value={issuerName} onChange={e => setIssuerName(e.target.value)} placeholder="e.g. NPTEL, Coursera" />
          </label>
          <label style={labelStyle}>Official verification URL (HTTPS)
            <input style={inputStyle} type="url" value={verificationUrl} onChange={e => setVerificationUrl(e.target.value)} placeholder="https://issuer.example/verify" />
          </label>
          <label style={labelStyle}>Certificate PDF
            <input style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} required />
          </label>
          <div style={{ display: 'flex', alignItems: 'end' }}>
            <button style={buttonStyle} type="submit" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload certificate'}</button>
          </div>
        </form>
        <p style={{ color: '#667085', fontSize: 12, marginBottom: 0 }}>Providing an issuer URL does not itself prove authenticity. Verification must be confirmed by the issuing organisation.</p>
      </section>

      {error && <div role="alert" style={{ padding: 12, borderRadius: 8, color: '#b42318', background: '#fef3f2' }}>{error}</div>}
      {message && <div role="status" style={{ padding: 12, borderRadius: 8, color: '#175cd3', background: '#eff8ff' }}>{message}</div>}

      <section className="panel content-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div><h2 style={{ margin: 0 }}>Your certificates</h2><p style={{ color: '#667085', margin: '5px 0 0' }}>{certificates.length} uploaded</p></div>
          <button type="button" onClick={loadCertificates} style={{ ...buttonStyle, background: '#eef2ff', color: '#3448a5' }}>Refresh</button>
        </div>
        {loading ? <p>Loading certificates…</p> : certificates.length === 0 ? <p style={{ color: '#667085' }}>No certificates uploaded yet.</p> : (
          <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
            {certificates.map(item => {
              const status = statusInfo(item.verificationStatus)
              return <article key={item.id} style={{ border: '1px solid #e4e7ec', borderRadius: 12, padding: 16, display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, flexWrap: 'wrap' }}>
                  <div><h3 style={{ margin: '0 0 5px' }}>{item.certificateName}</h3><div style={{ color: '#667085', fontSize: 13 }}>{item.fileName || 'PDF certificate'}</div></div>
                  <span style={{ color: status.color, background: status.background, padding: '6px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{status.label}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8, color: '#475467', fontSize: 13 }}>
                  <div><b>Certificate ID:</b> {item.certificateId || 'Not provided'}</div>
                  <div><b>Issuer:</b> {item.issuerName || 'Not provided'}</div>
                  <div><b>Verified on:</b> {item.verificationStatus === 'VERIFIED' && item.verifiedAt ? new Date(item.verifiedAt).toLocaleDateString() : 'Not verified'}</div>
                </div>
                {item.verificationUrl && <a href={item.verificationUrl} target="_blank" rel="noreferrer" style={{ color: '#3157d5', overflowWrap: 'anywhere' }}>Open issuer verification page</a>}
                {item.verificationMessage && <p style={{ margin: 0, color: '#667085', fontSize: 13 }}>{item.verificationMessage}</p>}
                {editingId === item.id ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                  <input style={inputStyle} aria-label="Certificate ID" placeholder="Certificate ID" value={editForm.certificateId} onChange={e => setEditForm(v => ({ ...v, certificateId: e.target.value }))} />
                  <input style={inputStyle} aria-label="Issuer name" placeholder="Issuer name" value={editForm.issuerName} onChange={e => setEditForm(v => ({ ...v, issuerName: e.target.value }))} />
                  <input style={inputStyle} aria-label="Verification URL" placeholder="https://..." value={editForm.verificationUrl} onChange={e => setEditForm(v => ({ ...v, verificationUrl: e.target.value }))} />
                  <div style={{ display: 'flex', gap: 8 }}><button type="button" style={buttonStyle} disabled={savingId === item.id} onClick={() => saveDetails(item.id)}>{savingId === item.id ? 'Saving…' : 'Save details'}</button><button type="button" onClick={() => setEditingId(null)}>Cancel</button></div>
                </div> : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" style={buttonStyle} onClick={() => window.open(`${API}/view/${item.id}`, '_blank', 'noopener,noreferrer')}>View PDF</button>
                  <button type="button" onClick={() => beginEdit(item)} style={{ ...buttonStyle, background: '#eef2ff', color: '#3448a5' }}>Edit issuer details</button>
                  <button type="button" onClick={() => deleteCertificate(item.id)} style={{ ...buttonStyle, background: '#fff1f0', color: '#b42318' }}>Delete</button>
                </div>}
              </article>
            })}
          </div>
        )}
      </section>
    </div>
  )
}
