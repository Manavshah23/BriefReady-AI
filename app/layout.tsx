import "./globals.css";
import Background from "@/components/Background";
export const metadata = { title: "BriefReady AI" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Space+Grotesk:wght@600&display=swap" /></head>
      <body><Background />{children}</body>
    </html>
  );
}
