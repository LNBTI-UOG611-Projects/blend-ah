
import { useEffect, useMemo, useState } from 'react'
import type { Developer } from '../types/developer'
import {
  getDevelopers,
  approveDeveloper,
  rejectDeveloper,
} from '../services/developerService'
import './DeveloperManagement.css'

type StatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'

export default function DeveloperManagement() {
  const [developers, setDevelopers] = useState<Developer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [selectedDeveloper, setSelectedDeveloper] = useState<Developer | null>(null)
  const [rejectingDeveloper, setRejectingDeveloper] = useState<Developer | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  async function loadDevelopers() {
    setLoading(true)
    setError('')

    try {
      const data = await getDevelopers(statusFilter)
      setDevelopers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load developers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDevelopers()
  }, [statusFilter])

  const filteredDevelopers = useMemo(() => {
    const term = search.toLowerCase().trim()

    return developers.filter((developer) =>
      [
        developer.fullName,
        developer.email,
        developer.organizationName ?? '',
        developer.contactNumber,
        developer.country,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term)
    )
  }, [developers, search])

  async function handleApprove(developer: Developer) {
    if (!window.confirm(`Approve developer application from ${developer.fullName}?`)) {
      return
    }

    setUpdatingId(developer.developerId)
    setError('')

    try {
      await approveDeveloper(developer.developerId)
      await loadDevelopers()
      setSelectedDeveloper(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to approve developer.')
    } finally {
      setUpdatingId(null)
    }
  }

  async function handleReject() {
    if (!rejectingDeveloper || !rejectionReason.trim()) {
      return
    }

    setUpdatingId(rejectingDeveloper.developerId)
    setError('')

    try {
      await rejectDeveloper(
        rejectingDeveloper.developerId,
        rejectionReason.trim()
      )

      setRejectingDeveloper(null)
      setRejectionReason('')
      setSelectedDeveloper(null)
      await loadDevelopers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reject developer.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="developers-page">
      <header className="developers-header">
        <div>
          <h1>Developer Management</h1>
          <p>Review and manage developer registration applications.</p>
        </div>

        <button className="refresh-btn" onClick={() => void loadDevelopers()}>
          Refresh
        </button>
      </header>

      <div className="developer-stats">
        <div className="developer-stat">
          <span>Total applications</span>
          <strong>{developers.length}</strong>
        </div>
        <div className="developer-stat">
          <span>Pending applications</span>
          <strong>{developers.filter(d => d.status === 'PENDING').length}</strong>
        </div>
        <div className="developer-stat">
          <span>Approved</span>
          <strong>{developers.filter(d => d.status === 'APPROVED').length}</strong>
        </div>
        <div className="developer-stat">
          <span>Rejected</span>
          <strong>{developers.filter(d => d.status === 'REJECTED').length}</strong>
        </div>
      </div>

      <section className="developers-card">
        <div className="developers-toolbar">
          <div>
            <h2>Developer Applications</h2>
            <p>{filteredDevelopers.length} application(s) found</p>
          </div>

          <input
            type="search"
            placeholder="Search developers..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="developer-filters">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map(status => (
            <button
              key={status}
              className={statusFilter === status ? 'selected' : ''}
              onClick={() => setStatusFilter(status)}
            >
              {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {error && <div className="developer-error">{error}</div>}

        {loading ? (
          <p className="developer-message">Loading developer applications...</p>
        ) : (
          <div className="developer-table-wrapper">
            <table className="developer-table">
              <thead>
                <tr>
                  <th>Developer</th>
                  <th>Type</th>
                  <th>Country</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDevelopers.map(developer => (
                  <tr key={developer.developerId}>
                    <td>
                      <strong>{developer.organizationName || developer.fullName}</strong>
                      <small>{developer.email}</small>
                    </td>
                    <td>{developer.developerType}</td>
                    <td>{developer.country}</td>
                    <td>
                      {developer.createdAt
                        ? new Date(developer.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <span className={`developer-status ${developer.status.toLowerCase()}`}>
                        {developer.status}
                      </span>
                    </td>
                    <td className="developer-actions">
                      <button
                        className="details-btn"
                        onClick={() => setSelectedDeveloper(developer)}
                      >
                        Details
                      </button>

                      {developer.status === 'PENDING' && (
                        <>
                          <button
                            className="approve-btn"
                            disabled={updatingId === developer.developerId}
                            onClick={() => void handleApprove(developer)}
                          >
                            Approve
                          </button>
                          <button
                            className="reject-btn"
                            disabled={updatingId === developer.developerId}
                            onClick={() => {
                              setRejectingDeveloper(developer)
                              setRejectionReason('')
                            }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredDevelopers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="empty-developers">
                      No developer applications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedDeveloper && (
        <div className="developer-modal-overlay" onClick={() => setSelectedDeveloper(null)}>
          <section
            className="developer-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="developer-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="developer-modal-header">
              <div>
                <h2 id="developer-details-title">Developer Details</h2>
                <p>Registration application information</p>
              </div>
              <button onClick={() => setSelectedDeveloper(null)}>×</button>
            </div>

            <div className="developer-details-grid">
              <div><span>Developer name</span><strong>{selectedDeveloper.fullName}</strong></div>
              <div><span>Email</span><strong>{selectedDeveloper.email}</strong></div>
              <div><span>Developer type</span><strong>{selectedDeveloper.developerType}</strong></div>
              <div><span>Organization</span><strong>{selectedDeveloper.organizationName || '—'}</strong></div>
              <div><span>Contact person</span><strong>{selectedDeveloper.contactPersonName || '—'}</strong></div>
              <div><span>Contact number</span><strong>{selectedDeveloper.contactNumber}</strong></div>
              <div><span>Country</span><strong>{selectedDeveloper.country}</strong></div>
              <div><span>Address</span><strong>{selectedDeveloper.address}</strong></div>
              <div className="detail-full"><span>Portfolio</span>
                <strong>
                  {selectedDeveloper.portfolioUrl ? (
                    <a href={selectedDeveloper.portfolioUrl} target="_blank" rel="noreferrer">
                      {selectedDeveloper.portfolioUrl}
                    </a>
                  ) : '—'}
                </strong>
              </div>
              <div className="detail-full"><span>Description</span><strong>{selectedDeveloper.description}</strong></div>
              <div><span>Status</span><strong>{selectedDeveloper.status}</strong></div>
              <div><span>Submitted</span><strong>
                {selectedDeveloper.createdAt
                  ? new Date(selectedDeveloper.createdAt).toLocaleString()
                  : '—'}
              </strong></div>

              {selectedDeveloper.rejectionReason && (
                <div className="detail-full">
                  <span>Rejection reason</span>
                  <strong>{selectedDeveloper.rejectionReason}</strong>
                </div>
              )}
            </div>

            {selectedDeveloper.status === 'PENDING' && (
              <div className="developer-modal-actions">
                <button
                  className="approve-btn"
                  disabled={updatingId === selectedDeveloper.developerId}
                  onClick={() => void handleApprove(selectedDeveloper)}
                >
                  Approve application
                </button>
                <button
                  className="reject-btn"
                  onClick={() => {
                    setRejectingDeveloper(selectedDeveloper)
                    setRejectionReason('')
                  }}
                >
                  Reject application
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {rejectingDeveloper && (
        <div className="developer-modal-overlay">
          <section className="developer-modal rejection-modal" role="dialog" aria-modal="true">
            <div className="developer-modal-header">
              <div>
                <h2>Reject Application</h2>
                <p>{rejectingDeveloper.fullName}</p>
              </div>
              <button onClick={() => setRejectingDeveloper(null)}>×</button>
            </div>

            <label htmlFor="rejection-reason">Reason for rejection</label>
            <textarea
              id="rejection-reason"
              rows={5}
              maxLength={1000}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Explain why this application is being rejected..."
            />

            <div className="rejection-actions">
              <button
                className="cancel-btn"
                onClick={() => setRejectingDeveloper(null)}
              >
                Cancel
              </button>
              <button
                className="reject-btn"
                disabled={!rejectionReason.trim() || updatingId === rejectingDeveloper.developerId}
                onClick={() => void handleReject()}
              >
                {updatingId === rejectingDeveloper.developerId ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
