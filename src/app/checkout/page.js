"use client"; //หน้าสั่งซื้อสินค้าดึง API profile → ดึงที่อยู่ของ user cart → ดึงสินค้าในตะกร้า orders → สร้างออเดอร์ใหม่ตอนกด Place Order
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]); // เก็บรายการสินค้าในตะกร้า
  const [loading, setLoading] = useState(true); // เก็บสถานะว่ากำลังโหลดอยู่ไหม
  const [address, setAddress] = useState(""); // เก็บที่อยู่จัดส่ง
  const [placing, setPlacing] = useState(false); // เก็บสถานะว่ากำลังสั่งซื้ออยู่ไหม
  const [success, setSuccess] = useState(false); // เก็บสถานะว่าสั่งซื้อสำเร็จแล้วไหม

  useEffect(() => { // ถ้ายังไม่ได้ login → redirect ไปหน้า login
    if (status === "unauthenticated") router.push("/login");
  }, [status]);

  useEffect(() => { // ถ้า login แล้ว → ดึงที่อยู่ของ user จาก profile มาใส่อัตโนมัติ
    if (session?.user) {
      fetch("/api/profile")
        .then((r) => r.json())
        .then((data) => { if (data.address) setAddress(data.address); });
        // ใส่ที่อยู่เดิมให้อัตโนมัติ
    }
  }, [session]);

  useEffect(() => { // ดึงสินค้าในตะกร้าทั้งหมด
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => { setCartItems(data); setLoading(false); }); // เก็บสินค้าในตะกร้า
  }, []);
// คำนวณยอดรวมทั้งหมด (ราคา × จำนวน ของทุกชิ้น)
  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handlePlaceOrder() { // ฟังก์ชันสั่งซื้อ ทำงานตอนกดปุ่ม Place Order
    setPlacing(true);
    const res = await fetch("/api/orders", { // เรียก API สร้างออเดอร์ใหม่ ส่งที่อยู่ไปด้วย
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address }), // API จะดึง cart และ user จาก session เอง
    });
    if (res.ok) {
      setSuccess(true); // สั่งซื้อสำเร็จ → แสดงหน้า Order Confirmed
    } else {
      alert("เกิดข้อผิดพลาด ลองใหม่อีกครั้ง");
      setPlacing(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-wrap { max-width: 760px; margin: 0 auto; padding: 40px 2rem 80px; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; color: #111; border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 28px; }
        .sw-section { background: #fff; border: 1.5px solid #e8e8e8; padding: 24px; margin-bottom: 20px; }
        .sw-section-title { font-family: 'Bebas Neue', sans-serif; font-size: 18px; letter-spacing: 0.1em; margin-bottom: 16px; }
        .sw-row { display: flex; justify-content: space-between; align-items: center; font-family: 'Barlow', sans-serif; font-size: 14px; padding: 10px 0; border-bottom: 1px solid #f0f0f0; gap: 16px; }
        .sw-row:last-child { border-bottom: none; }
        .sw-row-name { font-weight: 500; flex: 1; }
        .sw-row-price { white-space: nowrap; color: #111; font-weight: 600; }
        .sw-label { display: block; font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #555; margin-bottom: 8px; }
        .sw-textarea { width: 100%; padding: 10px 14px; border: 1.5px solid #ccc; font-family: 'Barlow', sans-serif; font-size: 14px; outline: none; transition: border-color 0.15s; box-sizing: border-box; min-height: 80px; resize: vertical; }
        .sw-textarea:focus { border-color: #111; }
        .sw-total { display: flex; justify-content: space-between; font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 0.08em; background: #fff; border: 1.5px solid #111; padding: 16px 20px; margin-bottom: 16px; }
        .sw-btn { display: block; width: 100%; font-family: 'Barlow', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 14px; background: #f5c500; color: #111; border: 1.5px solid #f5c500; cursor: pointer; transition: all 0.15s; }
        .sw-btn:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-btn:disabled { background: #ddd; color: #999; border-color: #ddd; cursor: not-allowed; }

        .sw-success { text-align: center; padding: 60px 20px; }
        .sw-success-check { width: 64px; height: 64px; background: #111; color: #f5c500; font-size: 32px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
        .sw-success-title { font-family: 'Bebas Neue', sans-serif; font-size: 40px; letter-spacing: 0.1em; margin-bottom: 10px; color: #111; }
        .sw-success-sub { font-family: 'Barlow', sans-serif; font-size: 14px; color: #888; margin-bottom: 32px; max-width: 360px; margin-left: auto; margin-right: auto; line-height: 1.6; }
        .sw-success-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
        .sw-btn-yellow { display: inline-block; font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 11px 28px; background: #f5c500; color: #111; border: 1.5px solid #f5c500; text-decoration: none; transition: all 0.15s; }
        .sw-btn-yellow:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-btn-outline { display: inline-block; font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 11px 28px; border: 1.5px solid #111; color: #111; text-decoration: none; transition: all 0.15s; }
        .sw-btn-outline:hover { background: #111; color: #fff; }
      `}</style>

      <Navbar />

      <div className="sw-wrap">
        <div className="sw-title">Checkout</div>

        {success ? ( // สั่งซื้อสำเร็จ → แสดงหน้า Order Confirmed
          <div className="sw-success">
            <div className="sw-success-check">✓</div> {/* ไอคอนติ๊กถูก */}
            <div className="sw-success-title">Order Confirmed</div>
            <div className="sw-success-sub">
              Thank you for your purchase.<br />We'll process your order shortly.
            </div>
            <div className="sw-success-actions"> 
              <a href="/orders" className="sw-btn-yellow">View My Orders</a>
              <a href="/" className="sw-btn-outline">← Continue Shopping</a>
            </div>
          </div>

        ) : loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <div className="sw-section"> {/* ส่วน Order Summary แสดงรายการสินค้าในตะกร้า */}
              <div className="sw-section-title">Order Summary</div>
              {cartItems.map((item) => (
                <div className="sw-row" key={item.product_id}>
                  <span className="sw-row-name">{item.name}</span>  {/* แสดง จำนวน | ราคารวมของสินค้านั้น */}
                  <span className="sw-row-price">× {item.quantity} &nbsp;|&nbsp; ฿{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="sw-section"> {/* ส่วน Shipping Address */}
              <div className="sw-section-title">Shipping Address</div>
              <label className="sw-label">Address</label>
              <textarea
                className="sw-textarea"
                placeholder="กรอกที่อยู่จัดส่ง"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="sw-total"> {/* แถบยอดรวมทั้งหมด */}
              <span>Total</span>
              <span>฿{total.toLocaleString()}</span>
            </div>
{/* ปุ่ม Place Order disabled เมื่อ: กำลัง placing / ไม่มีที่อยู่ / ตะกร้าว่าง */}
            <button
              className="sw-btn"
              onClick={handlePlaceOrder}
              disabled={placing || !address || cartItems.length === 0}
            >
              {placing ? "Placing Order..." : "Place Order"}
            </button>
          </>
        )}
      </div>
    </>
  );
}