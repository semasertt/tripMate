// Media is served through /api/media, which checks access and redirects to a signed R2 URL.
export const mediaUrl = (key: string | null | undefined) => (key ? `/api/media/${key}` : null);
