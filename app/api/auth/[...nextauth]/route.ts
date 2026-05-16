// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth"; // Trỏ tới file auth.ts ở thư mục gốc mà bạn đã cấu hình

// Xuất các phương thức GET và POST để NextAuth tự động xử lý
export const { GET, POST } = handlers;