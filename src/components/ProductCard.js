//card แสดงสินค้าแต่ละชิ้น  ดึง API จากcart ตอนกดปุ่ม Add to Cart
"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";

export default function ProductCard({ product }) { // รับข้อมูลสินค้า 1 ชิ้นมาจาก parent (หน้าแรก)
  const { data: session } = useSession();
  const [toast, setToast] = useState(false); // state เก็บว่าจะแสดง toast "Added to Cart" ไหม
  const [loginToast, setLoginToast] = useState(false);

  async function addToCart() {  // ฟังก์ชันเพิ่มสินค้าเข้าตะกร้า
    if (!session) { // ถ้ายังไม่ได้ login → แสดง toast แจ้งให้ login แทน
      setLoginToast(true);
      setTimeout(() => setLoginToast(false), 2500);
      return;
    }
    await fetch("/api/cart", { // เรียก API เพิ่มสินค้าเข้าตะกร้า
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: product.id }),
    });
    setToast(true); // แสดง toast "Added to Cart"
    setTimeout(() => setToast(false), 2500); // ซ่อน toast หลัง 2.5 วินาที
  }

  const isOutOfStock = product.stock <= 0; // เช็คว่าสินค้าหมดสต็อกไหม (stock = 0)
  const isLowStock = product.stock > 0 && product.stock <= 5;
  // เช็คว่าสินค้าใกล้หมดไหม (stock เหลือ 1-5 ชิ้น)

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600&display=swap');

        .sw-toast {
          position: fixed;
          top: 80px;
          right: 24px;
          z-index: 9999;
          background: #111;
          color: #f5c500;
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          padding: 14px 24px;
          border: 1.5px solid #f5c500;
          box-shadow: 0 8px 32px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          gap: 10px;
          animation: sw-slide-in 0.25s ease;
        }
        .sw-toast-login {
          color: #fff;
          border-color: #cc3333;
        }
        .sw-toast-icon { color: #f5c500; font-size: 10px; }
        .sw-toast-login .sw-toast-icon { color: #cc3333; }
        @keyframes sw-slide-in {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .sw-card {
          background: #fff;
          border: 1.5px solid #e8e8e8;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: border-color 0.2s, transform 0.2s;
        }
        .sw-card:hover {
          border-color: #111;
          transform: translateY(-3px);
        }
        .sw-card-img {
          position: relative;
          overflow: hidden;
          background: #f0f0f0;
          aspect-ratio: 4/3;
        }
        .sw-card-img img {
          width: 100%; height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }
        .sw-card:hover .sw-card-img img {
          transform: scale(1.04);
        }
        .sw-sold-badge {
          position: absolute;
          top: 10px; left: 10px;
          background: #111;
          color: #fff;
          font-family: 'Barlow', sans-serif;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          padding: 4px 10px;
        }
        .sw-card-body {
          padding: 16px 16px 12px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .sw-card-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 20px;
          letter-spacing: 0.08em;
          color: #111;
          line-height: 1.2;
          margin: 0;
        }
        .sw-card-size {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #999;
        }
        .sw-card-price {
          font-family: 'Barlow', sans-serif;
          font-size: 16px;
          font-weight: 600;
          color: #111;
          margin-top: 4px;
        }
        .sw-stock {
          font-family: 'Barlow', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-top: auto;
          padding-top: 6px;
          color: #aaa;
        }
        .sw-stock.low { color: #cc4400; }
        .sw-card-footer { padding: 0 16px 16px; }
        .sw-btn-add {
          display: block; width: 100%;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.15em; text-transform: uppercase;
          padding: 11px 0;
          background: #111; color: #fff;
          border: 1.5px solid #111;
          cursor: pointer;
          transition: all 0.15s;
        }
        .sw-btn-add:hover {
          background: #f5c500;
          color: #111;
          border-color: #f5c500;
        }
        .sw-btn-disabled {
          display: block; width: 100%;
          font-family: 'Barlow', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.15em; text-transform: uppercase;
          padding: 11px 0;
          background: #f5f5f5; color: #bbb;
          border: 1.5px solid #e0e0e0;
          cursor: not-allowed;
        }
      `}</style>

      {toast && ( /* แสดง toast "Item Added to Your Cart" ตอนเพิ่มสำเร็จ */
        <div className="sw-toast">
          <span className="sw-toast-icon">✦</span>
          Item Added to Your Cart
        </div>
      )}

      {loginToast && ( /* แสดง toast "Please Login to Purchase" ตอนยังไม่ได้ login */
        <div className="sw-toast sw-toast-login">
          <span className="sw-toast-icon">⚠</span>
          Please Login to Purchase
        </div>
      )}

      <div className="sw-card">
        <div className="sw-card-img"> {/* ส่วนรูปภาพ ดึงรูปจากโฟลเดอร์ /public/uploads/ */}
          <img src={`/uploads/${product.image}`} alt={product.name} />
          {isOutOfStock && <span className="sw-sold-badge">Sold Out</span>}
        </div>

        <div className="sw-card-body"> {/* ส่วนเนื้อหา ชื่อ/ไซส์/ราคา/สต็อก */}
          <h2 className="sw-card-name">{product.name}</h2>
          {product.size && <p className="sw-card-size">{product.size}</p>}
          <p className="sw-card-price">฿{Number(product.price).toLocaleString()}</p>
          <p className={`sw-stock${isLowStock ? " low" : ""}`}> {/* แสดงสถานะสต็อก 3 แบบ */}
            {isOutOfStock 
              ? "Out of Stock"
              : isLowStock
              ? `Only ${product.stock} left`
              : `In Stock · ${product.stock}`}
          </p>
        </div>

        <div className="sw-card-footer"> 
          {/* ถ้าหมดสต็อก → แสดงปุ่มเทา กดไม่ได้ */}
          {isOutOfStock ? (
            <span className="sw-btn-disabled">Sold Out</span>
          ) : (
            // ถ้ามีสต็อก → แสดงปุ่ม
            // ถ้า login แล้ว → "Add to Cart"
            // ถ้ายังไม่ login → "Login to Buy"
            <button className="sw-btn-add" onClick={addToCart}>
              {session ? "Add to Cart" : "Login to Buy"}
            </button>
          )}
        </div>
      </div>
    </>
  );
} 