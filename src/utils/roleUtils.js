export function getRoleNames(user) {
  return (user?.Roles || []).map((role) => String(role.titre || "").toLowerCase());
}

export function hasRole(user, allowedRoles = []) {
  if (!allowedRoles.length) {
    return true;
  }

  const roleNames = getRoleNames(user);
  return allowedRoles.some((role) => roleNames.includes(String(role).toLowerCase()));
}

export function isAdmin(user) {
  return hasRole(user, ["admin"]);
}

export function isProf(user) {
  return hasRole(user, ["prof"]);
}
