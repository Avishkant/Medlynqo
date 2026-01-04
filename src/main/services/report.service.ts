import { prisma } from "../database";
import { startOfDay, endOfDay, subDays, addDays } from "date-fns";

export class ReportService {
  async getDashboardStats() {
    try {
      const today = new Date();
      const startOfToday = startOfDay(today);
      const endOfToday = endOfDay(today);

      // Today's sales
      const todaySales = await prisma.sale.aggregate({
        where: {
          saleDate: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
        _sum: {
          netAmount: true,
        },
        _count: true,
      });

      // Total stock value
      const batches = await prisma.batch.findMany({
        where: {
          quantity: { gt: 0 },
        },
      });

      const totalStockValue = batches.reduce((sum, batch) => {
        return sum + batch.purchasePrice * batch.quantity;
      }, 0);

      // Low stock items
      const lowStockItems = await prisma.medicine.findMany({
        include: {
          batches: true,
        },
      });

      const lowStockCount = lowStockItems.filter((medicine) => {
        const totalStock = medicine.batches.reduce(
          (sum, batch) => sum + batch.quantity,
          0
        );
        return totalStock < medicine.minStock;
      }).length;

      // Expired medicines
      const expiredCount = await prisma.batch.count({
        where: {
          expiryDate: {
            lt: today,
          },
          quantity: { gt: 0 },
        },
      });

      // Near expiry (within 3 months)
      const nearExpiryDate = addDays(today, 90);
      const nearExpiryCount = await prisma.batch.count({
        where: {
          expiryDate: {
            gte: today,
            lte: nearExpiryDate,
          },
          quantity: { gt: 0 },
        },
      });

      // Last 7 days sales
      const last7Days = subDays(today, 7);
      const weeklySales = await prisma.sale.aggregate({
        where: {
          saleDate: {
            gte: last7Days,
          },
        },
        _sum: {
          netAmount: true,
        },
      });

      return {
        todaySales: todaySales._sum.netAmount || 0,
        todaySalesCount: todaySales._count,
        totalStockValue,
        lowStockCount,
        expiredCount,
        nearExpiryCount,
        weeklySales: weeklySales._sum.netAmount || 0,
      };
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      throw error;
    }
  }

  async getSalesReport(filters: any) {
    try {
      const where: any = {};

      if (filters.startDate && filters.endDate) {
        where.saleDate = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate),
        };
      }

      const sales = await prisma.sale.findMany({
        where,
        include: {
          customer: true,
          user: {
            select: {
              username: true,
            },
          },
          saleItems: {
            include: {
              medicine: true,
            },
          },
        },
        orderBy: {
          saleDate: "desc",
        },
      });

      const summary = await prisma.sale.aggregate({
        where,
        _sum: {
          totalAmount: true,
          discount: true,
          taxAmount: true,
          netAmount: true,
        },
        _count: true,
      });

      return {
        sales,
        summary: {
          totalSales: summary._count,
          totalAmount: summary._sum.totalAmount || 0,
          totalDiscount: summary._sum.discount || 0,
          totalTax: summary._sum.taxAmount || 0,
          netAmount: summary._sum.netAmount || 0,
        },
      };
    } catch (error) {
      console.error("Error fetching sales report:", error);
      throw error;
    }
  }

  async getStockReport() {
    try {
      const medicines = await prisma.medicine.findMany({
        include: {
          category: true,
          batches: {
            where: {
              quantity: { gt: 0 },
            },
          },
        },
      });

      const stockReport = medicines.map((medicine) => {
        const totalStock = medicine.batches.reduce(
          (sum, batch) => sum + batch.quantity,
          0
        );
        const stockValue = medicine.batches.reduce(
          (sum, batch) => sum + batch.purchasePrice * batch.quantity,
          0
        );

        return {
          medicineId: medicine.id,
          medicineName: medicine.name,
          genericName: medicine.genericName,
          category: medicine.category?.name,
          totalStock,
          stockValue,
          minStock: medicine.minStock,
          status: totalStock < medicine.minStock ? "Low Stock" : "In Stock",
          batches: medicine.batches,
        };
      });

      return stockReport;
    } catch (error) {
      console.error("Error fetching stock report:", error);
      throw error;
    }
  }

  async getExpiryReport() {
    try {
      const today = new Date();
      const threeMonthsLater = addDays(today, 90);

      const batches = await prisma.batch.findMany({
        where: {
          expiryDate: {
            lte: threeMonthsLater,
          },
          quantity: { gt: 0 },
        },
        include: {
          medicine: {
            include: {
              category: true,
            },
          },
          supplier: true,
        },
        orderBy: {
          expiryDate: "asc",
        },
      });

      const expiryReport = batches.map((batch) => {
        const daysUntilExpiry = Math.ceil(
          (batch.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );

        let status = "Near Expiry";
        if (daysUntilExpiry < 0) {
          status = "Expired";
        } else if (daysUntilExpiry <= 30) {
          status = "Expiring Soon";
        }

        return {
          ...batch,
          medicineName: batch.medicine.name,
          categoryName: batch.medicine.category?.name,
          daysUntilExpiry,
          status,
          stockValue: batch.purchasePrice * batch.quantity,
        };
      });

      return expiryReport;
    } catch (error) {
      console.error("Error fetching expiry report:", error);
      throw error;
    }
  }
}
