const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/;

export function isStrongAdminPassword(password) {
  return typeof password === "string" && STRONG_PASSWORD.test(password);
}
