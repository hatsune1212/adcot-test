export function saveUserName(value: string) {
  localStorage.setItem("userName", value);
}

export function getUserName(): string | null {
  return localStorage.getItem("userName");
}
