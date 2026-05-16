// next-auth.d.ts
import { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface User {
        // Khai báo rõ các role có thể có trong hệ thống của bạn
        role?: "admin" | "member" | "guest";
    }

    interface Session {
        user: {
            role?: "admin" | "member" | "guest";
        } & DefaultSession["user"];
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role?: "admin" | "member" | "guest";
    }
}