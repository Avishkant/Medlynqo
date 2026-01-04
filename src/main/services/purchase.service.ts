import { prisma } from "../database";

export class PurchaseService {
  async create(data: any) {
    try {
      // Create purchase with items in a transaction
      const purchase = await prisma.$transaction(async (tx) => {
        // Create purchase
        const newPurchase = await tx.purchase.create({
          data: {
            billNumber: data.billNumber,
            supplierId: data.supplierId,
            userId: data.userId,
            totalAmount: parseFloat(data.totalAmount),
            taxAmount: parseFloat(data.taxAmount || 0),
            netAmount: parseFloat(data.netAmount),
            notes: data.notes,
            purchaseDate: data.purchaseDate
              ? new Date(data.purchaseDate)
              : new Date(),
          },
        });

        // Create purchase items and update batch quantities
        for (const item of data.items) {
          await tx.purchaseItem.create({
            data: {
              purchaseId: newPurchase.id,
              medicineId: item.medicineId,
              batchId: item.batchId,
              quantity: parseInt(item.quantity),
              price: parseFloat(item.price),
              taxRate: parseFloat(item.taxRate || 0),
              taxAmount: parseFloat(item.taxAmount || 0),
              total: parseFloat(item.total),
            },
          });

          // Update batch quantity
          await tx.batch.update({
            where: { id: item.batchId },
            data: {
              quantity: {
                increment: parseInt(item.quantity),
              },
            },
          });
        }

        return newPurchase;
      });

      // Fetch complete purchase data
      const completePurchase = await prisma.purchase.findUnique({
        where: { id: purchase.id },
        include: {
          supplier: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
          purchaseItems: {
            include: {
              medicine: true,
              batch: true,
            },
          },
        },
      });

      return completePurchase;
    } catch (error) {
      console.error("Error creating purchase:", error);
      throw error;
    }
  }

  async getAll(filters?: any) {
    try {
      const where: any = {};

      if (filters?.startDate && filters?.endDate) {
        where.purchaseDate = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate),
        };
      }

      if (filters?.supplierId) {
        where.supplierId = filters.supplierId;
      }

      const purchases = await prisma.purchase.findMany({
        where,
        include: {
          supplier: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
          purchaseItems: {
            include: {
              medicine: true,
              batch: true,
            },
          },
        },
        orderBy: {
          purchaseDate: "desc",
        },
      });

      return purchases;
    } catch (error) {
      console.error("Error fetching purchases:", error);
      throw error;
    }
  }
}
