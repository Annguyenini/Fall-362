import type { ParsedCsv } from "./import_items"
import inventoryController, {
  type CatalogItem,
  type InventoryImportPayload,
} from "../../core/inventory_controller";
const requiredColumns = ["sku", "title", "price", "quantity", "shelf"];

export function parseInventoryCsv(csvText: string): ParsedCsv {
  const rows = extractCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error("CSV must include a header and at least one item row.");
  }

  const headers = rows[0].map((header, index) =>
    (index === 0 ? header.replace(/^\uFEFF/, "") : header).trim().toLowerCase(),
  );
  const columnIndexes = new Map(headers.map((header, index) => [header, index]));
  const missingColumns = requiredColumns.filter((column) => !columnIndexes.has(column));
  if (missingColumns.length > 0) {
    throw new Error(`Missing required CSV column${missingColumns.length > 1 ? "s" : ""}: ${missingColumns.join(", ")}.`);
  }

  const getValue = (row: string[], column: string) =>
    (row[columnIndexes.get(column)!] ?? "").trim();
  const catalogItems = new Map<number, CatalogItem>();
  const stock: InventoryImportPayload["stock"] = [];

  rows.slice(1).forEach((row, rowIndex) => {
    const recordNumber = rowIndex + 1;
    if (row.length !== headers.length) {
      throw new Error(`CSV row ${recordNumber} has ${row.length} fields; expected ${headers.length}.`);
    }

    const sku = Number(getValue(row, "sku"));
    const title = getValue(row, "title");
    const priceValue = getValue(row, "price");
    const price = Number(priceValue);
    const quantity = Number(getValue(row, "quantity"));
    const shelf = getValue(row, "shelf");

    if (!Number.isSafeInteger(sku) || sku <= 0) {
      throw new Error(`CSV row ${recordNumber} has an invalid SKU.`);
    }
    if (!title) throw new Error(`CSV row ${recordNumber} is missing a title.`);
    if (!priceValue || !Number.isFinite(price) || price < 0) {
      throw new Error(`CSV row ${recordNumber} has an invalid price.`);
    }
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new Error(`CSV row ${recordNumber} has an invalid quantity; use a positive whole number.`);
    }
    if (!shelf) throw new Error(`CSV row ${recordNumber} is missing a shelf.`);

    if (!catalogItems.has(sku)) catalogItems.set(sku, { sku, title, price });
    stock.push({ sku, quantity, shelf });
  });

  return { payload: { items: [...catalogItems.values()], stock }, rowCount: stock.length };
}


export function extractCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const character = csvText[index];

    if (character === '"') {
      if (inQuotes && csvText[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (character === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !inQuotes) {
      if (character === "\r" && csvText[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (inQuotes) throw new Error("CSV contains a quoted field that was not closed.");

  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}
