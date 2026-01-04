import { prisma } from "../database";

export class SupplierService {
  async getAll() {
    try {
      const suppliers = await prisma.supplier.findMany({
        orderBy: {
          name: "asc",
        },
      });

      return suppliers;
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      throw error;
    }
  }

  async create(data: any) {
    try {
      const supplier = await prisma.supplier.create({
        data: {
          name: data.name,
          contact: data.contact,
          email: data.email,
          address: data.address,
          gstNumber: data.gstNumber,
        },
      });

      return supplier;
    } catch (error) {
      console.error("Error creating supplier:", error);
      throw error;
    }
  }
}
