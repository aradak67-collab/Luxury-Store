import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";

async function getProducts() { // ฟังก์ชันดึงสินค้าทั้งหมดจาก API test
  const res = await fetch("http://localhost:3000/api/test", {
    cache: "no-store", // ไม่ cache ข้อมูล → ดึงใหม่ทุกครั้งที่เปิดหน้า
  });
  return res.json(); // แปลงผลลัพธ์เป็น JSON แล้วคืนกลับ
}
export default async function Home() { // หน้าแรกของเว็บ เป็น async เพราะต้องรอดึงข้อมูลก่อน
  const products = await getProducts();  // เรียกฟังก์ชัน getProducts() แล้วรอผลลัพธ์

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;500;600&display=swap');
        body { background: #f5f5f5; }
        .sw-page { max-width: 1280px; margin: 0 auto; padding: 0 2rem; }
        .sw-section-head {
          padding: 40px 0 24px;
          display: flex;
          align-items: baseline;
          gap: 12px;
          border-bottom: 2px solid #111;
          margin-bottom: 32px;
        }
        .sw-section-head h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 36px;
          letter-spacing: 0.1em;
          color: #111;
          margin: 0;
        }
        .sw-section-head span {
          font-family: 'Barlow', sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #999;
        }
        .sw-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          padding-bottom: 80px;
        }
        @media (max-width: 1024px) {
          .sw-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .sw-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .sw-grid { grid-template-columns: 1fr; }
        }
        .sw-empty {
          text-align: center;
          padding: 80px 0;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 40px;
          letter-spacing: 0.1em;
          color: #ddd;
        }
      `}</style>

      <Navbar />  {/* แสดง Navbar ด้านบนสุด */}

      <div className="sw-page">
        <div className="sw-section-head">
          <h1>All Products</h1>
          <span>New Drops</span>
        </div>

        {products.length === 0 ? (
          <div className="sw-empty">No Products Yet</div>
        ) : (
          <div className="sw-grid">
            {products.map((product) => ( // วนลูปแสดง ProductCard ทุกชิ้น
              <ProductCard key={product.id} product={product} /> // key ต้องไม่ซ้ำกัน ใช้ id ของสินค้า
            ))}
          </div>
        )}
      </div>
    </>
  );
}