
import { useEffect, useMemo, useState } from 'react'
import { getUsers } from '../services/userService'
import { sendNotification } from '../services/notificationService'
import type { User } from '../types/user'
import type {
  NotificationTargetType,
  SendNotificationResponse,
} from '../types/notification'
import './Notifications.css'

export default function Notifications() {
  const [users, setUsers] = useState<User[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [userError, setUserError] = useState('')

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [targetType, setTargetType] =
    useState<NotificationTargetType>('ALL_ACTIVE_USERS')
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const [search, setSearch] = useState('')

  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] =
    useState<SendNotificationResponse | null>(null)

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(() => setUserError('Unable to load registered users.'))
      .finally(() => setLoadingUsers(false))
  }, [])

  const activeUsers = useMemo(
    () => users.filter(user => user.userStatus),
    [users]
  )

  const filteredUsers = useMemo(
    () =>
      activeUsers.filter(user =>
        `${user.fullName} ${user.email}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [activeUsers, search]
  )

  function toggleUser(userId: string) {
    setSelectedUserIds(previous =>
      previous.includes(userId)
        ? previous.filter(id => id !== userId)
        : [...previous, userId]
    )
    setResult(null)
  }

  function selectAllVisible() {
    const visibleIds = filteredUsers.map(user => user.userId)

    setSelectedUserIds(previous =>
      Array.from(new Set([...previous, ...visibleIds]))
    )
    setResult(null)
  }

  function clearSelection() {
    setSelectedUserIds([])
    setResult(null)
  }

  async function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setResult(null)

    if (!title.trim() || !body.trim()) {
      setError('Please enter both a notification title and message.')
      return
    }

    if (targetType === 'SELECTED_USERS' && selectedUserIds.length === 0) {
      setError('Please select at least one active user.')
      return
    }

    const recipientDescription =
      targetType === 'ALL_ACTIVE_USERS'
        ? `all ${activeUsers.length} active users`
        : `${selectedUserIds.length} selected users`

    if (!window.confirm(`Send this notification to ${recipientDescription}?`)) {
      return
    }

    setSending(true)

    try {
      const response = await sendNotification({
        title: title.trim(),
        body: body.trim(),
        targetType,
        userIds:
          targetType === 'SELECTED_USERS' ? selectedUserIds : [],
      })

      setResult(response)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send the notification.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Send platform announcements to Blend-ah users.</p>
        </div>
      </header>

      <div className="notification-card">
        <div className="notification-card-heading">
          <div>
            <h2>Compose notification</h2>
            <p>Create and distribute a platform notification.</p>
          </div>
          <span className="notification-count">
            {activeUsers.length} active users
          </span>
        </div>

        <form onSubmit={handleSend}>
          <div className="notification-field">
            <label htmlFor="notification-title">
              Notification title
            </label>
            <input
              id="notification-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={event => {
                setTitle(event.target.value)
                setResult(null)
              }}
              placeholder="e.g. Important platform update"
              required
            />
            <span className="field-counter">
              {title.length}/120
            </span>
          </div>

          <div className="notification-field">
            <label htmlFor="notification-body">
              Message
            </label>
            <textarea
              id="notification-body"
              maxLength={1000}
              rows={5}
              value={body}
              onChange={event => {
                setBody(event.target.value)
                setResult(null)
              }}
              placeholder="Write your notification message..."
              required
            />
            <span className="field-counter">
              {body.length}/1000
            </span>
          </div>

          <div className="notification-field">
            <label>Recipients</label>

            <div className="recipient-options">
              <label className="recipient-option">
                <input
                  type="radio"
                  name="targetType"
                  checked={targetType === 'ALL_ACTIVE_USERS'}
                  onChange={() => {
                    setTargetType('ALL_ACTIVE_USERS')
                    setResult(null)
                  }}
                />
                <span>
                  <strong>All active users</strong>
                  <small>
                    Send to every active user with a registered device.
                  </small>
                </span>
              </label>

              <label className="recipient-option">
                <input
                  type="radio"
                  name="targetType"
                  checked={targetType === 'SELECTED_USERS'}
                  onChange={() => {
                    setTargetType('SELECTED_USERS')
                    setResult(null)
                  }}
                />
                <span>
                  <strong>Selected users</strong>
                  <small>Choose specific active users.</small>
                </span>
              </label>
            </div>
          </div>

          {targetType === 'SELECTED_USERS' && (
            <div className="user-picker">
              <div className="user-picker-toolbar">
                <div>
                  <strong>Select recipients</strong>
                  <span>
                    {selectedUserIds.length} selected
                  </span>
                </div>

                <div className="user-picker-actions">
                  <button
                    type="button"
                    onClick={selectAllVisible}
                    disabled={filteredUsers.length === 0}
                  >
                    Select visible
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={selectedUserIds.length === 0}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <input
                className="user-search"
                type="search"
                placeholder="Search by name or email..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />

              {loadingUsers ? (
                <p className="picker-message">Loading users...</p>
              ) : userError ? (
                <p className="picker-error">{userError}</p>
              ) : filteredUsers.length === 0 ? (
                <p className="picker-message">No active users found.</p>
              ) : (
                <div className="user-picker-list">
                  {filteredUsers.map(user => (
                    <label
                      className="user-picker-item"
                      key={user.userId}
                    >
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(user.userId)}
                        onChange={() => toggleUser(user.userId)}
                      />
                      <span>
                        <strong>{user.fullName}</strong>
                        <small>{user.email}</small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="notification-error" role="alert">
              {error}
            </div>
          )}

          <div className="notification-submit">
            <button
              type="submit"
              disabled={
                sending ||
                loadingUsers ||
                !!userError ||
                (targetType === 'ALL_ACTIVE_USERS' &&
                  activeUsers.length === 0)
              }
            >
              {sending ? 'Sending...' : 'Send notification'}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="notification-result">
          <div className="result-heading">
            <div>
              <h2>Notification processed</h2>
              <p>
                Delivery results from Firebase Cloud Messaging.
              </p>
            </div>
            <span className="result-id">
              ID: {result.notificationId}
            </span>
          </div>

          <div className="result-stats">
            <div>
              <strong>{result.totalDevices}</strong>
              <span>Total devices</span>
            </div>
            <div className="success-stat">
              <strong>{result.successfulDeliveries}</strong>
              <span>Successful</span>
            </div>
            <div className="failure-stat">
              <strong>{result.failedDeliveries}</strong>
              <span>Failed</span>
            </div>
          </div>

          <p className="result-note">
            Successful means Firebase accepted the message for delivery.
            It does not confirm that every device displayed it.
          </p>
        </div>
      )}
    </div>
  )
}
