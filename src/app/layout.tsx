import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tushitha Prakash | Portfolio",
  description:
    "Portfolio of Tushitha Prakash — Associate Software Engineer & Computer Science (AI) student showcasing experience, achievements, skills, education, and ongoing learning.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f8fbff] text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
