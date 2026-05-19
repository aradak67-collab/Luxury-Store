"use client"; //หน้าจัดการออเดอร์ฝั่ง Admin ดึง API จาก /api/admin/orders
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function AdminOrdersPage() {
  // ดึงข้อมูล session และ status
  const { data: session, status } = useSession();
  const router = useRouter();
  // เก็บรายการออเดอร์ทั้งหมด
  const [orders, setOrders] = useState([]);
  // เก็บสถานะว่ากำลังโหลดอยู่ไหม
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ถ้ายังไม่ได้ login → redirect ไปหน้า login
    if (status === "unauthenticated") router.push("/login");
    // ถ้า login แล้วแต่ไม่ใช่ admin → redirect ไปหน้าแรก
    if (session && session.user.role !== "admin") router.push("/");
  }, [session, status]);

  useEffect(() => { // โหลดออเดอร์ตอนหน้าเปิดครั้งแรก
    fetchOrders();
  }, []);

  async function fetchOrders() { // ฟังก์ชันดึงออเดอร์ทั้งหมดจาก API
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(data);
    setLoading(false);
  }

  async function updateStatus(id, newStatus) { // ฟังก์ชันอัปเดต status ของออเดอร์
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus }),
    });
    fetchOrders(); // โหลดออเดอร์ใหม่หลังอัปเดต
  }

  const statusColor = {
    pending:    { color: "#b8860b", bg: "#fffbe6", border: "#f5c500" },
    processing: { color: "#1565c0", bg: "#e8f0fe", border: "#2196f3" },
    shipped:    { color: "#6a1b9a", bg: "#f3e5f5", border: "#9c27b0" },
    delivered:  { color: "#2e7d32", bg: "#e8f5e9", border: "#4caf50" },
    completed:  { color: "#2e7d32", bg: "#e8f5e9", border: "#4caf50" },
    cancelled:  { color: "#c62828", bg: "#ffebee", border: "#cc3333" },
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 1100px; margin: 0 auto; padding: 40px 2rem 80px; }
        .sw-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 12px; margin-bottom: 28px; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; color: #111; margin: 0; }
        .sw-table { width: 100%; border-collapse: collapse; font-family: 'Barlow', sans-serif; font-size: 14px; background: #fff; }
        .sw-table th { font-family: 'Bebas Neue', sans-serif; font-size: 13px; letter-spacing: 0.1em; background: #111; color: #fff; padding: 10px 14px; text-align: left; }
        .sw-table td { padding: 12px 14px; border-bottom: 1px solid #eee; vertical-align: middle; }
        .sw-table tr:last-child td { border-bottom: none; }
        .sw-table tr:hover td { background: #fafafa; }
        .sw-status { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; padding: 4px 12px; border: 1.5px solid; border-radius: 2px; }
        .sw-select { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; padding: 6px 10px; border: 1.5px solid #ccc; background: #fff; cursor: pointer; outline: none; transition: border-color 0.15s; }
        .sw-select:focus { border-color: #111; }
        .sw-loading { text-align: center; padding: 60px 0; font-family: 'Barlow', sans-serif; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; color: #aaa; }
        .sw-back { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; text-decoration: none; color: #888; margin-bottom: 20px; display: inline-block; }
        .sw-back:hover { color: #111; }
        .sw-products { font-size: 12px; color: #888; max-width: 200px; }
        .sw-empty { text-align: center; padding: 60px 0; font-family: 'Bebas Neue', sans-serif; font-size: 36px; letter-spacing: 0.1em; color: #ddd; }
      `}</style>

      <Navbar />

      <div className="sw-wrap"> {/* ลิงก์กลับไป Admin Dashboard */}
        <a href="/admin" className="sw-back">← Back to Dashboard</a>

        <div className="sw-header">
          <h1 className="sw-title">Manage Orders</h1>
        </div>

        {loading ? (
          <div className="sw-loading">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="sw-empty">No Orders Yet</div>
        ) : (
          // มีออเดอร์ → แสดงตาราง
          <table className="sw-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Address</th>
                <th>Total</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {/* วนลูปแสดงออเดอร์ทุกรายการ */}
              {orders.map((order) => {
                // ดึงสีของ status นั้น ถ้าไม่เจอใช้สีเทา default
                const s = statusColor[order.status?.toLowerCase()] || { color: "#111", bg: "#f5f5f5", border: "#ccc" };
                return (
                  <tr key={order.id}>
                    {/* Order ID */}
                    <td style={{ fontWeight: 600 }}>#{order.id}</td>
                    {/* ชื่อลูกค้า ถ้าไม่มีชื่อแสดง user_id แทน */}
                    <td>{order.customer_name || order.user_id}</td>
                    {/* รายการสินค้าในออเดอร์ */}
                    <td className="sw-products">{order.product_names || "-"}</td>
                    {/* ที่อยู่จัดส่ง */}
                    <td style={{ fontSize: 12, color: "#888", maxWidth: 160 }}>{order.address}</td>
                    {/* ยอดรวม */}
                    <td style={{ fontWeight: 600 }}>฿{Number(order.total_price).toLocaleString()}</td>
                    {/* วันที่สั่งซื้อ แปลงเป็นภาษาไทย */}
                    <td style={{ fontSize: 12, color: "#aaa" }}>
                      {new Date(order.created_at).toLocaleDateString("th-TH", {
                        year: "numeric", month: "short", day: "numeric"
                      })}
                    </td>
                    {/* dropdown เลือก status
                        เปลี่ยนสีตาม statusColor
                        กด onChange → เรียก updateStatus ทันที */}
                    <td>
                      <select
                        className="sw-select"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        style={{ color: s.color, borderColor: s.border, background: s.bg }}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}