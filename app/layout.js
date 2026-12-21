export const metadata = {
  title: "buat Valen, dari Vian",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head />
      <body>{children}</body>
    </html>
  );
}
