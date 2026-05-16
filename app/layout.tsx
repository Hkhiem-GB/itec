// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import AuthProvider from "@/components/SessionProvider"
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
    title: {
        default: 'ITEC Esports Club', // Tiêu đề mặc định nếu trang con không khai báo
        template: '%s | ITEC Esports', // %s sẽ được thay thế bởi tiêu đề của trang con
    },
    description: 'Nơi hội tụ đam mê thể thao điện tử dành cho sinh viên',
    icons: {
        icon: '/icon.png',
    }
}

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode
}) {
    return (
        <html lang="vi" suppressHydrationWarning>
            <body className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white transition-colors duration-300">

            {/* 2. Bọc ThemeProvider vào hệ thống */}
            <ThemeProvider
                attribute="class"
                defaultTheme="dark" // Mặc định vào web là nền tối theo đúng style Esports của bạn
                enableSystem
                disableTransitionOnChange
            >
                <AuthProvider>
                    {children}
                </AuthProvider>
            </ThemeProvider>

            </body>
        </html>
    )
}