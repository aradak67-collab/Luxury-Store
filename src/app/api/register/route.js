import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req) {
  const { name, email, password, address } = await req.json();

  // เช็คว่า email ต้องเป็น gmail
  if (!email.endsWith("@gmail.com")) {
    return Response.json(
      { message: "ใช้ได้เฉพาะ @gmail.com เท่านั้น" },
      { status: 400 }
    );
  }

  // เช็คว่า email ซ้ำไหม
  const [existing] = await pool.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (existing.length > 0) {
    return Response.json(
      { message: "Email นี้ถูกใช้งานแล้ว" },
      { status: 400 }
    );
  }

  // เข้ารหัส password
  const hashed = await bcrypt.hash(password, 10);

  // บันทึกลง database
  await pool.query(
    "INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, 'user')",
    [name, email, hashed, address]
  );

  return Response.json({ message: "สมัครสมาชิกสำเร็จ" });
}