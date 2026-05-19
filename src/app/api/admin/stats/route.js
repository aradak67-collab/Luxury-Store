import pool from "@/lib/db"; //API ดึงสถิติสรุปสำหรับ Admin Dashboard
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() { // GET → ดึงสถิติทั้งหมดสำหรับ Admin Dashboard
  const session = await getServerSession(authOptions); // ดึง session ของ user ที่ login อยู่
  if (!session || session.user.role !== "admin") {  // ถ้าไม่ได้ login หรือ role ไม่ใช่ admin → ส่ง error 401 กลับไป
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
// นับจำนวนสินค้าทั้งหมดในระบบ
  const [[{ products }]] = await pool.query("SELECT COUNT(*) AS products FROM products");
  const [[{ orders }]] = await pool.query("SELECT COUNT(*) AS orders FROM orders");
  const [[{ sales }]] = await pool.query("SELECT COALESCE(SUM(total_price), 0) AS sales FROM orders");
  const [[{ members }]] = await pool.query("SELECT COUNT(*) AS members FROM users WHERE role = 'user'");

  return Response.json({ products, orders, sales, members }); // ส่งสถิติทั้งหมดกลับไปเป็น object เดียว
}