import pool from "@/lib/db";

// ดึงสินค้าทั้งหมดในตะกร้า
export async function GET() {
  const [rows] = await pool.query(
    `SELECT cart.product_id, cart.quantity, products.name, products.price, products.image
     FROM cart
     JOIN products ON cart.product_id = products.id`
  );

  return Response.json(rows);
}

// เพิ่มสินค้าเข้าตะกร้า
export async function POST(req) {
  const { product_id } = await req.json();

  // เช็คก่อนว่ามีอยู่แล้วไหม
  const [existing] = await pool.query(
    "SELECT * FROM cart WHERE product_id = ?",
    [product_id]
  );

  if (existing.length > 0) {
    // มีแล้ว → เพิ่มจำนวนอีก 1
    await pool.query(
      "UPDATE cart SET quantity = quantity + 1 WHERE product_id = ?",
      [product_id]
    );
  } else {
    // ยังไม่มี → เพิ่มแถวใหม่
    await pool.query(
      "INSERT INTO cart (product_id, quantity) VALUES (?, 1)",
      [product_id]
    );
  }

  return Response.json({ message: "Added to cart" });
}

// เพิ่ม/ลดจำนวน
export async function PATCH(req) {
  const { product_id, action } = await req.json();

  if (action === "increase") {
    await pool.query(
      "UPDATE cart SET quantity = quantity + 1 WHERE product_id = ?",
      [product_id]
    );
  } else if (action === "decrease") {
    // ถ้าจำนวนเหลือ 1 → ลบออกเลย
    const [rows] = await pool.query(
      "SELECT quantity FROM cart WHERE product_id = ?",
      [product_id]
    );

    if (rows[0]?.quantity <= 1) {
      await pool.query("DELETE FROM cart WHERE product_id = ?", [product_id]);
    } else {
      await pool.query(
        "UPDATE cart SET quantity = quantity - 1 WHERE product_id = ?",
        [product_id]
      );
    }
  }

  return Response.json({ message: "Updated" });
}

// ลบสินค้าออกจากตะกร้า
export async function DELETE(req) {
  const { product_id } = await req.json();

  await pool.query("DELETE FROM cart WHERE product_id = ?", [product_id]);

  return Response.json({ message: "Removed" });
}