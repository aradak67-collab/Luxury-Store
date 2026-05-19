import pool from "@/lib/db"; //API จัดการสินค้าฝั่ง Admin ใช้ได้แค่ admin เท่านั้น
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { writeFile } from "fs/promises";
import path from "path";

async function checkAdmin() { // ฟังก์ชันเช็คว่าเป็น admin ไหม
  const session = await getServerSession(authOptions);
  // ถ้าไม่ได้ login หรือ role ไม่ใช่ admin → return false
  if (!session || session.user.role !== "admin") return false;
  return true;
}

export async function GET() { // GET → ดึงสินค้าทั้งหมด (เฉพาะ admin)
  // เช็คว่าเป็น admin ไหม
  if (!(await checkAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  // ดึงสินค้าทั้งหมด เรียงจากใหม่ไปเก่า
  const [rows] = await pool.query("SELECT * FROM products ORDER BY id DESC");
  return Response.json(rows);
}

export async function POST(req) { // POST → เพิ่มสินค้าใหม่ พร้อมอัปโหลดรูป (เฉพาะ admin)
  if (!(await checkAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
// รับข้อมูลแบบ FormData เพราะมีการส่งไฟล์รูปมาด้วย
  const formData = await req.formData();
  // ดึงข้อมูลสินค้าออกมาจาก FormData
  const name = formData.get("name");
  const price = formData.get("price");
  const stock = formData.get("stock");
  const size = formData.get("size");
  const file = formData.get("image");

  let imageName = ""; // ตั้งชื่อไฟล์รูปเป็น string ว่างก่อน
  if (file && file.size > 0) { // ถ้ามีไฟล์รูปส่งมาและขนาดไม่เป็น 0
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    imageName = `${Date.now()}_${file.name}`; // ตั้งชื่อไฟล์ใหม่ด้วย timestamp เพื่อไม่ให้ชื่อซ้ำกัน
    // กำหนด path ที่จะเซฟไฟล์ → public/uploads/
    const filePath = path.join(process.cwd(), "public/uploads", imageName);
    // เขียนไฟล์ลงใน public/uploads/
    await writeFile(filePath, buffer);
  }

  await pool.query( // บันทึกสินค้าใหม่ลง database พร้อมชื่อไฟล์รูป
    "INSERT INTO products (name, price, stock, image, size) VALUES (?, ?, ?, ?, ?)",
    [name, price, stock, imageName, size]
  );

  return Response.json({ message: "Product added" });
}
// PATCH → แก้ไขสินค้าที่มีอยู่แล้ว (เฉพาะ admin)
export async function PATCH(req) {
  if (!(await checkAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
// รับข้อมูลแบบ FormData
  const formData = await req.formData();
  const id = formData.get("id"); // id ของสินค้าที่จะแก้ไข
  const name = formData.get("name");
  const price = formData.get("price");
  const stock = formData.get("stock");
  const size = formData.get("size");
  const file = formData.get("image");

// ใช้รูปเดิมก่อน ถ้าไม่ได้อัปโหลดรูปใหม่
  let imageName = formData.get("existingImage");
  if (file && file.size > 0) { // ถ้ามีไฟล์รูปใหม่ส่งมา → อัปโหลดรูปใหม่แทนรูปเดิม
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    imageName = `${Date.now()}_${file.name}`; // ตั้งชื่อไฟล์ใหม่ด้วย timestamp
    const filePath = path.join(process.cwd(), "public/uploads", imageName);
    await writeFile(filePath, buffer); // เขียนไฟล์ใหม่ลงใน public/uploads/
  }

  await pool.query( // อัปเดตข้อมูลสินค้าใน database
    "UPDATE products SET name=?, price=?, stock=?, image=?, size=? WHERE id=?",
    [name, price, stock, imageName, size, id]
  );

  return Response.json({ message: "Product updated" });
}

export async function DELETE(req) { // DELETE → ลบสินค้า (เฉพาะ admin)
  if (!(await checkAdmin())) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { id } = await req.json(); // รับ id ของสินค้าที่จะลบ
  await pool.query("DELETE FROM products WHERE id=?", [id]); // ลบสินค้าออกจาก database
  return Response.json({ message: "Product deleted" });
}