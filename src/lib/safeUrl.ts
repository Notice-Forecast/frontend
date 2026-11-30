export const safeUrl = (url?: string | null) => (url && /^https?:\/\//i.test(url) ? url : "#");
