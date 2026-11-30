
import { useEffect, useState } from 'react';

import {
  adminApiRequest,
  adminLogout,
  getCurrentAdmin,
  AdminApiError,
  type AdminUser,
} from '../../lib/adminAuthApi';

import './AdminDashboardPage.css';

interface Pagination {
  total: number;
}

interface CollectionResponse {
  data: unknown[];
  pagination: Pagination;
}

interface AuditRecord {
  id: string;
  action: string;
  entityType: string | null;
  description: string | null;
  createdAt: string;
}

interface AuditResponse {
  data: AuditRecord[];
  pagination: Pagination;
}

interface DashboardStats {
  projects: number;
  skills: number;
  experience: number;
  education: number;
  certifications: number;
  achievements: number;
  messages: number;
  unreadMessages: number;
}


const navigation = [
  { label: 'Overview', icon: '◈', active: true },
  { label: 'Profile', icon: '◉', href: '/admin/profile' },
  { label: 'Projects', icon: '▦' },
  { label: 'Experience', icon: '¤' },
  { label: 'Skills', icon: '◇' },
  { label: 'Messages', icon: '✉' },
  { label: 'Media', icon: '▧' },
  { label: 'Settings', icon: '⚙' },
];


const initialStats: DashboardStats = {
  projects: 0,
  skills: 0,
  experience: 0,
  education: 0,
  certifications: 0,
  achievements: 0,
  messages: 0,
  unreadMessages: 0,
};

async function getCollectionTotal(endpoint: string): Promise<number> {
  const response = await adminApiRequest<CollectionResponse>(endpoint);
  return response.pagination.total;
}

async function getDashboardData(): Promise<{
  stats: DashboardStats;
  activity: AuditRecord[];
}> {
  const [
    projects,
    skills,
    experience,
    education,
    certifications,
    achievements,
    messages,
    unreadMessages,
    audit,
  ] = await Promise.all([
    getCollectionTotal(
      '/api/admin/portfolio/projects?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/portfolio/skills?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/portfolio/experience?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/portfolio/education?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/portfolio/certifications?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/portfolio/achievements?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/contact-messages?page=1&limit=1',
    ),
    getCollectionTotal(
      '/api/admin/contact-messages?page=1&limit=1&status=unread',
    ),
    adminApiRequest<AuditResponse>(
      '/api/admin/audit?page=1&limit=5',
    ),
  ]);

  return {
    stats: {
      projects,
      skills,
      experience,
      education,
      certifications,
      achievements,
      messages,
      unreadMessages,
    },
    activity: audit.data,
  };
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

const statCards: {
  key: keyof DashboardStats;
  label: string;
  icon: string;
}[] = [
  { key: 'projects', label: 'Projects', icon: '▦' },
  { key: 'skills', label: 'Skills', icon: '◇' },
  { key: 'experience', label: 'Experience', icon: '▤' },
  { key: 'education', label: 'Education', icon: '▱' },
  { key: 'certifications', label: 'Certifications', icon: '✧' },
  { key: 'achievements', label: 'Achievements', icon: '♜' },
  { key: 'messages', label: 'Total messages', icon: '✉' },
  { key: 'unreadMessages', label: 'Unread messages', icon: '●' },
];

export default function AdminDashboardPage() {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState(initialStats);
  const [activity, setActivity] = useState<AuditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const currentAdmin = await getCurrentAdmin();

        if (!active) return;

        setAdmin(currentAdmin);

        const dashboard = await getDashboardData();

        if (!active) return;

        setStats(dashboard.stats);
        setActivity(dashboard.activity);
      } catch (err) {
        if (!active) return;

        if (err instanceof AdminApiError && err.status === 401) {
          window.location.replace('/admin/login');
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dashboard data.',
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError('');

    try {
      await adminLogout();
      window.location.replace('/admin/login');
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 401) {
        window.location.replace('/admin/login');
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign out. Please try again.',
      );

      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="admin-dashboard-state">
        <div className="admin-dashboard-state__loader" />
        <p>Loading administrator dashboard...</p>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="admin-dashboard-state">
        <p className="admin-dashboard-state__error">
          {error || 'Authentication could not be verified.'}
        </p>
        <button onClick={() => window.location.replace('/admin/login')}>
          Return to login
        </button>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__logo">YA</span>
          <div>
            <strong>YATIN ANCHAN</strong>
            <span>ADMIN CONSOLE</span>
          </div>
        </div>

        <div className="admin-sidebar__section-label">
          WORKSPACE
        </div>

        <nav className="admin-sidebar__navigation">
          {navigation.map((item) => (
            
<button
  key={item.label}
  className={`admin-sidebar__item ${
    item.active ? 'is-active' : ''
  }`}
  type="button"
  disabled={!item.active && !('href' in item)}
  title={
    item.active
      ? 'Overview'
      : 'href' in item
        ? `Open ${item.label}`
        : `${item.label} — coming soon`
  }
  onClick={() => {
    if ('href' in item && item.href) {
      window.location.assign(item.href);
    }
  }}
>
  <span>{item.icon}</span>
  {item.label}
  {!item.active && !('href' in item) && <small>SOON</small>}
</button>

          ))}
        </nav>

        <div className="admin-sidebar__bottom">
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar">
              {admin.email.charAt(0).toUpperCase()}
            </div>
            <div className="admin-sidebar__user-info">
              <strong>Administrator</strong>
              <span>{admin.email}</span>
            </div>
          </div>

          <button
            className="admin-sidebar__logout"
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span>↪</span>
            {loggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      <section className="admin-dashboard__content">
        <header className="admin-dashboard__header">
          <div>
            <span className="admin-dashboard__eyebrow">
              ADMINISTRATION / OVERVIEW
            </span>
            <h1>Dashboard</h1>
          </div>

          <div className="admin-dashboard__status">
            <span />
            Authenticated
          </div>
        </header>

        {error && (
          <p className="admin-dashboard__error" role="alert">
            {error}
          </p>
        )}

        <section className="admin-dashboard__welcome">
          <span>CONTROL CENTER</span>
          <h2>Welcome back.</h2>
          <p>
            Manage your portfolio, review messages, and maintain
            your professional presence.
          </p>
        </section>

        <div className="admin-dashboard__section-heading">
          <div>
            <h2>Portfolio overview</h2>
            <p>Live records from your portfolio database</p>
          </div>
        </div>

        <section className="admin-dashboard__stats">
          {statCards.map((card) => (
            <article className="admin-stat" key={card.key}>
              <div className="admin-stat__top">
                <span className="admin-stat__icon">
                  {card.icon}
                </span>
              </div>
              <strong className="admin-stat__value">
                {stats[card.key].toLocaleString('en-IN')}
              </strong>
              <span className="admin-stat__label">
                {card.label}
              </span>
            </article>
          ))}
        </section>

        <section className="admin-dashboard__activity">
          <div className="admin-dashboard__section-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Your five latest administrative actions</p>
            </div>
          </div>

          {activity.length === 0 ? (
            <div className="admin-activity-empty">
              No administrative activity recorded yet.
            </div>
          ) : (
            <div className="admin-activity-list">
              {activity.map((record) => (
                <article
                  className="admin-activity"
                  key={record.id}
                >
                  <span className="admin-activity__marker" />
                  <div className="admin-activity__details">
                    <strong>
                      {record.description || record.action}
                    </strong>
                    <span>
                      {record.entityType || 'System'} ·{' '}
                      {formatDate(record.createdAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
