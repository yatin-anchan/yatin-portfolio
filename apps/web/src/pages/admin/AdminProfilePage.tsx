
import { useEffect, useState, type FormEvent } from 'react';

import {
  adminApiRequest,
  AdminApiError,
} from '../../lib/adminAuthApi';

import './AdminProfilePage.css';

interface AboutContent {
  version: 1;
  blocks: Array<{
    type: 'heading' | 'paragraph' | 'image' | 'list' | 'code';
    [key: string]: unknown;
  }>;
}

type AvailabilityStatus = 'available' | 'employed' | 'unavailable';

interface ProfileForm {
  fullName: string;
  professionalTitle: string;
  tagline: string;
  profileImageUrl: string;
  coverImageUrl: string;
  shortBio: string;
  aboutContent: AboutContent | null;
  email: string;
  isEmailVisible: boolean;
  phone: string;
  isPhoneVisible: boolean;
  location: string;
  resumeUrl: string;
  availabilityStatus: AvailabilityStatus;
  yearsOfExperience: string;
  seoTitle: string;
  seoDescription: string;
}

interface ProfileResponse {
  data: Partial<ProfileForm> | null;
  message?: string;
}

const emptyProfile: ProfileForm = {
  fullName: '',
  professionalTitle: '',
  tagline: '',
  profileImageUrl: '',
  coverImageUrl: '',
  shortBio: '',
  aboutContent: null,
  email: '',
  isEmailVisible: true,
  phone: '',
  isPhoneVisible: false,
  location: '',
  resumeUrl: '',
  availabilityStatus: 'available',
  yearsOfExperience: '',
  seoTitle: '',
  seoDescription: '',
};

function normalizeProfile(
  profile: Partial<ProfileForm> | null,
): ProfileForm {
  if (!profile) return { ...emptyProfile };

  return {
    ...emptyProfile,
    ...profile,
    tagline: profile.tagline ?? '',
    profileImageUrl: profile.profileImageUrl ?? '',
    coverImageUrl: profile.coverImageUrl ?? '',
    shortBio: profile.shortBio ?? '',
    email: profile.email ?? '',
    phone: profile.phone ?? '',
    location: profile.location ?? '',
    resumeUrl: profile.resumeUrl ?? '',
    yearsOfExperience:
      profile.yearsOfExperience == null
        ? ''
        : String(profile.yearsOfExperience),
    seoTitle: profile.seoTitle ?? '',
    seoDescription: profile.seoDescription ?? '',
    aboutContent: profile.aboutContent ?? null,
  };
}

function optionalValue(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

export default function AdminProfilePage() {
  const [form, setForm] = useState<ProfileForm>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response =
          await adminApiRequest<ProfileResponse>(
            '/api/admin/portfolio/profile',
          );

        if (!active) return;

        setForm(normalizeProfile(response.data));
      } catch (err) {
        if (!active) return;

        if (err instanceof AdminApiError && err.status === 401) {
          window.location.replace('/admin/login');
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load profile.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof ProfileForm>(
    field: K,
    value: ProfileForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccess('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError('');
    setSuccess('');

    const experience = form.yearsOfExperience.trim();

    const payload = {
      ...form,
      fullName: form.fullName.trim(),
      professionalTitle: form.professionalTitle.trim(),
      tagline: optionalValue(form.tagline),
      profileImageUrl: optionalValue(form.profileImageUrl),
      coverImageUrl: optionalValue(form.coverImageUrl),
      shortBio: optionalValue(form.shortBio),
      email: optionalValue(form.email),
      phone: optionalValue(form.phone),
      location: optionalValue(form.location),
      resumeUrl: optionalValue(form.resumeUrl),
      yearsOfExperience:
        experience === '' ? null : Number(experience),
      seoTitle: optionalValue(form.seoTitle),
      seoDescription: optionalValue(form.seoDescription),
      aboutContent: form.aboutContent,
    };

    try {
      const response = await adminApiRequest<ProfileResponse>(
        '/api/admin/portfolio/profile',
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      );

      setForm(normalizeProfile(response.data));
      setSuccess('Profile changes saved successfully.');
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 401) {
        window.location.replace('/admin/login');
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save profile changes.',
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="admin-profile-state">
        <div className="admin-profile-state__loader" />
        <p>Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="admin-profile">
      <header className="admin-profile__header">
        <div>
          <span className="admin-profile__eyebrow">
            ADMINISTRATION / PORTFOLIO
          </span>
          <h1>Profile management</h1>
          <p>Manage the information displayed on your portfolio.</p>
        </div>

        <button
          type="button"
          className="admin-profile__back"
          onClick={() => window.location.assign('/admin/dashboard')}
        >
          ← Dashboard
        </button>
      </header>

      {error && (
        <div className="admin-profile__notice admin-profile__notice--error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-profile__notice admin-profile__notice--success" role="status">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>01</span>
            <div>
              <h2>Basic information</h2>
              <p>Your name and professional identity.</p>
            </div>
          </div>

          <div className="admin-profile__grid">
            <label className="admin-profile__field">
              Full name *
              <input
                required
                maxLength={150}
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="Your full name"
              />
            </label>

            <label className="admin-profile__field">
              Professional title *
              <input
                required
                maxLength={200}
                value={form.professionalTitle}
                onChange={(e) => updateField('professionalTitle', e.target.value)}
                placeholder="e.g. Junior Full Stack Developer"
              />
            </label>

            <label className="admin-profile__field admin-profile__field--full">
              Tagline
              <input
                maxLength={250}
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                placeholder="A short statement about your work"
              />
            </label>
          </div>
        </section>

        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>02</span>
            <div>
              <h2>Profile media</h2>
              <p>Image URLs used by your portfolio.</p>
            </div>
          </div>

          <div className="admin-profile__grid">
            <label className="admin-profile__field">
              Profile image URL
              <input
                type="url"
                value={form.profileImageUrl}
                onChange={(e) => updateField('profileImageUrl', e.target.value)}
                placeholder="https://example.com/profile.jpg"
              />
            </label>

            <label className="admin-profile__field">
              Cover image URL
              <input
                type="url"
                value={form.coverImageUrl}
                onChange={(e) => updateField('coverImageUrl', e.target.value)}
                placeholder="https://example.com/cover.jpg"
              />
            </label>
          </div>
        </section>

        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>03</span>
            <div>
              <h2>About</h2>
              <p>Your short introduction and biography.</p>
            </div>
          </div>

          <label className="admin-profile__field">
            Short bio
            <textarea
              rows={6}
              maxLength={50000}
              value={form.shortBio}
              onChange={(e) => updateField('shortBio', e.target.value)}
              placeholder="Write a short introduction..."
            />
            <small>{form.shortBio.length} characters</small>
          </label>

          <p className="admin-profile__hint">
            Your existing structured About content is preserved when saving.
            It is not edited from this form.
          </p>
        </section>

        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>04</span>
            <div>
              <h2>Contact information</h2>
              <p>Choose which contact details are publicly visible.</p>
            </div>
          </div>

          <div className="admin-profile__grid">
            <label className="admin-profile__field">
              Email address
              <input
                type="email"
                maxLength={255}
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
              />
            </label>

            <label className="admin-profile__field">
              Phone number
              <input
                type="tel"
                maxLength={30}
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Phone number"
              />
            </label>

            <label className="admin-profile__field admin-profile__field--full">
              Location
              <input
                maxLength={200}
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Mumbai, India"
              />
            </label>
          </div>

          <div className="admin-profile__toggles">
            <label>
              <input
                type="checkbox"
                checked={form.isEmailVisible}
                onChange={(e) => updateField('isEmailVisible', e.target.checked)}
              />
              Show email publicly
            </label>

            <label>
              <input
                type="checkbox"
                checked={form.isPhoneVisible}
                onChange={(e) => updateField('isPhoneVisible', e.target.checked)}
              />
              Show phone publicly
            </label>
          </div>
        </section>

        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>05</span>
            <div>
              <h2>Professional details</h2>
              <p>Your current availability and experience.</p>
            </div>
          </div>

          <div className="admin-profile__grid">
            <label className="admin-profile__field">
              Availability status
              <select
                value={form.availabilityStatus}
                onChange={(e) =>
                  updateField(
                    'availabilityStatus',
                    e.target.value as AvailabilityStatus,
                  )
                }
              >
                <option value="available">Available</option>
                <option value="employed">Employed</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </label>

            <label className="admin-profile__field">
              Years of experience
              <input
                type="number"
                min="0"
                max="999.9"
                step="0.1"
                value={form.yearsOfExperience}
                onChange={(e) => updateField('yearsOfExperience', e.target.value)}
                placeholder="e.g. 1.5"
              />
            </label>

            <label className="admin-profile__field admin-profile__field--full">
              Resume URL
              <input
                type="url"
                value={form.resumeUrl}
                onChange={(e) => updateField('resumeUrl', e.target.value)}
                placeholder="https://example.com/resume.pdf"
              />
            </label>
          </div>
        </section>

        <section className="admin-profile__section">
          <div className="admin-profile__section-heading">
            <span>06</span>
            <div>
              <h2>Search engine optimization</h2>
              <p>Information used by search engines and link previews.</p>
            </div>
          </div>

          <div className="admin-profile__grid">
            <label className="admin-profile__field admin-profile__field--full">
              SEO title
              <input
                maxLength={200}
                value={form.seoTitle}
                onChange={(e) => updateField('seoTitle', e.target.value)}
                placeholder="Page title for search engines"
              />
            </label>

            <label className="admin-profile__field admin-profile__field--full">
              SEO description
              <textarea
                rows={4}
                maxLength={10000}
                value={form.seoDescription}
                onChange={(e) => updateField('seoDescription', e.target.value)}
                placeholder="Describe your portfolio..."
              />
            </label>
          </div>
        </section>

        <div className="admin-profile__actions">
          <button
            type="button"
            className="admin-profile__cancel"
            onClick={() => window.location.assign('/admin/dashboard')}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="admin-profile__save"
            disabled={saving}
          >
            {saving ? 'Saving changes...' : 'Save profile changes'}
          </button>
        </div>
      </form>
    </main>
  );
}
