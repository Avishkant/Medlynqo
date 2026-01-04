import { prisma } from "../database";
import bcrypt from "bcryptjs";

export class AuthService {
  private currentUser: any = null;

  async login(username: string, password: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { username },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          passwordHash: true,
          isActive: true,
        },
      });

      if (!user) {
        throw new Error("Invalid username or password");
      }

      if (!user.isActive) {
        throw new Error("User account is inactive");
      }

      const isValidPassword = await bcrypt.compare(password, user.passwordHash);

      if (!isValidPassword) {
        throw new Error("Invalid username or password");
      }

      const { passwordHash, ...userWithoutPassword } = user;
      this.currentUser = userWithoutPassword;

      return {
        success: true,
        user: userWithoutPassword,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async logout() {
    this.currentUser = null;
    return { success: true };
  }

  getCurrentUser() {
    return this.currentUser;
  }
}
