const USERS_KEY = "payeasy_users";
const SESSION_KEY = "payeasy_session";

const API = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL || "http://localhost:5000"
  : "";

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("This browser is blocking storage, so the account could not be saved.");
  }
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function startSession(user) {
  const session = { name: user.name, email: user.email, username: user.username };
  write(SESSION_KEY, session);
  return session;
}

export function getSession() {
  return read(SESSION_KEY, null);
}

export async function fetchSession() {
  try {
    const res = await fetch(`${API}/api/auth/me`, { credentials: "include" });
    if (!res.ok) return null;
    const u = await res.json();
    const session = {
      name: u.name || u.email || "User",
      email: u.email || "",
      username: (u.email || u.name || "user").split("@")[0],
    };
    write(SESSION_KEY, session);
    return session;
  } catch {
    return null;
  }
}

export async function signup({ name, email, password }) {
  const key = email.trim().toLowerCase();
  const users = read(USERS_KEY, []);

  if (users.some((u) => u.email === key)) {
    throw new Error("An account with this email already exists. Try logging in.");
  }

  const salt = crypto.randomUUID();
  const user = {
    name: name.trim(),
    email: key,
    username: key.split("@")[0].replace(/[^a-z0-9_.-]/g, "") || "user",
    salt,
    hash: await hashPassword(password, salt),
  };

  write(USERS_KEY, [...users, user]);
  return startSession(user);
}

export async function login({ email, password }) {
  const key = email.trim().toLowerCase();
  const user = read(USERS_KEY, []).find((u) => u.email === key);

  if (!user || user.hash !== (await hashPassword(password, user.salt))) {
    throw new Error("Incorrect email or password.");
  }
  return startSession(user);
}

export async function logout() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable */
  }
  try {
    await fetch(`${API}/api/auth/logout`, { method: "POST", credentials: "include" });
  } catch {
    /* backend unreachable, local session already cleared */
  }
}