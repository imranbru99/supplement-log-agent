export const PERMISSIONS = [
  {
    key: "bottles.read.own",
    name: "Read own shelf",
    description: "View the signed-in person's bottle names and day marks.",
  },
  {
    key: "bottles.write.own",
    name: "Edit own shelf",
    description: "Add, update, and remove the signed-in person's bottles and marks.",
  },
  {
    key: "bottles.read.all",
    name: "Read every shelf",
    description: "View bottle names and marks for every person on this install.",
  },
  {
    key: "bottles.write.all",
    name: "Edit every shelf",
    description: "Add, update, and remove bottles and marks for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its shelf. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the BOTTLE_DAY queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due BOTTLE_DAY jobs and enqueue a day close.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change shelf settings, including the listEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.bottles",
    name: "Export every shelf",
    description: "Download a CSV of every person's bottles and marks.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["bottles.read.own", "bottles.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
