"use client"; //หน้าตะกร้าสินค้า ดึง API จาก cart

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]); // เก็บรายการสินค้าในตะกร้า
  const [loading, setLoading] = useState(true); // เก็บสถานะว่ากำลังโหลดอยู่ไหม

  useEffect(() => { // โหลดข้อมูลตะกร้าตอนหน้าเปิดครั้งแรก
    fetchCart();
  }, []);

  async function fetchCart() { // ฟังก์ชันดึงข้อมูลตะกร้าจาก API
    const res = await fetch("/api/cart");
    const data = await res.json();
    setCartItems(data); // เก็บข้อมูลสินค้าในตะกร้า
    setLoading(false); // ปิด loading
  }
// ฟังก์ชันเพิ่ม/ลดจำนวนสินค้า
  async function updateQty(product_id, action) {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id, action }),
    });
    fetchCart(); // โหลดตะกร้าใหม่หลังอัปเดต
  }
// ฟังก์ชันลบสินค้าออกจากตะกร้า
  async function removeItem(product_id) {
    await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id }),// ส่ง id สินค้าที่จะลบ
    });
    fetchCart(); // โหลดตะกร้าใหม่หลังลบ
  }
// คำนวณยอดรวมทั้งหมด (ราคา × จำนวน ของทุกชิ้น)
  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 860px; margin: 0 auto; padding: 40px 2rem 80px; }
        .sw-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 32px; letter-spacing: 0.1em; color: #111;
          border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 28px;
        }
        .sw-table { width: 100%; border-collapse: collapse; font-family: 'Barlow', sans-serif; font-size: 14px; }
        .sw-table th {
          font-family: 'Bebas Neue', sans-serif; font-size: 14px;
          letter-spacing: 0.1em; background: #111; color: #fff;
          padding: 10px 14px; text-align: left;
        }
        .sw-table td { padding: 12px 14px; border-bottom: 1px solid #eee; vertical-align: middle; }
        .sw-table tr:last-child td { border-bottom: none; }
        .sw-table tr:hover td { background: #fafafa; }
        .qty-wrap { display: flex; align-items: center; gap: 8px; }
        .qty-btn {
          width: 28px; height: 28px; background: #111; color: #fff;
          border: none; font-size: 16px; cursor: pointer; font-weight: 600;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.15s;
        }
        .qty-btn:hover { background: #f5c500; color: #111; }
        .qty-num { font-weight: 600; font-size: 15px; min-width: 24px; text-align: center; }
        .sw-btn-remove {
          font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase;
          background: transparent; color: #cc3333; border: 1.5px solid #cc3333;
          padding: 5px 12px; cursor: pointer; transition: all 0.15s;
        }
        .sw-btn-remove:hover { background: #cc3333; color: #fff; }
        .sw-total-bar {
          display: flex; justify-content: space-between; align-items: center;
          font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 0.08em;
          background: #fff; border: 1.5px solid #111; padding: 16px 20px; margin-top: 20px;
        }
        .sw-actions { display: flex; gap: 12px; margin-top: 16px; }
        .sw-btn {
          font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600;
          letter-spacing: 0.14em; text-transform: uppercase; text-decoration: none;
          padding: 11px 24px; border: 1.5px solid; cursor: pointer; transition: all 0.15s;
          display: inline-block;
        }
        .sw-btn-yellow { background: #f5c500; color: #111; border-color: #f5c500; }
        .sw-btn-yellow:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-btn-outline { background: transparent; color: #111; border-color: #aaa; }
        .sw-btn-outline:hover { background: #111; color: #fff; border-color: #111; }
        .sw-empty { text-align: center; padding: 80px 0; }
        .sw-empty-label {
          font-family: 'Bebas Neue', sans-serif; font-size: 40px;
          letter-spacing: 0.1em; color: #ddd; margin-bottom: 20px;
        }
        .sw-loading {
          text-align: center; padding: 60px 0;
          font-family: 'Barlow', sans-serif; font-size: 13px;
          letter-spacing: 0.1em; text-transform: uppercase; color: #aaa;
        }
      `}</style>

      <Navbar />

      <div className="sw-wrap">
        <div className="sw-title">Your Cart</div>

        {loading ? (
          <div className="sw-loading">Loading...</div>

        ) : cartItems.length === 0 ? ( // ตะกร้าว่าง
          <div className="sw-empty">
            <div className="sw-empty-label">Cart is Empty</div>
            <a href="/" className="sw-btn sw-btn-outline">← Shop Now</a>
          </div>

        ) : (
          <>
            <table className="sw-table"> {/* ตารางแสดงสินค้าในตะกร้า */}
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {/* วนลูปแสดงสินค้าทุกชิ้นในตะกร้า */}
                {cartItems.map((item) => (
                  <tr key={item.product_id}>
                    {/* ชื่อสินค้า */}
                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                    {/* ราคาต่อชิ้น */}
                    <td>฿{Number(item.price).toLocaleString()}</td>
                    {/* ปุ่มเพิ่ม/ลดจำนวน */}
                    <td>
                      <div className="qty-wrap">
                        {/* ปุ่ม - ลดจำนวน ถ้าเหลือ 1 จะลบออกเลย */}
                        <button className="qty-btn" onClick={() => updateQty(item.product_id, "decrease")}>−</button>
                        <span className="qty-num">{item.quantity}</span> {/* แสดงจำนวนปัจจุบัน */}
                         {/* ปุ่ม + เพิ่มจำนวน */}
                        <button className="qty-btn" onClick={() => updateQty(item.product_id, "increase")}>+</button>
                      </div>
                    </td>
                    {/* ราคารวมของสินค้านั้น (ราคา × จำนวน) */}
                    <td style={{ fontWeight: 600 }}>
                      ฿{(item.price * item.quantity).toLocaleString()}
                    </td>
                    {/* ปุ่มลบสินค้าออกจากตะกร้า */}
                    <td>
                      <button className="sw-btn-remove" onClick={() => removeItem(item.product_id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="sw-total-bar"> {/* แถบยอดรวมทั้งหมด */}
              <span>Total</span>
              <span>฿{total.toLocaleString()}</span>
            </div>

            <div className="sw-actions"> {/* ปุ่มด้านล่าง */}
              <a href="/" className="sw-btn sw-btn-outline">← Continue Shopping</a>
              <a href="/checkout" className="sw-btn sw-btn-yellow">Checkout →</a>
            </div>
          </>
        )}
      </div>
    </>
  );
}