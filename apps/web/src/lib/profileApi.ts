export interface PublicProfile {
  fullName: string;
  professionalTitle: string;
  shortBio: string | null;
  aboutContent: ProfileAboutContent | null;
}

export interface ProfileContentBlock {
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'code';
  [key: string]: unknown;
}

export interface ProfileAboutContent {
  version: 1;
  blocks: ProfileContentBlock[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAboutContent(value: unknown): value is ProfileAboutContent {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.blocks)) {
    return false;
  }

  if (value.blocks.length > 200) return false;

  return value.blocks.every((block) =>
    isRecord(block)
    && typeof block.type === 'string'
    && ['heading', 'paragraph', 'image', 'list', 'code'].includes(block.type),
  );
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

  const { fullName, professionalTitle, shortBio, aboutContent } = payload.data;

  if (
    typeof fullName !== 'string'
    || typeof professionalTitle !== 'string'
    || (shortBio !== null && typeof shortBio !== 'string')
    || (aboutContent !== null
      && aboutContent !== undefined
      && !isAboutContent(aboutContent))
  ) {
    throw new Error('Profile response has invalid field values.');
  }

  return {
    fullName,
    professionalTitle,
    shortBio,
    aboutContent: aboutContent == null ? null : aboutContent,
  };
}
