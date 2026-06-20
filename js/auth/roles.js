export const ROLES = {
  STUDENT: "etudiant",
  CLASS_MASTER: "chef_classe",
  ADMIN: "administration",
  TEACHER: "enseignant",
  PARENT: "parent",
  SUPER_ADMIN: "super_admin"
};

export const ROLE_CONFIG = {
  [ROLES.STUDENT]: {
    label: "Etudiant",
    icon: "fa-user-graduate",
    color: "#3B82F6",
    dashboard: "../dashboard-etudiant.html"
  },
  [ROLES.CLASS_MASTER]: {
    label: "Chef de classe",
    icon: "fa-users",
    color: "#8B5CF6",
    dashboard: "../dashboard-chef.html"
  },
  [ROLES.ADMIN]: {
    label: "Administration",
    icon: "fa-shield-halved",
    color: "#EF4444",
    dashboard: "../dashboard-admin.html"
  },
  [ROLES.TEACHER]: {
    label: "Enseignant",
    icon: "fa-chalkboard-teacher",
    color: "#10B981",
    dashboard: "../dashboard-enseignant.html"
  },
  [ROLES.PARENT]: {
    label: "Parent",
    icon: "fa-user-group",
    color: "#F59E0B",
    dashboard: "../dashboard-parent.html"
  },
  [ROLES.SUPER_ADMIN]: {
    label: "Super administrateur",
    icon: "fa-building-shield",
    color: "#0F172A",
    dashboard: "../dashboard-admin.html"
  }
};

export function getRoleConfig(role) {
  return ROLE_CONFIG[role] || ROLE_CONFIG[ROLES.STUDENT];
}
