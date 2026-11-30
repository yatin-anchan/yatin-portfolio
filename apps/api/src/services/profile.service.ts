import { db, profiles } from '@yatin-portfolio/database';
export async function findPublicProfile() {
  const [profile] = await db
    .select({
      fullName: profiles.fullName,
      professionalTitle: profiles.professionalTitle,
      shortBio: profiles.shortBio,
    })
    .from(profiles)
    .limit(1);

  return profile ?? null;
}