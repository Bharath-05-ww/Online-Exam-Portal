const AUTH_KEY = "exam_portal_user";

export const ROLES = {
  STUDENT: "Student",
  ADMIN: "Admin",
};

export function normalizeRole(role) {
  if (role == null || role === "") return null;
  const s = String(role).trim();
  const lower = s.toLowerCase();
  if (lower === "student" || lower === "role_student") return ROLES.STUDENT;
  if (lower === "admin" || lower === "role_admin") return ROLES.ADMIN;
  return s;
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (user && user.role) {
      user.role = normalizeRole(user.role) ?? user.role;
    }
    return user;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  const normalized = {
    ...user,
    role: normalizeRole(user?.role) ?? user?.role,
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(normalized));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}
