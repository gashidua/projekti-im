export function isAccountEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function newPasswordIssue(password: string, confirmation: string) {
  if (password.length < 8 || !password.trim()) return 'Përdor një fjalëkalim me të paktën 8 karaktere.';
  if (password !== confirmation) return 'Fjalëkalimet nuk përputhen.';
  return null;
}
