export const BASE_API ="/api"

export const GET_INVENTORIES_API = () => `${BASE_API}/inventories`;

export const CREATE_INVENTORY_API = () => `${BASE_API}/inventories`;

export const DELETE_INVENTORY_API = (inventory_id: string) =>
  `${BASE_API}/inventories/${encodeURIComponent(inventory_id)}`;

export const GET_ITEM_API = (sku: number) => `${BASE_API}/item/${sku}`;

export const GET_ALL_ITEMS_API = () => `${BASE_API}/items`;

export const IMPORT_CATALOG_ITEMS_API = () => `${BASE_API}/items/import`;

export const CREATE_ITEM_API = () => `${BASE_API}/item`;

export const DELETE_ITEM_API = (sku: number) => `${BASE_API}/item/${sku}`;

export const REMOVE_STOCK_FROM_INVENTORY_API = (inventory_id: string, sku: number) =>
  `${BASE_API}/inventory/${encodeURIComponent(inventory_id)}/${sku}`;

export const SET_INVENTORY_DISCOUNT_API = (inventory_id: string, sku: number) =>
  `${BASE_API}/inventory/${encodeURIComponent(inventory_id)}/${sku}/discount`;
export const MODIFY_STOCK = (inventory_id: string, sku: number) =>
  `${BASE_API}/inventory/${encodeURIComponent(inventory_id)}/${sku}`;
export const MODIFY_THRESHOLD = (inventory_id: string, sku: number) =>
  `${BASE_API}/inventory/${encodeURIComponent(inventory_id)}/${sku}/threshold`;

export const GET_ITEMS_FROM_INVENTORY_API = (inventory_id:string) => {
  return `${BASE_API}/inventory/${inventory_id}/items`
}
export const INSERT_ITEM_TO_INVENTORY_API = () => {
  return `${BASE_API}/inventory`
}

export const IMPORT_INVENTORY_ITEMS_API = (inventory_id: string) =>
  `${BASE_API}/inventory/${encodeURIComponent(inventory_id)}/import`;
