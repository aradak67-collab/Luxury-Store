import pool from "@/lib/db"; //API ดึงสินค้าทั้งหมดสำหรับหน้าแรก ถูกเรียกจาก page.js

export async function GET() { // GET → ดึงสินค้าทั้งหมด ไม่ต้อง login ก็เรียกได้
  const [rows] = await pool.query("SELECT * FROM products"); // ดึงสินค้าทั้งหมดจาก table products

  return Response.json(rows); // ส่งรายการสินค้าทั้งหมดกลับไปเป็น JSON
}