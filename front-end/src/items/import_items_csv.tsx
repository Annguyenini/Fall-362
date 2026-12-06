import { useState, type ChangeEvent } from "react";
import inventoryController, { type CatalogItem } from "../core/inventory_controller";
import { extractCsvRows } from "../inventory/tools/csv_parser";

type ImportItemsCsvProps = {
  onImported: () => Promise<void>;
};

function parseCatalogCsv(csvText: string): CatalogItem[] {
  const rows = extractCsvRows(csvText);
  if (rows.length < 2) {
    throw new Error("CSV must include a header and at least one item row.");
  }

  const headers = rows[0].map((header, index) =>
    (index === 0 ? header.replace(/^\uFEFF/, "") : header).trim().toLowerCase(),
  );
  const columnIndexes = new Map(headers.map((header, index) => [header, index]));
  const requiredColumns = ["sku", "title", "price"];
  const missingColumns = requiredColumns.filter((column) => !columnIndexes.has(column));
  if (missingColumns.length) {
    throw new Error(`Missing required CSV column${missingColumns.length > 1 ? "s" : ""}: ${missingColumns.join(", ")}.`);
  }

  const seenSkus = new Set<number>();
  return rows.slice(1).map((row, index) => {
    const recordNumber = index + 1;
    if (row.length !== headers.length) {
      throw new Error(`CSV row ${recordNumber} has ${row.length} fields; expected ${headers.length}.`);
    }
    const value = (column: string) => (row[columnIndexes.get(column)!] ?? "").trim();
    const sku = Number(value("sku"));
    const title = value("title");
    const priceValue = value("price");
    const price = Number(priceValue);

    if (!Number.isSafeInteger(sku) || sku < 0) {
      throw new Error(`CSV row ${recordNumber} has an invalid SKU.`);
    }
    if (!title) throw new Error(`CSV row ${recordNumber} is missing a title.`);
    if (!priceValue || !Number.isFinite(price) || price < 0) {
      throw new Error(`CSV row ${recordNumber} has an invalid price.`);
    }
    if (seenSkus.has(sku)) throw new Error(`CSV contains SKU ${sku} more than once.`);
    seenSkus.add(sku);
    return { sku, title, price };
  });
}

export default function ImportItemsCsv({ onImported }: ImportItemsCsvProps) {
  const [fileName, setFileName] = useState("");
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileName(file?.name ?? "");
    setItems(null);
    setError(null);
    setNotice(null);
    if (!file) return;

    try {
      setItems(parseCatalogCsv(await file.text()));
    } catch (parseError: unknown) {
      setError(parseError instanceof Error ? parseError.message : "Could not read this CSV file.");
    }
  }

  async function handleImport() {
    if (!items) return;
    if (!window.confirm(`Import ${items.length} catalog item(s)? Existing SKUs will be skipped.`)) return;

    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = await inventoryController.importCatalogItems(items);
      setNotice(`Imported ${result.items_inserted} item(s). Skipped ${result.items_skipped} existing SKU(s).`);
      setItems(null);
      setFileName("");
      try {
        await onImported();
      } catch {
        setError("Items were imported, but the catalog list could not be refreshed.");
      }
    } catch (importError: unknown) {
      setError(importError instanceof Error ? importError.message : "Could not import catalog items.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="item-create-card catalog-import-card" aria-labelledby="import-catalog-title">
      <h2 id="import-catalog-title">Import items from CSV</h2>
      <p className="items-management-note">CSV columns: <code>sku,title,price</code>.</p>
      <label className="catalog-import-label" htmlFor="catalog-import-file">Choose CSV file</label>
      <input
        id="catalog-import-file"
        className="catalog-import-input"
        type="file"
        accept=".csv,text/csv"
        onChange={(event) => void handleFileChange(event)}
        disabled={loading}
      />
      {fileName && <p className="items-management-note">Selected: {fileName}</p>}
      {items && (
        <>
          <div className="catalog-import-summary">
            <p>Ready to import {items.length} catalog item(s).</p>
            <button className="items-primary-button" type="button" onClick={() => void handleImport()} disabled={loading}>
              {loading ? "Importing…" : "Import items"}
            </button>
          </div>
          <div className="catalog-table-scroll catalog-import-preview">
            <table className="catalog-table">
              <thead>
                <tr><th scope="col">SKU</th><th scope="col">Item</th><th scope="col">Price</th></tr>
              </thead>
              <tbody>
                {items.slice(0, 10).map((item) => (
                  <tr key={item.sku}>
                    <td className="catalog-sku">{item.sku}</td>
                    <td>{item.title}</td>
                    <td>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {items.length > 10 && <p className="items-management-note">Showing the first 10 of {items.length} items.</p>}
        </>
      )}
      {error && <p className="items-feedback items-feedback-error" role="alert">{error}</p>}
      {notice && <p className="items-feedback items-feedback-success" role="status">{notice}</p>}
    </section>
  );
}
