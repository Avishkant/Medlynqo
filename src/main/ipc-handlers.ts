import { ipcMain } from "electron";
import { initDatabase } from "./database";
import { AuthService } from "./services/auth.service";
import { MedicineService } from "./services/medicine.service";
import { SaleService } from "./services/sale.service";
import { PurchaseService } from "./services/purchase.service";
import { CustomerService } from "./services/customer.service";
import { SupplierService } from "./services/supplier.service";
import { CategoryService } from "./services/category.service";
import { ReportService } from "./services/report.service";
import { SettingService } from "./services/setting.service";

const authService = new AuthService();
const medicineService = new MedicineService();
const saleService = new SaleService();
const purchaseService = new PurchaseService();
const customerService = new CustomerService();
const supplierService = new SupplierService();
const categoryService = new CategoryService();
const reportService = new ReportService();
const settingService = new SettingService();

export function setupIpcHandlers() {
  // Initialize database
  initDatabase();

  // Auth handlers
  ipcMain.handle(
    "auth:login",
    async (_, username: string, password: string) => {
      return await authService.login(username, password);
    }
  );

  ipcMain.handle("auth:logout", async () => {
    return await authService.logout();
  });

  // Medicine handlers
  ipcMain.handle("medicines:getAll", async (_, filters) => {
    return await medicineService.getAll(filters);
  });

  ipcMain.handle("medicines:getOne", async (_, id: string) => {
    return await medicineService.getOne(id);
  });

  ipcMain.handle("medicines:create", async (_, data) => {
    return await medicineService.create(data);
  });

  ipcMain.handle("medicines:update", async (_, id: string, data) => {
    return await medicineService.update(id, data);
  });

  ipcMain.handle("medicines:delete", async (_, id: string) => {
    return await medicineService.delete(id);
  });

  ipcMain.handle("medicines:search", async (_, query: string) => {
    return await medicineService.search(query);
  });

  // Batch handlers
  ipcMain.handle("batches:getAll", async (_, medicineId: string) => {
    return await medicineService.getBatches(medicineId);
  });

  ipcMain.handle("batches:create", async (_, data) => {
    return await medicineService.createBatch(data);
  });

  ipcMain.handle("batches:update", async (_, id: string, data) => {
    return await medicineService.updateBatch(id, data);
  });

  // Sale handlers
  ipcMain.handle("sales:create", async (_, data) => {
    return await saleService.create(data);
  });

  ipcMain.handle("sales:getAll", async (_, filters) => {
    return await saleService.getAll(filters);
  });

  ipcMain.handle("sales:getOne", async (_, id: string) => {
    return await saleService.getOne(id);
  });

  // Purchase handlers
  ipcMain.handle("purchases:create", async (_, data) => {
    return await purchaseService.create(data);
  });

  ipcMain.handle("purchases:getAll", async (_, filters) => {
    return await purchaseService.getAll(filters);
  });

  // Customer handlers
  ipcMain.handle("customers:getAll", async () => {
    return await customerService.getAll();
  });

  ipcMain.handle("customers:create", async (_, data) => {
    return await customerService.create(data);
  });

  ipcMain.handle("customers:search", async (_, query: string) => {
    return await customerService.search(query);
  });

  // Supplier handlers
  ipcMain.handle("suppliers:getAll", async () => {
    return await supplierService.getAll();
  });

  ipcMain.handle("suppliers:create", async (_, data) => {
    return await supplierService.create(data);
  });

  // Category handlers
  ipcMain.handle("categories:getAll", async () => {
    return await categoryService.getAll();
  });

  ipcMain.handle("categories:create", async (_, data) => {
    return await categoryService.create(data);
  });

  // Report handlers
  ipcMain.handle("reports:dashboard", async () => {
    return await reportService.getDashboardStats();
  });

  ipcMain.handle("reports:sales", async (_, filters) => {
    return await reportService.getSalesReport(filters);
  });

  ipcMain.handle("reports:stock", async () => {
    return await reportService.getStockReport();
  });

  ipcMain.handle("reports:expiry", async () => {
    return await reportService.getExpiryReport();
  });

  // Setting handlers
  ipcMain.handle("settings:get", async (_, key: string) => {
    return await settingService.get(key);
  });

  ipcMain.handle("settings:set", async (_, key: string, value: string) => {
    return await settingService.set(key, value);
  });
}
