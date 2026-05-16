// middleware.ts
import NextAuth from "next-auth";
import authConfig from "./auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const userRole = req.auth?.user?.role;

    const isAdminRoute = nextUrl.pathname.startsWith("/admin");
    const isAuthRoute = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/register");

    // 1. BẢO VỆ TRANG ADMIN (Như bạn đã viết)
    if (isAdminRoute) {
        if (!isLoggedIn || userRole !== "admin") {
            // Chưa đăng nhập hoặc không phải admin -> Đuổi về trang chủ
            return NextResponse.redirect(new URL("/", nextUrl));
        }
    }

    // 2. TỰ ĐỘNG CHUYỂN HƯỚNG KHI ĐĂNG NHẬP (Phần bạn đang thiếu)
    if (isAuthRoute && isLoggedIn) {
        if (userRole === "admin") {
            // Nếu là Admin -> Tự động đá thẳng vào Dashboard Admin
            return NextResponse.redirect(new URL("/admin", nextUrl));
        } else {
            // Nếu là User bình thường -> Đá về trang Chủ
            return NextResponse.redirect(new URL("/", nextUrl));
        }
    }

    return NextResponse.next();
});

export const config = {
    // QUAN TRỌNG: Phải khai báo /login và /register vào đây để Middleware chạy khi đăng nhập
    matcher: ["/admin/:path*", "/profile/:path*", "/login", "/register"],
};