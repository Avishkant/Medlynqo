import { prisma } from "../database";

export class SettingService {
  async get(key: string) {
    try {
      const setting = await prisma.setting.findUnique({
        where: { key },
      });

      return setting?.value || null;
    } catch (error) {
      console.error("Error fetching setting:", error);
      throw error;
    }
  }

  async set(key: string, value: string) {
    try {
      await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });

      return { success: true };
    } catch (error) {
      console.error("Error setting value:", error);
      throw error;
    }
  }
}
