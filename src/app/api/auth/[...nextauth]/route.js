import NextAuth from "next-auth"; //จัดการ login/session ทั้งหมด
import CredentialsProvider from "next-auth/providers/credentials";
import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [ 
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) { // ฟังก์ชันตรวจสอบ email/password เมื่อ user กด login
        const [rows] = await pool.query( // ค้นหา user จาก database ด้วย email ที่กรอกมา
          "SELECT * FROM users WHERE email = ?",
          [credentials.email]
        );

        const user = rows[0]; // เอา user คนแรกที่เจอ
        if (!user) return null; // ถ้าไม่เจอ user → login ไม่ผ่าน

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null; // ถ้า password ไม่ตรง → login ไม่ผ่าน

        return { // ถ้าผ่านทั้งหมด → คืนข้อมูล user กลับไป
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role, // role สำคัญมาก ใช้แยก admin/user
        };
      },
    }),
  ],
  callbacks: { // callbacks คือฟังก์ชันที่ทำงานหลัง login สำเร็จ
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
