import { prisma } from "../database";

export class SaleService {
  async create(data: any) {
    try {
      // Generate invoice number
      const lastSale = await prisma.sale.findFirst({
        orderBy: { createdAt: "desc" },
      });

      const invoiceNumber = this.generateInvoiceNumber(lastSale?.invoiceNumber);

      // Create sale with items in a transaction
      const sale = await prisma.$transaction(async (tx) => {
        // Create sale
        const newSale = await tx.sale.create({
          data: {
            invoiceNumber,
            customerId: data.customerId || null,
            userId: data.userId,
            totalAmount: parseFloat(data.totalAmount),
            discount: parseFloat(data.discount || 0),
            taxAmount: parseFloat(data.taxAmount || 0),
            netAmount: parseFloat(data.netAmount),
            paymentMode: data.paymentMode || "cash",
            notes: data.notes,
          },
        });

        // Create sale items and update batch quantities
        for (const item of data.items) {
          await tx.saleItem.create({
            data: {
              saleId: newSale.id,
              medicineId: item.medicineId,
              batchId: item.batchId,
              quantity: parseInt(item.quantity),
              price: parseFloat(item.price),
              discount: parseFloat(item.discount || 0),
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
                decrement: parseInt(item.quantity),
              },
            },
          });
        }

        return newSale;
      });

      // Fetch complete sale data
      const completeSale = await this.getOne(sale.id);
      return completeSale;
    } catch (error) {
      console.error("Error creating sale:", error);
      throw error;
    }
  }

  async getAll(filters?: any) {
    try {
      const where: any = {};

      if (filters?.startDate && filters?.endDate) {
        where.saleDate = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate),
        };
      }

      if (filters?.customerId) {
        where.customerId = filters.customerId;
      }

      const sales = await prisma.sale.findMany({
        where,
        include: {
          customer: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
          saleItems: {
            include: {
              medicine: true,
              batch: true,
            },
          },
        },
        orderBy: {
          saleDate: "desc",
        },
      });

      return sales;
    } catch (error) {
      console.error("Error fetching sales:", error);
      throw error;
    }
  }

  async getOne(id: string) {
    try {
      const sale = await prisma.sale.findUnique({
        where: { id },
        include: {
          customer: true,
          user: {
            select: {
              id: true,
              username: true,
            },
          },
          saleItems: {
            include: {
              medicine: true,
              batch: true,
            },
          },
        },
      });

      return sale;
    } catch (error) {
      console.error("Error fetching sale:", error);
      throw error;
    }
  }

  private generateInvoiceNumber(lastInvoiceNumber?: string): string {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = (today.getMonth() + 1).toString().padStart(2, "0");
    const prefix = `INV${year}${month}`;

    if (!lastInvoiceNumber || !lastInvoiceNumber.startsWith(prefix)) {
      return `${prefix}0001`;
    }

    const lastNumber = parseInt(lastInvoiceNumber.slice(-4));
    const newNumber = (lastNumber + 1).toString().padStart(4, "0");
    return `${prefix}${newNumber}`;
  }
}
