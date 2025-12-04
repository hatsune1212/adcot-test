export function saveUserName(value: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem("userName", value);
  }
}

export function getUserName(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("userName");
  }
  return null;
}