export interface AdminUpdateProfilePayload {
  name: string;
  email: string;
}

export interface AdminChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
