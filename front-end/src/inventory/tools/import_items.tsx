import { useState, type ChangeEvent } from "react";
import inventoryController, {
  type CatalogItem,
  type InventoryImportPayload,
} from "../../core/inventory_controller";
import { parseInventoryCsv } from "./csv_parser";

type ImportItemsProps = {
  inventoryId: string;
};

export type ParsedCsv = {
  payload: InventoryImportPayload;
  rowCount: number;
};




export default function ImportItems({ inventoryId }: ImportItemsProps) {
  const [fileName, setFileName] = useState("");
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileName(file?.name ?? "");
    setParsedCsv(null);
    setError(null);
    setSuccess(null);
    if (!file) return;

    try {
      setParsedCsv(parseInventoryCsv(await file.text()));
    } catch (parseError: unknown) {
      setError(parseError instanceof Error ? parseError.message : "Could not read this CSV file.");
    }
  }

  async function handleImport() {
    if (!parsedCsv) return;
    if (!window.confirm(`Import ${parsedCsv.rowCount} stock row(s) into this inventory? Existing quantities will be increased.`)) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await inventoryController.importInventoryItems(inventoryId, parsedCsv.payload);
      setSuccess(`Imported ${result.stock_rows_received} stock row(s) and ${result.items_received} catalog item(s).`);
      setParsedCsv(null);
      setFileName("");
    } catch (importError: unknown) {
      setError(importError instanceof Error ? importError.message : "Could not import this CSV file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="import-items-tool">
      <h2>Import items from CSV</h2>
      <p>Upload a CSV with these columns: <code>sku,title,price,quantity,shelf</code>.</p>
      <label className="import-csv-label" htmlFor="inventory-csv-file">CSV file</label>
      <input
        id="inventory-csv-file"
        className="import-csv-input"
        type="file"
        accept=".csv,text/csv"
        onChange={(event) => void handleFileChange(event)}
        disabled={loading}
      />
      {fileName && <p className="import-csv-file-name">Selected: {fileName}</p>}
      {parsedCsv && (
        <>
          <div className="import-csv-preview" aria-live="polite">
            <p>Ready to import {parsedCsv.rowCount} stock row(s).</p>
            <button type="button" onClick={() => void handleImport()} disabled={loading}>
              {loading ? "Importing…" : "Import CSV"}
            </button>
          </div>
          <div className="items-table-scroll import-csv-table-wrap">
            <table className="items-table">
              <thead>
                <tr>
                  <th scope="col">SKU</th>
                  <th scope="col">Title</th>
                  <th scope="col">Price</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Shelf</th>
                </tr>
              </thead>
              <tbody>
                {parsedCsv.payload.stock.slice(0, 10).map((stock, index) => {
                  const catalogItem = parsedCsv.payload.items.find((item) => item.sku === stock.sku)!;
                  return (
                    <tr key={`${stock.sku}-${index}`}>
                      <td>{stock.sku}</td>
                      <td>{catalogItem.title}</td>
                      <td>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(catalogItem.price)}</td>
                      <td>{stock.quantity}</td>
                      <td>{stock.shelf}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {parsedCsv.rowCount > 10 && <p className="import-csv-file-name">Showing the first 10 of {parsedCsv.rowCount} rows.</p>}
        </>
      )}
      {loading && <p role="status">Importing CSV…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}
    </section>
  );
}
