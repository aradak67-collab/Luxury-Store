"use client"; //หน้า Login ดึง API [...nextauth]
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(""); // เก็บค่า email ที่กรอก
  const [password, setPassword] = useState(""); // เก็บค่า password ที่กรอก
  const [showPassword, setShowPassword] = useState(false); // เก็บสถานะว่าแสดง password หรือซ่อนอยู่
  const [error, setError] = useState(""); // เก็บข้อความ error เมื่อ login ไม่ผ่าน
  const [loading, setLoading] = useState(false);  // เก็บสถานะว่ากำลัง login อยู่ไหม (ระหว่างรอ API)

  async function handleLogin() { // ฟังก์ชันทำงานตอนกดปุ่ม Login
    setLoading(true);
    setError("");

    const res = await signIn("credentials", { // เรียก NextAuth signIn ด้วย email/password
      email,
      password,
      redirect: false,
    });

    if (res.ok) { // login สำเร็จ → redirect ไปหน้าแรก
      router.push("/");
    } else { // login ไม่ผ่าน → แสดง error
      setError("Email หรือ Password ไม่ถูกต้อง");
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
        .sw-input-wrap { position: relative; }
        .sw-input { width: 100%; padding: 10px 14px; border: 1.5px solid #ccc; font-family: 'Barlow', sans-serif; font-size: 14px; background: #fff; outline: none; transition: border-color 0.15s; box-sizing: border-box; }
        .sw-input:focus { border-color: #111; }
        .sw-input-password { padding-right: 44px; }
        .sw-eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #aaa; padding: 0; display: flex; align-items: center; transition: color 0.15s; }
        .sw-eye-btn:hover { color: #111; }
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

      <div className="top-bar" />  {/* เส้นดำบนสุด */}

      <div className="sw-wrap"> {/* โลโก้กดแล้วกลับหน้าแรก */}
        <a href="/" className="sw-logo">LUXURY<span>STORE</span></a>

        <div className="sw-title">Welcome Back</div>
        <div className="sw-sub">Login to your account</div>

        {error && <div className="sw-error">{error}</div>}
        {/* แสดง error เฉพาะตอนมี error */}

        <label className="sw-label">Email</label> {/* ช่อง email */}
        <input
          type="email"
          className="sw-input"
          placeholder="you@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)} // อัปเดต state ทุกครั้งที่พิมพ์
        />

        <label className="sw-label">Password</label>  {/* ช่อง password พร้อมปุ่มตา */}
        <div className="sw-input-wrap">
           {/* type เปลี่ยนตาม showPassword → text แสดง, password ซ่อน */}
          <input
            type={showPassword ? "text" : "password"}
            className="sw-input sw-input-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {/* ปุ่มตา กดสลับระหว่างแสดง/ซ่อน password */}
          <button className="sw-eye-btn" onClick={() => setShowPassword(!showPassword)} type="button">
            {showPassword ? ( // ไอคอนตาขีดฆ่า → กดเพื่อซ่อน password
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              // ไอคอนตาปกติ → กดเพื่อแสดง password
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>
{/* ปุ่ม Login กด disabled ตอน loading */}
        <button className="sw-btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="sw-hr" />

        <div className="sw-footer"> {/* ลิงก์ไปหน้า register */}
          <a href="/register" className="sw-link">Don't have an account? Register</a>
          {/* ลิงก์กลับหน้าแรก */}
          <a href="/" className="sw-link" style={{color:"#888"}}>← Back to Store</a>
        </div>
      </div>
    </>
  );
}