export interface PublicProfile {
  fullName: string;
  professionalTitle: string;
  shortBio: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function fetchPublicProfile(
  signal: AbortSignal,
): Promise<PublicProfile> {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '');
  const baseUrl = configuredBaseUrl
    ?? (import.meta.env.DEV ? 'http://localhost:3000' : '');
  const response = await fetch(`${baseUrl}/api/profile`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Profile request failed with status ${response.status}.`);
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || !isRecord(payload.data)) {
    throw new Error('Profile response has an invalid shape.');
  }

  const { fullName, professionalTitle, shortBio } = payload.data;

  if (
    typeof fullName !== 'string'
    || typeof professionalTitle !== 'string'
    || (shortBio !== null && typeof shortBio !== 'string')
  ) {
    throw new Error('Profile response has invalid field values.');
  }

  return { fullName, professionalTitle, shortBio };
}
