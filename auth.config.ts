// auth.config.ts
import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";

export default {
    providers: [
        Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
        Facebook({
            clientId: process.env.AUTH_FACEBOOK_ID,
            clientSecret: process.env.AUTH_FACEBOOK_SECRET,
        }),
    ],
    callbacks: {
        // Thêm hàm session này vào để Middleware có thể "nhìn thấy" quyền của user
        session({ session, token }) {
            if (token && session.user) {
                // Ép kiểu (any) để tránh lỗi TypeScript, truyền role từ token sang session
                (session.user as any).role = token.role;
            }
            return session;
        },
    },
} satisfies NextAuthConfig;