import { prisma } from "../database";

export class CustomerService {
  async getAll() {
    try {
      const customers = await prisma.customer.findMany({
        orderBy: {
          name: "asc",
        },
      });

      return customers;
    } catch (error) {
      console.error("Error fetching customers:", error);
      throw error;
    }
  }

  async create(data: any) {
    try {
      const customer = await prisma.customer.create({
        data: {
          name: data.name,
          phone: data.phone,
          email: data.email,
          address: data.address,
          doctorName: data.doctorName,
        },
      });

      return customer;
    } catch (error) {
      console.error("Error creating customer:", error);
      throw error;
    }
  }

  async search(query: string) {
    try {
      const customers = await prisma.customer.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { phone: { contains: query } },
          ],
        },
        take: 10,
      });

      return customers;
    } catch (error) {
      console.error("Error searching customers:", error);
      throw error;
    }
  }
}
