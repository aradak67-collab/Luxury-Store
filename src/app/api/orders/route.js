import pool from "@/lib/db"; //API จัดการออเดอร์ของ user ถูกเรียกจากหน้า orders และ checkout
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET() { // GET → ดึงออเดอร์ทั้งหมดของ user ที่ login อยู่
  const session = await getServerSession(authOptions); // ดึง session ของ user ที่ login อยู่
  if (!session) { // ถ้ายังไม่ได้ login → ส่ง error 401 กลับไป
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [rows] = await pool.query( // ดึงออเดอร์ทั้งหมดของ user พร้อม JOIN หลาย table
    `SELECT orders.*, 
      GROUP_CONCAT(products.name SEPARATOR ', ') AS product_names
     FROM orders
     LEFT JOIN order_items ON orders.id = order_items.order_id
     LEFT JOIN products ON order_items.product_id = products.id
     WHERE orders.user_id = ?
     GROUP BY orders.id
     ORDER BY orders.created_at DESC`,
    [session.user.id]
  );

  return Response.json(rows);
}

export async function POST(req) { // POST → สร้างออเดอร์ใหม่ ทำงานตอนกด Place Order
  const session = await getServerSession(authOptions); // ดึง session ของ user ที่ login อยู่
  if (!session) { // ถ้ายังไม่ได้ login → ส่ง error 401 กลับไป
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { address } = await req.json(); // รับที่อยู่จัดส่งจาก request

  const [cartItems] = await pool.query( // ดึงสินค้าทั้งหมดในตะกร้า พร้อมราคาและสต็อก
    `SELECT cart.product_id, cart.quantity, products.price, products.stock
     FROM cart
     JOIN products ON cart.product_id = products.id`
  );

  if (cartItems.length === 0) { // ถ้าตะกร้าว่าง → ส่ง error 400 กลับไป
    return Response.json({ message: "Cart is empty" }, { status: 400 });
  }

  // วนลูปเช็คว่าสต็อกของทุกสินค้าพอไหม
  for (const item of cartItems) {
    if (item.stock < item.quantity) {
      // ถ้าสต็อกไม่พอ → ส่ง error กลับไป
      return Response.json(
        { message: `สินค้า ${item.product_id} สต็อกไม่พอ` },
        { status: 400 }
      );
    }
  }
// คำนวณยอดรวมทั้งหมด (ราคา × จำนวน ของทุกชิ้น)
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
// สร้างออเดอร์ใหม่ใน database
  const [result] = await pool.query(
    "INSERT INTO orders (user_id, address, total_price, status) VALUES (?, ?, ?, 'pending')",
    [session.user.id, address, total]
  );
// ดึง id ของออเดอร์ที่เพิ่งสร้าง
  const orderId = result.insertId;

// วนลูปทุกสินค้าในตะกร้า
  for (const item of cartItems) {
    // บันทึกรายการสินค้าลงใน order_items
    await pool.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
      [orderId, item.product_id, item.quantity, item.price]
    );

    // ตัดสต็อกสินค้า → stock - จำนวนที่สั่ง
    await pool.query(
      "UPDATE products SET stock = stock - ? WHERE id = ?",
      [item.quantity, item.product_id]
    );
  }

  // ล้างตะกร้า
  await pool.query("DELETE FROM cart");

  // ส่ง message และ orderId กลับไป
  return Response.json({ message: "Order placed", orderId });
}