export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch (_err) {
    return null;
  }
}

export function getRoleFromPath(pathname = window.location.pathname) {
  if (pathname.includes("/portals/admin/")) return "admin";
  if (pathname.includes("/portals/student/")) return "student";
  if (pathname.includes("/portals/parent/")) return "parent";
  return null;
}

export function enforceRole(expectedRole) {
  const user = getStoredUser();
  if (!user || user.role !== expectedRole) {
    window.location.href = "../../auth/login.html";
    return null;
  }
  return user;
}

export function logout() {
  localStorage.removeItem("user");
  window.location.href = "../../auth/login.html";
}
