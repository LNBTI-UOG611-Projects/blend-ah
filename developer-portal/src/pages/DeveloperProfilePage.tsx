
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  ApiError,
  getMyDeveloperProfile,
  registerDeveloper,
  updateMyDeveloperProfile,
  type DeveloperProfile,
  type DeveloperRegistrationRequest,
} from '../services/developerService'

const emptyForm: DeveloperRegistrationRequest = {
  developerType: 'INDIVIDUAL',
  organizationName: '',
  contactPersonName: '',
  contactNumber: '',
  country: '',
  address: '',
  portfolioUrl: '',
  description: '',
}

export default function DeveloperProfilePage() {
  const { token } = useAuth()

  const [profile, setProfile] = useState<DeveloperProfile | null>(null)
  const [form, setForm] = useState<DeveloperRegistrationRequest>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function loadProfile() {
      if (!token) {
        setError('Please log in again.')
        setLoading(false)
        return
      }

      try {
        const data = await getMyDeveloperProfile(token)
        setProfile(data)
        setForm({
          developerType: data.developerType as 'INDIVIDUAL' | 'COMPANY',
          organizationName: data.organizationName ?? '',
          contactPersonName: data.contactPersonName ?? '',
          contactNumber: data.contactNumber ?? '',
          country: data.country ?? '',
          address: data.address ?? '',
          portfolioUrl: data.portfolioUrl ?? '',
          description: data.description ?? '',
        })
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setProfile(null)
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load profile.')
        }
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [token])

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!token) {
      setError('Please log in again.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const requestData: DeveloperRegistrationRequest = {
      ...form,
      organizationName:
        form.developerType === 'COMPANY'
          ? form.organizationName?.trim()
          : undefined,
      contactPersonName:
        form.developerType === 'COMPANY'
          ? form.contactPersonName?.trim()
          : undefined,
      contactNumber: form.contactNumber.trim(),
      country: form.country.trim(),
      address: form.address.trim(),
      portfolioUrl: form.portfolioUrl?.trim() || undefined,
      description: form.description.trim(),
    }

    try {
      if (profile) {
        const updatedProfile = await updateMyDeveloperProfile(requestData, token)
        setProfile(updatedProfile)
        setForm({
          developerType: updatedProfile.developerType as 'INDIVIDUAL' | 'COMPANY',
          organizationName: updatedProfile.organizationName ?? '',
          contactPersonName: updatedProfile.contactPersonName ?? '',
          contactNumber: updatedProfile.contactNumber ?? '',
          country: updatedProfile.country ?? '',
          address: updatedProfile.address ?? '',
          portfolioUrl: updatedProfile.portfolioUrl ?? '',
          description: updatedProfile.description ?? '',
        })
        setEditing(false)
        setSuccess('Developer profile updated successfully.')
      } else {
        await registerDeveloper(requestData, token)
        const newProfile = await getMyDeveloperProfile(token)
        setProfile(newProfile)
        setSuccess('Developer registration submitted successfully.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <section className="page-content">
        <p>Loading developer profile...</p>
      </section>
    )
  }

  const showForm = !profile || editing

  return (
    <section className="page-content">
      <div className="section-heading">
        <div>
          <h2>Developer Profile</h2>
          <p>Manage your developer account information.</p>
        </div>
      </div>

      {error && <div className="profile-message error-message">{error}</div>}
      {success && <div className="profile-message success-message">{success}</div>}

      {profile && !editing && (
        <div className="content-card developer-profile-card">
          <div className="profile-header">
            <div>
              <h3>{profile.fullName}</h3>
              <p>{profile.email}</p>
            </div>
            <span className="profile-status">{profile.status}</span>
          </div>

          <div className="profile-details">
            <div><strong>Developer Type</strong><span>{profile.developerType}</span></div>
            {profile.organizationName && (
              <div><strong>Organization</strong><span>{profile.organizationName}</span></div>
            )}
            {profile.contactPersonName && (
              <div><strong>Contact Person</strong><span>{profile.contactPersonName}</span></div>
            )}
            <div><strong>Contact Number</strong><span>{profile.contactNumber}</span></div>
            <div><strong>Country</strong><span>{profile.country}</span></div>
            <div><strong>Address</strong><span>{profile.address}</span></div>
            <div><strong>Portfolio URL</strong><span>{profile.portfolioUrl || 'Not provided'}</span></div>
            <div><strong>Description</strong><span>{profile.description}</span></div>
          </div>

          {profile.rejectionReason && (
            <p className="rejection-reason">
              <strong>Rejection reason:</strong> {profile.rejectionReason}
            </p>
          )}

          <button
            className="primary-button"
            onClick={() => {
              setError('')
              setSuccess('')
              setEditing(true)
            }}
          >
            Edit Profile
          </button>
        </div>
      )}

      {showForm && (
        <form className="content-card developer-profile-form" onSubmit={handleSubmit}>
          <h3>{profile ? 'Edit Developer Profile' : 'Developer Registration'}</h3>
          <p className="form-description">
            {profile
              ? 'Update your developer account details.'
              : 'Complete this form to register as a developer.'}
          </p>

          <label htmlFor="developerType">Developer Type</label>
          <select
            id="developerType"
            name="developerType"
            value={form.developerType}
            onChange={handleChange}
            required
          >
            <option value="INDIVIDUAL">Individual</option>
            <option value="COMPANY">Company</option>
          </select>

          {form.developerType === 'COMPANY' && (
            <>
              <label htmlFor="organizationName">Organization Name</label>
              <input
                id="organizationName"
                name="organizationName"
                value={form.organizationName ?? ''}
                onChange={handleChange}
                required
                maxLength={255}
              />

              <label htmlFor="contactPersonName">Contact Person Name</label>
              <input
                id="contactPersonName"
                name="contactPersonName"
                value={form.contactPersonName ?? ''}
                onChange={handleChange}
                required
                maxLength={255}
              />
            </>
          )}

          <label htmlFor="contactNumber">Contact Number</label>
          <input
            id="contactNumber"
            name="contactNumber"
            value={form.contactNumber}
            onChange={handleChange}
            required
            maxLength={30}
          />

          <label htmlFor="country">Country</label>
          <input
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            maxLength={100}
          />

          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            value={form.address}
            onChange={handleChange}
            required
            rows={3}
          />

          <label htmlFor="portfolioUrl">Portfolio URL (Optional)</label>
          <input
            id="portfolioUrl"
            name="portfolioUrl"
            type="url"
            value={form.portfolioUrl ?? ''}
            onChange={handleChange}
          />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={4}
          />

          <div className="profile-form-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : profile
                  ? 'Update Profile'
                  : 'Submit Registration'}
            </button>

            {profile && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setEditing(false)
                  setError('')
                  setSuccess('')
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  )
}
