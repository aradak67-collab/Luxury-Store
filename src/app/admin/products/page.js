"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function AdminProductsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", price: "", stock: "", image: "", size: "" });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && session.user.role !== "admin") router.push("/");
  }, [session, status]);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const res = await fetch("/api/admin/products");
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  }

  async function handleSave() {
  const formData = new FormData();
  formData.append("name", form.name);
  formData.append("price", form.price);
  formData.append("stock", form.stock);
  formData.append("size", form.size);
  formData.append("existingImage", form.image);
  if (form.imageFile) {
    formData.append("image", form.imageFile);
  }
  if (editing) formData.append("id", editing);

  const method = editing ? "PATCH" : "POST";
  await fetch("/api/admin/products", { method, body: formData });

  setShowForm(false);
  setEditing(null);
  setForm({ name: "", price: "", stock: "", image: "", size: "", imageFile: null });
  fetchProducts();
}

  async function handleDelete(id) {
    if (!confirm("ลบสินค้านี้?")) return;
    await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    fetchProducts();
  }

  function openEdit(product) {
    setEditing(product.id);
    setForm({ name: product.name, price: product.price, stock: product.stock, image: product.image || "", size: product.size || "" });
    setShowForm(true);
  }

  function openAdd() {
    setEditing(null);
    setForm({ name: "", price: "", stock: "", image: "", size: "" });
    setShowForm(true);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 1100px; margin: 0 auto; padding: 40px 2rem 80px; }
        .sw-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 28px; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; color: #111; margin: 0; }
        .sw-btn-add { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 10px 22px; background: #f5c500; color: #111; border: 1.5px solid #f5c500; cursor: pointer; transition: all 0.15s; }
        .sw-btn-add:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-table { width: 100%; border-collapse: collapse; font-family: 'Barlow', sans-serif; font-size: 14px; background: #fff; }
        .sw-table th { font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 0.1em; background: #111; color: #fff; padding: 10px 14px; text-align: left; }
        .sw-table td { padding: 12px 14px; border-bottom: 1px solid #eee; vertical-align: middle; }
        .sw-table tr:last-child td { border-bottom: none; }
        .sw-table tr:hover td { background: #fafafa; }
        .sw-btn-edit { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; padding: 5px 12px; background: #111; color: #fff; border: 1.5px solid #111; cursor: pointer; transition: all 0.15s; margin-right: 6px; }
        .sw-btn-edit:hover { background: #f5c500; color: #111; border-color: #f5c500; }
        .sw-btn-del { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; padding: 5px 12px; background: transparent; color: #cc3333; border: 1.5px solid #cc3333; cursor: pointer; transition: all 0.15s; }
        .sw-btn-del:hover { background: #cc3333; color: #fff; }

        .sw-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; align-items: center; justify-content: center; }
        .sw-modal { background: #fff; padding: 32px; width: 100%; max-width: 480px; border: 1.5px solid #111; }
        .sw-modal-title { font-family: 'Bebas Neue', sans-serif; font-size: 24px; letter-spacing: 0.1em; margin-bottom: 20px; }
        .sw-field { margin-bottom: 16px; }
        .sw-field label { display: block; font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #555; margin-bottom: 6px; }
        .sw-field input { width: 100%; padding: 10px 14px; border: 1.5px solid #ccc; font-family: 'Barlow', sans-serif; font-size: 14px; outline: none; transition: border-color 0.15s; box-sizing: border-box; }
        .sw-field input:focus { border-color: #111; }
        .sw-modal-actions { display: flex; gap: 10px; margin-top: 24px; }
        .sw-btn-save { flex: 1; font-family: 'Barlow', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 12px; background: #f5c500; color: #111; border: 1.5px solid #f5c500; cursor: pointer; transition: all 0.15s; }
        .sw-btn-save:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-btn-cancel { flex: 1; font-family: 'Barlow', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 12px; background: transparent; color: #111; border: 1.5px solid #ccc; cursor: pointer; transition: all 0.15s; }
        .sw-btn-cancel:hover { border-color: #111; }
        .sw-loading { text-align: center; padding: 60px 0; font-family: 'Barlow', sans-serif; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; color: #aaa; }
        .sw-back { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; text-decoration: none; color: #888; margin-bottom: 20px; display: inline-block; }
        .sw-back:hover { color: #111; }
      `}</style>

      <Navbar />

      <div className="sw-wrap">
        <a href="/admin" className="sw-back">← Back to Dashboard</a>

        <div className="sw-header">
          <h1 className="sw-title">Manage Products</h1>
          <button className="sw-btn-add" onClick={openAdd}>+ Add Product</button>
        </div>

        {loading ? (
          <div className="sw-loading">Loading...</div>
        ) : (
          <table className="sw-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Size</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Image</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ color: "#aaa" }}>#{p.id}</td>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td>{p.size || "-"}</td>
                  <td>฿{Number(p.price).toLocaleString()}</td>
                  <td>{p.stock}</td>
                  <td style={{ color: "#aaa", fontSize: 12 }}>{p.image || "-"}</td>
                  <td>
                    <button className="sw-btn-edit" onClick={() => openEdit(p)}>Edit</button>
                    <button className="sw-btn-del" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && (
        <div className="sw-overlay">
          <div className="sw-modal">
            <div className="sw-modal-title">{editing ? "Edit Product" : "Add Product"}</div>

            <div className="sw-field">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product name" />
            </div>
            <div className="sw-field">
              <label>Price</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0" />
            </div>
            <div className="sw-field">
              <label>Stock</label>
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" />
            </div>
            <div className="sw-field">
              <label>Size</label>
              <input value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} placeholder="e.g. XL, 42" />
            </div>
            <div className="sw-field">
  <label>Image</label>
  {form.image && (
    <div style={{ marginBottom: 8 }}>
      <img src={`/uploads/${form.image}`} style={{ width: 80, height: 80, objectFit: "cover", border: "1.5px solid #eee" }} />
    </div>
  )}
  <input
    type="file"
    accept="image/*"
    onChange={(e) => setForm({ ...form, imageFile: e.target.files[0] })}
    style={{ fontFamily: "Barlow, sans-serif", fontSize: 13 }}
  />
</div>

            <div className="sw-modal-actions">
              <button className="sw-btn-save" onClick={handleSave}>Save</button>
              <button className="sw-btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}