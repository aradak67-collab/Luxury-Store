"use client"; //หน้าประวัติออเดอร์ของ user ดึง API จาก orders
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]); // เก็บรายการออเดอร์ทั้งหมดของ user
  const [loading, setLoading] = useState(true);

  useEffect(() => { // ถ้ายังไม่ได้ login → redirect ไปหน้า login
    if (status === "unauthenticated") router.push("/login");
  }, [status]);

  useEffect(() => { // ถ้า login แล้ว → ดึงข้อมูลออเดอร์
    if (session) {
      fetch("/api/orders") // เรียก API ดึงออเดอร์ของ user ที่ login อยู่
        .then((r) => r.json())// แปลงเป็น JSON
        .then((data) => { setOrders(data); setLoading(false); });
    }
  }, [session]);

  const statusConfig = { // กำหนดสี/พื้นหลังของแต่ละ status
    pending:    { label: "Pending",    color: "#b8860b", bg: "#fffbe6", border: "#f5c500" },
    processing: { label: "Processing", color: "#1565c0", bg: "#e8f0fe", border: "#2196f3" },
    shipped:    { label: "Shipped",    color: "#6a1b9a", bg: "#f3e5f5", border: "#9c27b0" },
    delivered:  { label: "Delivered",  color: "#2e7d32", bg: "#e8f5e9", border: "#4caf50" },
    completed:  { label: "Completed",  color: "#2e7d32", bg: "#e8f5e9", border: "#4caf50" },
    cancelled:  { label: "Cancelled",  color: "#c62828", bg: "#ffebee", border: "#cc3333" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 900px; margin: 0 auto; padding: 40px 2rem 80px; }

        .sw-header { margin-bottom: 32px; }
        .sw-header-top { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 4px; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; color: #111; margin: 0; }
        .sw-count { font-family: 'Barlow', sans-serif; font-size: 12px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: #999; }

        .sw-card { background: #fff; border: 1.5px solid #e0e0e0; margin-bottom: 16px; overflow: hidden; }
        .sw-card-header { background: #fafafa; border-bottom: 1.5px solid #e0e0e0; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
        .sw-card-header-left { display: flex; align-items: center; gap: 20px; }
        .sw-order-id { font-family: 'Bebas Neue', sans-serif; font-size: 16px; letter-spacing: 0.12em; color: #111; }
        .sw-divider-v { width: 1px; height: 16px; background: #ddd; }
        .sw-date { font-family: 'Barlow', sans-serif; font-size: 12px; color: #888; }
        .sw-status { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; padding: 4px 14px; border: 1.5px solid; border-radius: 2px; }

        .sw-card-body { padding: 20px 24px; }
        .sw-label { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #aaa; margin-bottom: 6px; }
        .sw-products-list { font-family: 'Barlow', sans-serif; font-size: 14px; color: #333; line-height: 1.6; }

        .sw-card-footer { background: #fafafa; border-top: 1.5px solid #e0e0e0; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
        .sw-address-wrap { display: flex; align-items: flex-start; gap: 8px; flex: 1; min-width: 0; }
        .sw-address-icon { color: #aaa; font-size: 13px; margin-top: 1px; flex-shrink: 0; }
        .sw-address-text { font-family: 'Barlow', sans-serif; font-size: 13px; color: #666; line-height: 1.4; }
        .sw-total-wrap { text-align: right; flex-shrink: 0; }
        .sw-total-label { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #aaa; margin-bottom: 2px; }
        .sw-total-amount { font-family: 'Bebas Neue', sans-serif; font-size: 24px; letter-spacing: 0.06em; color: #111; }

        .sw-empty { text-align: center; padding: 80px 0; }
        .sw-empty-label { font-family: 'Bebas Neue', sans-serif; font-size: 40px; letter-spacing: 0.1em; color: #ddd; margin-bottom: 20px; }
        .sw-loading { text-align: center; padding: 60px 0; font-family: 'Barlow', sans-serif; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; color: #aaa; }
        .sw-btn-outline { display: inline-block; font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 11px 28px; border: 1.5px solid #111; color: #111; text-decoration: none; transition: all 0.15s; }
        .sw-btn-outline:hover { background: #111; color: #fff; }
      `}</style>

      <Navbar />

      <div className="sw-wrap">
        <div className="sw-header">
          <div className="sw-header-top">
            <h1 className="sw-title">My Orders</h1>
            {/* แสดงจำนวนออเดอร์ตอนโหลดเสร็จแล้ว */}
            {!loading && (
              <span className="sw-count">{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="sw-loading">Loading...</div>
        ) : orders.length === 0 ? ( // ยังไม่มีออเดอร์
          <div className="sw-empty">
            <div className="sw-empty-label">No Orders Yet</div>
            <a href="/" className="sw-btn-outline">← Shop Now</a>
          </div>
        ) : (
          orders.map((order) => { // มีออเดอร์ → วนลูปแสดงทุกออเดอร์
            // ดึง config สีของ status นั้นๆ ถ้าไม่เจอใช้สีเทา default
            const s = statusConfig[order.status?.toLowerCase()] || { label: order.status, color: "#111", bg: "#f5f5f5", border: "#ccc" };
            return (
              <div className="sw-card" key={order.id}>

                <div className="sw-card-header"> {/* หัวการ์ด: Order ID, วันที่, status */}
                  <div className="sw-card-header-left">
                    <span className="sw-order-id">Order #{order.id}</span>
                    <div className="sw-divider-v" />
                    <span className="sw-date">
                      {new Date(order.created_at).toLocaleDateString("th-TH", {
                        year: "numeric", month: "long", day: "numeric"
                      })}
                    </span>
                  </div>
                  <span className="sw-status" style={{ color: s.color, background: s.bg, borderColor: s.border }}>
                    {s.label}
                  </span>
                </div>

                <div className="sw-card-body"> {/* เนื้อหากลาง: รายการสินค้า */}
                  <div className="sw-label">Items</div>
                  <div className="sw-products-list">{order.product_names}</div>
                </div>

                <div className="sw-card-footer"> {/* ท้ายการ์ด: ที่อยู่และยอดรวม */}
                  <div className="sw-address-wrap">
                    <span className="sw-address-icon">📍</span>
                    <span className="sw-address-text">{order.address}</span>
                  </div>
                  <div className="sw-total-wrap">
                    <div className="sw-total-label">Total</div> {/* แสดงราคาพร้อม format */}
                    <div className="sw-total-amount">฿{Number(order.total_price).toLocaleString()}</div>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>
    </>
  );
}