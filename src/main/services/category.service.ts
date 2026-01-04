import { prisma } from "../database";

export class CategoryService {
  async getAll() {
    try {
      const categories = await prisma.category.findMany({
        orderBy: {
          name: "asc",
        },
      });

      return categories;
    } catch (error) {
      console.error("Error fetching categories:", error);
      throw error;
    }
  }

  async create(data: any) {
    try {
      const category = await prisma.category.create({
        data: {
          name: data.name,
          description: data.description,
        },
      });

      return category;
    } catch (error) {
      console.error("Error creating category:", error);
      throw error;
    }
  }
}
