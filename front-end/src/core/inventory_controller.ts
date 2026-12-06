import { InventoryStock } from '../data-shapes/inventory-stock'
import * as API from './API/api'

export type CatalogItem = { sku: number; title: string; price: number };
export type InventoryImportPayload = {
  items: CatalogItem[];
  stock: { sku: number; quantity: number; shelf: string }[];
};

class InventoryController{
  // this class will manage calling backend feature related to a specific InventoryController
  //
  //
  async getInventories() {
    const response = await fetch(API.GET_INVENTORIES_API(), { method: "GET" });
    if (!response.ok) {
      throw new Error("Failed to load inventories");
    }
    return await response.json() as { inventory_id: string; location: string }[];
  }

  async createInventory(location: string): Promise<{ inventory_id: string; location: string }> {
  const response = await fetch(API.CREATE_INVENTORY_API(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail ?? "Could not create inventory.");
  }
  return (data.inventory ?? data) as { inventory_id: string; location: string };
}

  async deleteInventory(inventoryId: string): Promise<void> {
    const response = await fetch(API.DELETE_INVENTORY_API(inventoryId), { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not delete inventory.");
    }
  }

  async getItem(sku: number) {
    const response = await fetch(API.GET_ITEM_API(sku), { method: "GET" });
    if (!response.ok) {
      throw new Error(response.status === 404 ? "Item not found." : "Failed to load item details.");
    }
    return await response.json() as { sku: number; title: string; price: number };
  }

  async getAllItems(): Promise<CatalogItem[]> {
    const response = await fetch(API.GET_ALL_ITEMS_API());
    if (!response.ok) throw new Error("Could not load items.");
    return await response.json() as CatalogItem[];
  }

  async createCatalogItem(item: CatalogItem): Promise<CatalogItem> {
    const response = await fetch(API.CREATE_ITEM_API(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not add item.");
    }
    return data.item as CatalogItem;
  }

  async importCatalogItems(items: CatalogItem[]) {
    const response = await fetch(API.IMPORT_CATALOG_ITEMS_API(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not import catalog items.");
    }
    return data as {
      message: string;
      items_received: number;
      items_inserted: number;
      items_skipped: number;
    };
  }

  async deleteCatalogItem(sku: number): Promise<void> {
    const response = await fetch(API.DELETE_ITEM_API(sku), { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not delete item.");
    }
  }

  async removeStockFromInventory(inventoryId: string, sku: number): Promise<void> {
    const response = await fetch(API.REMOVE_STOCK_FROM_INVENTORY_API(inventoryId, sku), {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not remove item from this inventory.");
    }
  }

  async setInventoryDiscount(inventoryId: string, sku: number, discountPercent: number): Promise<void> {
    const response = await fetch(API.SET_INVENTORY_DISCOUNT_API(inventoryId, sku), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discount_percent: discountPercent }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not set item discount.");
    }
  }
  async modifyStock(inventoryId: string, sku: number, new_data:object): Promise<void> {
    const response = await fetch(API.MODIFY_STOCK(inventoryId, sku), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(new_data),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not set item new quantity.");
    }
  }
  async modifyThreshold(inventoryId: string, sku: number, quantity_threshold:number): Promise<void> {
    const response = await fetch(API.MODIFY_THRESHOLD(inventoryId, sku), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({quantity_threshold}),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not set item new quantity threshold.");
    }
  }
  async getInventoryItems(inventory_id: string) {
    try {
      const response = await fetch(API.GET_ITEMS_FROM_INVENTORY_API(inventory_id), ({
        method: "GET"
      }))
      const data = await response.json()
      console.log(data)
      if (response.status != 200 || !data) {
        return {
          "data": null,
          "error": "Failed to get items"
        }
      }
      return {
        "data": data,
        "error": null
      }
    }
    catch (err) {
      throw err
    }
  }

  async insertItemToInventory(stock: InventoryStock) {
    if (!stock) throw new Error("Stock could not be null")
    console.log(stock)
    const response = await fetch(API.INSERT_ITEM_TO_INVENTORY_API(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body:JSON.stringify(stock)
    })
    const data = await response.json()
    console.log(data)
    if (response.status >= 300 || !data) {
      return {
        "data": null,
        "error":"Failed to insert item"
      }
    }
    return {
      "data": data,
        "error":null
    }
  }

  async importInventoryItems(inventoryId: string, payload: InventoryImportPayload) {
    const response = await fetch(API.IMPORT_INVENTORY_ITEMS_API(inventoryId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail ?? "Could not import inventory items.");
    }
    return data as { message: string; items_received: number; stock_rows_received: number };
  }

}
export default new InventoryController()
