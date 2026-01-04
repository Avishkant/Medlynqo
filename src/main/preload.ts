import { contextBridge, ipcRenderer } from "electron";

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electronAPI", {
  // Auth
  login: (username: string, password: string) =>
    ipcRenderer.invoke("auth:login", username, password),
  logout: () => ipcRenderer.invoke("auth:logout"),

  // Medicines
  getMedicines: (filters?: any) =>
    ipcRenderer.invoke("medicines:getAll", filters),
  getMedicine: (id: string) => ipcRenderer.invoke("medicines:getOne", id),
  createMedicine: (data: any) => ipcRenderer.invoke("medicines:create", data),
  updateMedicine: (id: string, data: any) =>
    ipcRenderer.invoke("medicines:update", id, data),
  deleteMedicine: (id: string) => ipcRenderer.invoke("medicines:delete", id),
  searchMedicines: (query: string) =>
    ipcRenderer.invoke("medicines:search", query),

  // Batches
  getBatches: (medicineId: string) =>
    ipcRenderer.invoke("batches:getAll", medicineId),
  createBatch: (data: any) => ipcRenderer.invoke("batches:create", data),
  updateBatch: (id: string, data: any) =>
    ipcRenderer.invoke("batches:update", id, data),

  // Sales
  createSale: (data: any) => ipcRenderer.invoke("sales:create", data),
  getSales: (filters?: any) => ipcRenderer.invoke("sales:getAll", filters),
  getSale: (id: string) => ipcRenderer.invoke("sales:getOne", id),

  // Purchases
  createPurchase: (data: any) => ipcRenderer.invoke("purchases:create", data),
  getPurchases: (filters?: any) =>
    ipcRenderer.invoke("purchases:getAll", filters),

  // Customers
  getCustomers: () => ipcRenderer.invoke("customers:getAll"),
  createCustomer: (data: any) => ipcRenderer.invoke("customers:create", data),
  searchCustomers: (query: string) =>
    ipcRenderer.invoke("customers:search", query),

  // Suppliers
  getSuppliers: () => ipcRenderer.invoke("suppliers:getAll"),
  createSupplier: (data: any) => ipcRenderer.invoke("suppliers:create", data),

  // Categories
  getCategories: () => ipcRenderer.invoke("categories:getAll"),
  createCategory: (data: any) => ipcRenderer.invoke("categories:create", data),

  // Reports
  getDashboardStats: () => ipcRenderer.invoke("reports:dashboard"),
  getSalesReport: (filters: any) =>
    ipcRenderer.invoke("reports:sales", filters),
  getStockReport: () => ipcRenderer.invoke("reports:stock"),
  getExpiryReport: () => ipcRenderer.invoke("reports:expiry"),

  // Settings
  getSetting: (key: string) => ipcRenderer.invoke("settings:get", key),
  setSetting: (key: string, value: string) =>
    ipcRenderer.invoke("settings:set", key, value),
});

// Type declaration for TypeScript
export interface IElectronAPI {
  login: (username: string, password: string) => Promise<any>;
  logout: () => Promise<void>;
  getMedicines: (filters?: any) => Promise<any[]>;
  getMedicine: (id: string) => Promise<any>;
  createMedicine: (data: any) => Promise<any>;
  updateMedicine: (id: string, data: any) => Promise<any>;
  deleteMedicine: (id: string) => Promise<void>;
  searchMedicines: (query: string) => Promise<any[]>;
  getBatches: (medicineId: string) => Promise<any[]>;
  createBatch: (data: any) => Promise<any>;
  updateBatch: (id: string, data: any) => Promise<any>;
  createSale: (data: any) => Promise<any>;
  getSales: (filters?: any) => Promise<any[]>;
  getSale: (id: string) => Promise<any>;
  createPurchase: (data: any) => Promise<any>;
  getPurchases: (filters?: any) => Promise<any[]>;
  getCustomers: () => Promise<any[]>;
  createCustomer: (data: any) => Promise<any>;
  searchCustomers: (query: string) => Promise<any[]>;
  getSuppliers: () => Promise<any[]>;
  createSupplier: (data: any) => Promise<any>;
  getCategories: () => Promise<any[]>;
  createCategory: (data: any) => Promise<any>;
  getDashboardStats: () => Promise<any>;
  getSalesReport: (filters: any) => Promise<any>;
  getStockReport: () => Promise<any[]>;
  getExpiryReport: () => Promise<any[]>;
  getSetting: (key: string) => Promise<string | null>;
  setSetting: (key: string, value: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
