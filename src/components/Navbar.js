//แถบเมนูด้านบน แสดงต่างกันตาม role
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() { 
  const [scrolled, setScrolled] = useState(false); // state เก็บว่า user scroll ลงมาแล้วหรือยัง
  const { data: session } = useSession();
// ดึงข้อมูล session ของ user ที่ login อยู่
  // session จะเป็น null ถ้ายังไม่ได้ login

  useEffect(() => { // ฟังก์ชันเช็คว่า scroll เกิน 10px หรือยัง
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        .sw-nav {
          position: sticky; top: 0; z-index: 100;
          background: #111; border-bottom: 2px solid #fff;
          padding: 0 2.5rem; height: 62px;
          display: flex; align-items: center; justify-content: space-between;
          transition: box-shadow 0.2s;
        }
        .sw-nav.scrolled { box-shadow: 0 4px 24px rgba(0,0,0,0.4); }
        .sw-brand { font-family: 'Bebas Neue', sans-serif; font-size: 26px; letter-spacing: 0.15em; color: #fff; text-decoration: none; line-height: 1; }
        .sw-brand span { color: #f5c500; }
        .sw-links { display: flex; align-items: center; gap: 6px; }
        .sw-link { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; text-decoration: none; color: #ccc; padding: 7px 16px; border: 1.5px solid transparent; transition: all 0.15s; }
        .sw-link:hover { color: #fff; border-color: #555; }
        .sw-cart-btn { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; color: #f5c500; border: 1.5px solid rgba(245,197,0,0.4); text-decoration: none; transition: all 0.15s; }
        .sw-cart-btn:hover { background: rgba(245,197,0,0.1); border-color: #f5c500; }
        .sw-divider { width: 1px; height: 18px; background: #333; margin: 0 4px; }
        .sw-login-btn { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; text-decoration: none; color: #111; background: #f5c500; border: 1.5px solid #f5c500; padding: 7px 18px; transition: all 0.15s; }
        .sw-login-btn:hover { background: #111; color: #f5c500; }
        .sw-user { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; color: #f5c500; }
        .sw-logout-btn { font-family: 'Barlow', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; color: #cc3333; background: transparent; border: 1.5px solid #cc3333; padding: 7px 18px; cursor: pointer; transition: all 0.15s; }
        .sw-logout-btn:hover { background: #cc3333; color: #fff; }
      `}</style>

      <nav className={`sw-nav${scrolled ? " scrolled" : ""}`}> {/* ถ้า scroll เกิน 10px จะเพิ่ม class "scrolled" เพื่อแสดงเงา */}
        <Link href="/" className="sw-brand"> {/* โลโก้ซ้ายมือ กดแล้วกลับหน้าแรก */}
          LUXURY<span>STORE</span>
        </Link>

        <div className="sw-links">
          {session ? ( 
            <>
              <span className="sw-user">Hi, {session.user.name}</span>
              <div className="sw-divider" />

              {session.user.role !== "admin" && ( /* ถ้า role ไม่ใช่ admin → แสดง Cart และ My Orders */
                <>
                  <Link href="/cart" className="sw-cart-btn" title="Cart">
                    <ShoppingBag size={18} />
                  </Link>
                  <div className="sw-divider" />
                  <Link href="/orders" className="sw-link">My Orders</Link>
                  <div className="sw-divider" />
                </>
              )}

              {session.user.role === "admin" && ( /* ถ้า role เป็น admin → แสดงปุ่ม Admin แทน */
                <>
                  <Link href="/admin" className="sw-link">Admin</Link>
                  <div className="sw-divider" />
                </>
              )}

              <button className="sw-logout-btn" onClick={() => signOut({ callbackUrl: "/" })}>
                 {/* ปุ่ม Logout กดแล้ว logout และ redirect กลับหน้าแรก */}
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="sw-login-btn">Login</Link>
            // ถ้ายังไม่ได้ login → แสดงปุ่ม Login อย่างเดียว
          )}
        </div>
      </nav>
    </>
  );
}