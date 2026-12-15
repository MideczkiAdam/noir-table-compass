import type { AuthSession, LoginInput, RegisterInput } from "@/types";

import { mockAuthService } from "./mock/mockAuthService";

/**
 * Contract for sign-in. The UI (AuthContext) only depends on this interface.
 *
 * Real API mapping (ASP.NET Core):
 *   login    -> POST /auth/login     { email, password }           -> AuthSession
 *   register -> POST /auth/register  { name, email, phone, password } -> AuthSession
 *   logout   -> POST /auth/logout    (optional; JWTs can simply be dropped)
 */
export interface AuthService {
  login(input: LoginInput): Promise<AuthSession>;
  register(input: RegisterInput): Promise<AuthSession>;
  logout(): Promise<void>;
}

// Swap this line for the real implementation, e.g. `apiAuthService`. See README.
export const authService: AuthService = mockAuthService;
