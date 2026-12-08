export type RoleName =
  | "VISITOR"
  | "REGISTERED_READER"
  | "CONTRIBUTOR"
  | "COPY_EDITOR"
  | "SECTION_EDITOR"
  | "MANAGING_EDITOR"
  | "EDITOR_IN_CHIEF"
  | "COMMENT_MODERATOR"
  | "ADMIN";

export const hasRole = (userRoles: RoleName[] = [], allowed: RoleName[]): boolean => {
  return allowed.some((r) => userRoles.includes(r));
};

export const hasPermission = (userPermissions: string[] = [], required: string): boolean => {
  return userPermissions.includes(required);
};

export const hasAnyPermission = (
  userPermissions: string[] = [],
  required: string[]
): boolean => {
  return required.some((p) => userPermissions.includes(p));
};
