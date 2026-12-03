import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import inventoryController from "../core/inventory_controller";
import "../styles/home.css";

type Inventory = { inventory_id: string; location: string };

// Sample data for now. Swap for backend data later.
const lowStock = [
  { id: 1, name: "Item 1", category: "category 1", quantity: 0, reorderLevel: 25 },
  { id: 2, name: "Item 2", category: "category 2", quantity: 4, reorderLevel: 20 },
  { id: 3, name: "Item 3", category: "category 3", quantity: 6, reorderLevel: 15 },
  { id: 4, name: "Item 4", category: "category 4", quantity: 9, reorderLevel: 12 },
];

const summary = { total: 0, low: 0, out: 0, categories: 0 };

export default function Home() {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingInventoryId, setDeletingInventoryId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    inventoryController.getInventories()
      .then((data) => { if (!cancelled) setInventories(data); })
      .catch(() => { if (!cancelled) setError("Could not load inventories. Please try again."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function handleDeleteInventory(inventory: Inventory) {
    if (!window.confirm(`Delete the ${inventory.location} inventory? This will remove its stock records.`)) return;

    setDeletingInventoryId(inventory.inventory_id);
    setDeleteError(null);
    try {
      await inventoryController.deleteInventory(inventory.inventory_id);
      setInventories((current) => current.filter((item) => item.inventory_id !== inventory.inventory_id));
    } catch (deleteErr: unknown) {
      setDeleteError(deleteErr instanceof Error ? deleteErr.message : "Could not delete inventory.");
    } finally {
      setDeletingInventoryId(null);
    }
  }

  return (
    <>
<header className="site-header">
  <Link className="brand" to="/home">Inventory</Link>
  <nav aria-label="Main">
    <NavLink to="/home">Home</NavLink>
    <NavLink to="/home#inventories">Inventory</NavLink>
    <NavLink to="/items">Items</NavLink>
  </nav>
</header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Inventory Management</h1>
            <p>Track stock levels, catch low items early, and keep every count in one place.</p>
            <div className="actions">
              <Link className="btn btn-primary" to="/home#inventories">View inventory</Link>
              <Link className="btn btn-secondary" to="/create-inventory">Create inventory</Link>
              {/*<Link className="btn btn-secondary" to="/add-item">Add an item</Link>*/}
            </div>
          </div>

          {/*<aside className="stock-board" aria-labelledby="board-title">
            <h2 id="board-title">Needs restocking</h2>
            <ul className="board-list">
              {lowStock.map((item) => (
                <li key={item.id}>
                  <div>
                    <div className="item-name">{item.name}</div>
                    <div className="item-meta">{item.category} - reorder at {item.reorderLevel}</div>
                  </div>
                  <div className={`qty${item.quantity === 0 ? " out" : ""}`}>
                    {item.quantity === 0 ? "Out" : `${item.quantity} left`}
                  </div>
                </li>
              ))}
            </ul>
            <Link className="board-link" to="/inventory?filter=low">See all low stock</Link>
          </aside>*/}
        </section>

        <section className="inventory-list" id="inventories" aria-labelledby="inventories-title">
          <div className="inventory-list-heading">
            <div>
              <h2 id="inventories-title">Your inventories</h2>
              <p>Select a location to view its stock.</p>
            </div>
          </div>
          {loading ? <p role="status">Loading inventories…</p> : null}
          {error ? <p className="status-msg" role="alert">{error}</p> : null}
          {deleteError ? <p className="status-msg" role="alert">{deleteError}</p> : null}
          {!loading && !error && inventories.length === 0 ? <p>No inventories found.</p> : null}
          {!loading && !error && inventories.length > 0 ? (
            <div className="inventory-cards">
              {inventories.map((inventory) => (
                <article className="inventory-card" key={inventory.inventory_id}>
                  <Link
                    className="inventory-card-link"
                    to={`/inventory?inventory_id=${encodeURIComponent(inventory.inventory_id)}`}
                  >
                    <span className="inventory-card-label">Inventory location</span>
                    <strong>{inventory.location}</strong>
                    <span className="inventory-card-action">View inventory <span aria-hidden="true">→</span></span>
                  </Link>
                  <button
                    className="inventory-delete-button"
                    type="button"
                    onClick={() => void handleDeleteInventory(inventory)}
                    disabled={deletingInventoryId !== null}
                  >
                    {deletingInventoryId === inventory.inventory_id ? "Deleting…" : "Delete inventory"}
                  </button>
                </article>
              ))}
            </div>
          ) : null}
        </section>

        {/*<section className="summary" aria-label="Inventory summary">
          <dl>
            <div><dt>Total items</dt><dd>{summary.total}</dd></div>
            <div><dt>Low stock</dt><dd>{summary.low}</dd></div>
            <div><dt>Out of stock</dt><dd>{summary.out}</dd></div>
            <div><dt>Categories</dt><dd>{summary.categories}</dd></div>
          </dl>
        </section>*/}
      </main>

      <footer className="site-footer"><p>StockRoom inventory system</p></footer>
    </>
  );
}
