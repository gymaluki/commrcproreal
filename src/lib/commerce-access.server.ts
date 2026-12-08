export function isCourseAdmin(email: unknown, password: unknown) {
  const expectedEmail = process.env["ADMIN_EMAIL"]?.trim().toLowerCase();
  const expectedPassword = process.env["ADMIN_PASSWORD"];
  return Boolean(expectedEmail && expectedPassword &&
    String(email ?? "").trim().toLowerCase() === expectedEmail && password === expectedPassword);
}

export function canWatchCourse(email: unknown, password: unknown) {
  return isCourseAdmin(email, password) ||
    (typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
      typeof password === "string" && password.toLowerCase() === "projeto");
}

export const videoTypes = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };
export const maxVideoBytes = 500 * 1024 * 1024;