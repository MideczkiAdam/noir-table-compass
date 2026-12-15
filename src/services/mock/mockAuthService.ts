import type { AuthSession, User } from "@/types";

import type { AuthService } from "../authService";
import { ServiceError } from "../errors";
import { delay, getUsers, newId, saveUsers, type StoredUser } from "./mockDb";

function toSession(stored: StoredUser): AuthSession {
  const user: User = { id: stored.id, name: stored.name, email: stored.email, phone: stored.phone };
  // Not a real JWT: just something to put in the Authorization header.
  return { token: `mock.${stored.id}.${Date.now()}`, user };
}

const normalize = (email: string) => email.trim().toLowerCase();

export const mockAuthService: AuthService = {
  async login({ email, password }) {
    await delay();
    const user = getUsers().find((candidate) => candidate.email === normalize(email));
    if (!user || user.password !== password) {
      throw new ServiceError("INVALID_CREDENTIALS", "Hibás e-mail-cím vagy jelszó.");
    }
    return toSession(user);
  },

  async register({ name, email, phone, password }) {
    await delay();
    const users = getUsers();
    if (users.some((candidate) => candidate.email === normalize(email))) {
      throw new ServiceError("EMAIL_TAKEN", "Ezzel az e-mail-címmel már regisztráltak.");
    }
    const created: StoredUser = {
      id: newId("user"),
      name: name.trim(),
      email: normalize(email),
      phone: phone.trim(),
      password,
    };
    saveUsers([...users, created]);
    return toSession(created);
  },

  async logout() {
    await delay(100);
  },
};
