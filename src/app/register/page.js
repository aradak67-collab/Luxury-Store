"use client"; //หน้าสมัครสมาชิก ดึง API จาก register
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() { 
  const router = useRouter(); // ใช้สำหรับ redirect ไปหน้า login หลังสมัครสำเร็จ
  const [name, setName] = useState(""); // เก็บค่าชื่อที่กรอก
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister() { // ฟังก์ชันทำงานตอนกดปุ่ม Create Account
    setLoading(true); // เปิด loading → ปุ่มจะ disabled
    setError("");

    const res = await fetch("/api/register", { // เรียก API สมัครสมาชิก ส่งข้อมูลทั้งหมดไป
      method: "POST", // POST = สร้างข้อมูลใหม่
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, address }), // ส่งข้อมูลที่กรอกไป
    });

    const data = await res.json(); // รับ response กลับมาแปลงเป็น JSON

    if (res.ok) {
      router.push("/login"); // สมัครสำเร็จ → redirect ไปหน้า login
    } else {
      setError(data.message || "เกิดข้อผิดพลาด");
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; font-family: 'Barlow', sans-serif; }
        .sw-wrap { max-width: 460px; margin: 60px auto 80px; padding: 0 1.5rem; }
        .sw-logo { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 0.18em; color: #111; text-decoration: none; display: block; margin-bottom: 32px; }
        .sw-logo span { color: #f5c500; }
        .sw-title { font-family: 'Bebas Neue', sans-serif; font-size: 32px; letter-spacing: 0.1em; margin-bottom: 4px; }
        .sw-sub { font-size: 13px; color: #888; margin-bottom: 28px; }
        .sw-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #555; margin-bottom: 6px; margin-top: 18px; }
        .sw-input { width: 100%; padding: 10px 14px; border: 1.5px solid #ccc; font-family: 'Barlow', sans-serif; font-size: 14px; background: #fff; outline: none; transition: border-color 0.15s; box-sizing: border-box; }
        .sw-input:focus { border-color: #111; }
        .sw-textarea { width: 100%; padding: 10px 14px; border: 1.5px solid #ccc; font-family: 'Barlow', sans-serif; font-size: 14px; background: #fff; outline: none; transition: border-color 0.15s; box-sizing: border-box; min-height: 80px; resize: vertical; }
        .sw-textarea:focus { border-color: #111; }
        .sw-btn { display: block; width: 100%; font-family: 'Barlow', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; padding: 13px; background: #f5c500; color: #111; border: 1.5px solid #f5c500; cursor: pointer; transition: all 0.15s; margin-top: 24px; }
        .sw-btn:hover { background: #111; color: #f5c500; border-color: #111; }
        .sw-btn:disabled { background: #ddd; color: #999; border-color: #ddd; cursor: not-allowed; }
        .sw-error { background: #fff0f0; border-left: 3px solid #cc3333; padding: 10px 14px; font-size: 13px; color: #cc3333; margin-top: 16px; }
        .sw-hr { border: none; border-top: 1.5px solid #e0e0e0; margin: 24px 0; }
        .sw-footer { display: flex; justify-content: space-between; font-size: 13px; }
        .sw-link { color: #111; font-weight: 500; text-decoration: none; }
        .sw-link:hover { color: #f5c500; }
        .top-bar { background: #111; height: 3px; }
      `}</style>

      <div className="top-bar" /> {/* เส้นดำบนสุด */}

      <div className="sw-wrap">
        {/* โลโก้กดแล้วกลับหน้าแรก */}
        <a href="/" className="sw-logo">LUXURY<span>STORE</span></a>

        <div className="sw-title">Create Account</div>
        <div className="sw-sub">Join the crew — @gmail.com only</div>

        {error && <div className="sw-error">{error}</div>}

        <label className="sw-label">Name</label> {/* ช่องกรอกชื่อ */}
        <input
          type="text"
          className="sw-input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="sw-label">Email</label>
        <input
          type="email"
          className="sw-input"
          placeholder="you@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="sw-label">Password</label>
        <input
          type="password"
          className="sw-input"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <label className="sw-label">Address</label>
        <textarea
          className="sw-textarea"
          placeholder="Shipping address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
{/* ปุ่ม Create Account กด disabled ตอน loading */}
        <button className="sw-btn" onClick={handleRegister} disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <div className="sw-hr" />

        <div className="sw-footer">
          {/* ลิงก์ไปหน้า login ถ้ามีบัญชีอยู่แล้ว */}
          <a href="/login" className="sw-link">Already have an account? Login</a>
          {/* ลิงก์กลับหน้าแรก */}
          <a href="/" className="sw-link" style={{color:"#888"}}>← Back to Store</a>
        </div>
      </div>
    </>
  );
}