// Roles on the portal. A live role owns a URL prefix (for example /analyst); its courses live under that
// prefix. The portal home at / only lists roles — never a flat course catalogue.

import rolesData from "../data/roles.json";

export const ROLES = rolesData.roles.filter((role) => !role.hidden);

export const getRole = (id) => ROLES.find((role) => role.id === id) || null;

export const getRoleByPathId = (pathId) => ROLES.find((role) => role.pathId === pathId) || null;

// The role whose prefix owns this address, or null (portal home and global pages).
export function roleFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return (
    ROLES.find((role) => clean === role.path || clean.startsWith(`${role.path}/`)) || null
  );
}

export const roleCoursesPath = (role) => (role ? `${role.path}/courses` : "/");

// Global Courses nav: role picker only. A role's own course list lives under roleCoursesPath(role).
export const COURSES_PATH = "/courses";

export const ANALYST_ROLE = getRole("analyst");
export const ANALYST_PATH = ANALYST_ROLE?.path || "/analyst";
export const ANALYST_COURSES_PATH = roleCoursesPath(ANALYST_ROLE);

// Role prefixes that may own a course path: "/analyst/python" is valid, bare "/python" is the old address.
export const ROLE_PREFIXES = ROLES.map((role) => role.path);
