import pool from "@/lib/db"; // API จัดการออเดอร์ฝั่ง Admin ใช้ได้แค่ admin เท่านั้น ถูกเรียกจากหน้า admin/orders
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

async function checkAdmin() { // ฟังก์ชันเช็คว่าเป็น admin ไหม ใช้ซ้ำได้ทุก method
  const session = await getServerSession(authOptions); // ดึง session ของ user ที่ login อยู่
  if (!session || session.user.role !== "admin") return false; // ถ้าไม่ได้ login หรือ role ไม่ใช่ admin → return false
  return true; // ถ้าเป็น admin → return true
}

export async function GET() { // GET → ดึงออเดอร์ทั้งหมดในระบบ (เฉพาะ admin)
  if (!(await checkAdmin())) { // เช็คว่าเป็น admin ไหม ถ้าไม่ใช่ → ส่ง error 401 กลับไป
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [rows] = await pool.query(  // ดึงออเดอร์ทั้งหมดพร้อม JOIN หลาย table
    `SELECT orders.*,  
      users.name AS customer_name,
      GROUP_CONCAT(products.name SEPARATOR ', ') AS product_names
     FROM orders
     LEFT JOIN users ON orders.user_id = users.id
     LEFT JOIN order_items ON orders.id = order_items.order_id
     LEFT JOIN products ON order_items.product_id = products.id
     GROUP BY orders.id
     ORDER BY orders.created_at DESC`
  );

  return Response.json(rows); // ส่งรายการออเดอร์ทั้งหมดกลับไป
}

export async function PATCH(req) { // PATCH → อัปเดต status ของออเดอร์ (เฉพาะ admin)
  if (!(await checkAdmin())) { // เช็คว่าเป็น admin ไหม ถ้าไม่ใช่ → ส่ง error 401 กลับไป
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id, status } = await req.json(); // รับค่า id ของออเดอร์ และ status ใหม่จาก request

  await pool.query( // อัปเดต status ของออเดอร์ใน database
    "UPDATE orders SET status = ? WHERE id = ?",
    [status, id]
  );

  return Response.json({ message: "Order updated" });
  // ส่ง message กลับไปว่าอัปเดตสำเร็จ
}