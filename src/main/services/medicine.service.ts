import { prisma } from "../database";

export class MedicineService {
  async getAll(filters?: any) {
    try {
      const medicines = await prisma.medicine.findMany({
        include: {
          category: true,
          batches: {
            where: {
              quantity: { gt: 0 },
            },
            orderBy: {
              expiryDate: "asc",
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });

      return medicines;
    } catch (error) {
      console.error("Error fetching medicines:", error);
      throw error;
    }
  }

  async getOne(id: string) {
    try {
      const medicine = await prisma.medicine.findUnique({
        where: { id },
        include: {
          category: true,
          batches: {
            include: {
              supplier: true,
            },
            orderBy: {
              expiryDate: "asc",
            },
          },
        },
      });

      return medicine;
    } catch (error) {
      console.error("Error fetching medicine:", error);
      throw error;
    }
  }

  async create(data: any) {
    try {
      const medicine = await prisma.medicine.create({
        data: {
          name: data.name,
          genericName: data.genericName,
          manufacturer: data.manufacturer,
          categoryId: data.categoryId,
          hsnCode: data.hsnCode,
          description: data.description,
          rackNumber: data.rackNumber,
          minStock: data.minStock || 10,
        },
        include: {
          category: true,
        },
      });

      return medicine;
    } catch (error) {
      console.error("Error creating medicine:", error);
      throw error;
    }
  }

  async update(id: string, data: any) {
    try {
      const medicine = await prisma.medicine.update({
        where: { id },
        data: {
          name: data.name,
          genericName: data.genericName,
          manufacturer: data.manufacturer,
          categoryId: data.categoryId,
          hsnCode: data.hsnCode,
          description: data.description,
          rackNumber: data.rackNumber,
          minStock: data.minStock,
        },
        include: {
          category: true,
        },
      });

      return medicine;
    } catch (error) {
      console.error("Error updating medicine:", error);
      throw error;
    }
  }

  async delete(id: string) {
    try {
      await prisma.medicine.delete({
        where: { id },
      });

      return { success: true };
    } catch (error) {
      console.error("Error deleting medicine:", error);
      throw error;
    }
  }

  async search(query: string) {
    try {
      const medicines = await prisma.medicine.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { genericName: { contains: query, mode: "insensitive" } },
            { manufacturer: { contains: query, mode: "insensitive" } },
          ],
        },
        include: {
          category: true,
          batches: {
            where: {
              quantity: { gt: 0 },
            },
            orderBy: {
              expiryDate: "asc",
            },
          },
        },
        take: 20,
      });

      return medicines;
    } catch (error) {
      console.error("Error searching medicines:", error);
      throw error;
    }
  }

  async getBatches(medicineId: string) {
    try {
      const batches = await prisma.batch.findMany({
        where: { medicineId },
        include: {
          medicine: true,
          supplier: true,
        },
        orderBy: {
          expiryDate: "asc",
        },
      });

      return batches;
    } catch (error) {
      console.error("Error fetching batches:", error);
      throw error;
    }
  }

  async createBatch(data: any) {
    try {
      const batch = await prisma.batch.create({
        data: {
          medicineId: data.medicineId,
          batchNumber: data.batchNumber,
          manufactureDate: data.manufactureDate
            ? new Date(data.manufactureDate)
            : null,
          expiryDate: new Date(data.expiryDate),
          mrp: parseFloat(data.mrp),
          purchasePrice: parseFloat(data.purchasePrice),
          sellingPrice: parseFloat(data.sellingPrice),
          quantity: parseInt(data.quantity),
          supplierId: data.supplierId,
        },
        include: {
          medicine: true,
          supplier: true,
        },
      });

      return batch;
    } catch (error) {
      console.error("Error creating batch:", error);
      throw error;
    }
  }

  async updateBatch(id: string, data: any) {
    try {
      const batch = await prisma.batch.update({
        where: { id },
        data: {
          batchNumber: data.batchNumber,
          manufactureDate: data.manufactureDate
            ? new Date(data.manufactureDate)
            : null,
          expiryDate: new Date(data.expiryDate),
          mrp: parseFloat(data.mrp),
          purchasePrice: parseFloat(data.purchasePrice),
          sellingPrice: parseFloat(data.sellingPrice),
          quantity: parseInt(data.quantity),
          supplierId: data.supplierId,
        },
        include: {
          medicine: true,
          supplier: true,
        },
      });

      return batch;
    } catch (error) {
      console.error("Error updating batch:", error);
      throw error;
    }
  }
}
