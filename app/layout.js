import "./globals.css";

export const metadata = {
  title: "Billing Staging Immutable Evidence Agent",
  description: "Create billing evidence indexes that preserve run integrity and auditability.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
