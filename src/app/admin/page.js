"use client"; //Admin Dashboard ดึง API จาก /api/admin/stats
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function AdminPage() {
  const { data: session, status } = useSession(); // ดึงข้อมูล session และ status การโหลด session
  const router = useRouter(); // ใช้สำหรับ redirect
  const [stats, setStats] = useState(null); // เก็บข้อมูลสถิติจาก API

  useEffect(() => {
    // ถ้ายังไม่ได้ login → redirect ไปหน้า login
    if (status === "unauthenticated") router.push("/login");
    // ถ้า login แล้วแต่ไม่ใช่ admin → redirect ไปหน้าแรก
    if (session && session.user.role !== "admin") router.push("/");
  }, [session, status]);

  useEffect(() => { // ดึงสถิติเฉพาะตอนที่ login แล้วและเป็น admin
    if (session?.user?.role === "admin") {
      fetch("/api/admin/stats") // เรียก API ดึงสถิติ
        .then((r) => r.json())
        .then((data) => setStats(data)); // เก็บสถิติใน state
    }
  }, [session]); // ทำงานทุกครั้งที่ session เปลี่ยน

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 1000px; margin: 0 auto; padding: 40px 2rem 80px; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; color: #111; border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 32px; }

        .sw-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
        @media (max-width: 768px) { .sw-stats { grid-template-columns: repeat(2, 1fr); } }
        .sw-stat { background: #fff; border: 1.5px solid #e0e0e0; padding: 20px 24px; }
        .sw-stat-label { font-family: 'Barlow', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #aaa; margin-bottom: 8px; }
        .sw-stat-value { font-family: 'Bebas Neue', sans-serif; font-size: 36px; letter-spacing: 0.06em; color: #111; }
        .sw-stat-value.yellow { color: #f5c500; }

        .sw-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .sw-card { background: #fff; border: 1.5px solid #e0e0e0; padding: 28px; text-decoration: none; transition: border-color 0.15s, transform 0.15s; display: block; }
        .sw-card:hover { border-color: #111; transform: translateY(-2px); }
        .sw-card-icon { font-size: 32px; margin-bottom: 12px; }
        .sw-card-title { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 0.1em; color: #111; margin-bottom: 6px; }
        .sw-card-desc { font-family: 'Barlow', sans-serif; font-size: 13px; color: #888; }
      `}</style>

      <Navbar />

      <div className="sw-wrap">
        <div className="sw-title">Admin Dashboard</div>
{/* ส่วนสถิติ 4 card */}
        <div className="sw-stats"> 
          <div className="sw-stat"> {/* จำนวนสินค้า ถ้ายังไม่โหลด → แสดง "—" */}
            <div className="sw-stat-label">Products</div>
            <div className="sw-stat-value">{stats ? stats.products : "—"}</div>
          </div>
          <div className="sw-stat"> {/* จำนวนออเดอร์ทั้งหมด */}
            <div className="sw-stat-label">Total Orders</div>
            <div className="sw-stat-value">{stats ? stats.orders : "—"}</div>
          </div>
          <div className="sw-stat"> {/* ยอดขายรวม แสดงสีเหลือง พร้อม format ฿166,270 */}
            <div className="sw-stat-label">Total Sales</div>
            <div className="sw-stat-value yellow">
              {stats ? `฿${Number(stats.sales).toLocaleString()}` : "—"}
            </div>
          </div>
          <div className="sw-stat"> {/* จำนวนสมาชิก */}
            <div className="sw-stat-label">Members</div>
            <div className="sw-stat-value">{stats ? stats.members : "—"}</div>
          </div>
        </div>

{/* ส่วนเมนู admin */}
        <div className="sw-grid">
          {/* card ไปหน้าจัดการสินค้า */}
          <Link href="/admin/products" className="sw-card"> {/* card ไปหน้าจัดการสินค้า */}
            <div className="sw-card-icon">📦</div>
            <div className="sw-card-title">Manage Products</div>
            <div className="sw-card-desc">Add, edit, or remove products</div>
          </Link>
          
{/* card ไปหน้าจัดการออเดอร์ */}
          <Link href="/admin/orders" className="sw-card"> 
            <div className="sw-card-icon">🧾</div>
            <div className="sw-card-title">Manage Orders</div>
            <div className="sw-card-desc">View and update order status</div>
          </Link>
        </div>
      </div>
    </>
  );
}