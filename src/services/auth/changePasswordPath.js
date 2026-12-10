export function changePasswordPath(account) {
  if (!account) return '/login';
  return account.is_superadmin === true ? '/admin/change-password' : '/dashboard/change-password';
}