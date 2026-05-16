// auth.ts
import NextAuth from "next-auth";
import authConfig from "./auth.config";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import User from "@/models/User";
import connectDB from "@/lib/mongodb";

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        ...authConfig.providers,
        Credentials({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                await connectDB();
                const user = await User.findOne({ email: credentials?.email }).lean();

                if (user && user.passwordHash && bcrypt.compareSync(credentials?.password as string, user.passwordHash)) {
                    // Logic kiểm tra hạn mật khẩu tạm 7 ngày của Khiêm
                    if (user.isTempPassword && user.tempPasswordExpiry) {
                        if (new Date() > user.tempPasswordExpiry) {
                            throw new Error("Mật khẩu tạm thời đã hết hạn 7 ngày. Vui lòng lấy mã mới!");
                        }
                    }

                    return {
                        id: user._id.toString(),
                        name: user.username,
                        email: user.email,
                        role: user.role
                    };
                }
                return null;
            }
        })
    ],
    callbacks: {
        async jwt({ token, user, account, trigger, session }) {
            if (user) {
                token.id = user.id;
                if (account?.provider === "credentials") {
                    token.role = (user as { role?: string }).role;
                } else {
                    await connectDB();
                    const dbUser = await User.findOne({ email: user.email }).lean() as any;
                    token.role = dbUser?.role || "guest";
                    token.id = dbUser?._id.toString();
                    token.picture = dbUser.avatar;
                }
            }
            if (trigger === "update" && session?.image) {
                token.picture = session.image;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                const customUser = session.user as {
                    id?: string;
                    role?: string;
                    image?: string | null | undefined
                };

                customUser.id = token.id as string;
                customUser.role = token.role as string;
                customUser.image = token.picture;
            }
            return session;
        },
        async signIn({ user, account }) {
            if (account?.provider === "google" || account?.provider === "facebook") {
                try {
                    await connectDB();
                    const existingUser = await User.findOne({ email: user.email }).lean();
                    if (!existingUser) {
                        await User.create({
                            username: user.name,
                            email: user.email,
                            role: "guest",
                            avatar: user.image,
                            status: "active"
                        });
                    }
                    return true;
                } catch (error) {
                    console.error("Lỗi khi lưu user OAuth:", error);
                    return false;
                }
            }
            return true;
        }
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    session: {
        strategy: "jwt",
    }
});