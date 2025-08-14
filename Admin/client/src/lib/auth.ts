import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: "admin" | "editor" | "reporter";
  avatar?: string;
}

export interface AuthResponse {
  user: User;
}

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/login", credentials);
    return response.json();
  }

  static async logout(): Promise<void> {
    await apiRequest("POST", "/api/auth/logout");
  }

  static async getCurrentUser(): Promise<AuthResponse> {
    const response = await apiRequest("GET", "/api/auth/me");
    return response.json();
  }

  static async refreshToken(): Promise<AuthResponse> {
    const response = await apiRequest("POST", "/api/auth/refresh");
    return response.json();
  }

  static isAuthenticated(): boolean {
    // Check if user is authenticated by checking localStorage or session
    return !!localStorage.getItem("auth_token");
  }

  static hasRole(user: User | null, requiredRoles: string[]): boolean {
    if (!user) return false;
    return requiredRoles.includes(user.role);
  }

  static canEditArticle(user: User | null, articleAuthorId: string): boolean {
    if (!user) return false;
    
    // Admin and editor can edit any article
    if (["admin", "editor"].includes(user.role)) {
      return true;
    }
    
    // Reporter can only edit their own articles
    return user.role === "reporter" && user.id === articleAuthorId;
  }

  static canDeleteArticle(user: User | null, articleAuthorId: string): boolean {
    if (!user) return false;
    
    // Admin can delete any article
    if (user.role === "admin") {
      return true;
    }
    
    // Editor can delete any article
    if (user.role === "editor") {
      return true;
    }
    
    // Reporter can only delete their own articles
    return user.role === "reporter" && user.id === articleAuthorId;
  }

  static canModerateComments(user: User | null): boolean {
    if (!user) return false;
    return ["admin", "editor"].includes(user.role);
  }

  static canManageUsers(user: User | null): boolean {
    if (!user) return false;
    return user.role === "admin";
  }

  static canManageSettings(user: User | null): boolean {
    if (!user) return false;
    return ["admin", "editor"].includes(user.role);
  }

  static canViewAnalytics(user: User | null): boolean {
    if (!user) return false;
    return ["admin", "editor"].includes(user.role);
  }

  static getPermissions(user: User | null) {
    return {
      canEditAnyArticle: this.hasRole(user, ["admin", "editor"]),
      canDeleteAnyArticle: this.hasRole(user, ["admin", "editor"]),
      canModerateComments: this.canModerateComments(user),
      canManageUsers: this.canManageUsers(user),
      canManageSettings: this.canManageSettings(user),
      canViewAnalytics: this.canViewAnalytics(user),
      canManageCategories: this.hasRole(user, ["admin", "editor"]),
      canUploadMedia: true, // All authenticated users can upload media
      canCreateArticles: true, // All authenticated users can create articles
    };
  }
}

// Token management utilities
export class TokenManager {
  private static readonly TOKEN_KEY = "auth_token";
  private static readonly REFRESH_TOKEN_KEY = "refresh_token";

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  static getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  static clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }

  static isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp < currentTime;
    } catch {
      return true;
    }
  }
}

// Session management
export class SessionManager {
  private static readonly SESSION_KEY = "user_session";

  static setUserSession(user: User): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
  }

  static getUserSession(): User | null {
    const session = localStorage.getItem(this.SESSION_KEY);
    if (!session) return null;
    
    try {
      return JSON.parse(session);
    } catch {
      return null;
    }
  }

  static clearUserSession(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }

  static updateUserSession(updates: Partial<User>): void {
    const currentUser = this.getUserSession();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      this.setUserSession(updatedUser);
    }
  }
}

// Password validation utilities
export class PasswordValidator {
  static readonly MIN_LENGTH = 8;
  static readonly PATTERNS = {
    uppercase: /[A-Z]/,
    lowercase: /[a-z]/,
    number: /\d/,
    special: /[!@#$%^&*(),.?":{}|<>]/,
  };

  static validate(password: string): {
    isValid: boolean;
    errors: string[];
    strength: "weak" | "medium" | "strong";
  } {
    const errors: string[] = [];

    if (password.length < this.MIN_LENGTH) {
      errors.push(`Password must be at least ${this.MIN_LENGTH} characters long`);
    }

    if (!this.PATTERNS.uppercase.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }

    if (!this.PATTERNS.lowercase.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }

    if (!this.PATTERNS.number.test(password)) {
      errors.push("Password must contain at least one number");
    }

    if (!this.PATTERNS.special.test(password)) {
      errors.push("Password must contain at least one special character");
    }

    const strength = this.calculateStrength(password);

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    };
  }

  private static calculateStrength(password: string): "weak" | "medium" | "strong" {
    let score = 0;

    if (password.length >= this.MIN_LENGTH) score++;
    if (this.PATTERNS.uppercase.test(password)) score++;
    if (this.PATTERNS.lowercase.test(password)) score++;
    if (this.PATTERNS.number.test(password)) score++;
    if (this.PATTERNS.special.test(password)) score++;

    if (score <= 2) return "weak";
    if (score <= 4) return "medium";
    return "strong";
  }
}

export default AuthService;
