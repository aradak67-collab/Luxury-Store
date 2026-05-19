import pool from "@/lib/db"; //API ดึงข้อมูลโปรไฟล์ของ user ที่ login อยู่ ครับ ถูกเรียกจากหน้า Checkout
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() { // GET → ดึงข้อมูลโปรไฟล์ของ user ที่ login อยู่
  const session = await getServerSession(authOptions); // ดึง session ของ user ที่ login อยู่ฝั่ง server
  if (!session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
// ดึงข้อมูล name, email, address ของ user จาก database
  // ใช้ session.user.id เพื่อหา user ที่ login อยู่
  const [rows] = await pool.query(
    "SELECT name, email, address FROM users WHERE id = ?",
    [session.user.id]
  );
// ส่งข้อมูล user คนแรกที่เจอกลับไป (rows[0])
  return Response.json(rows[0]);
}