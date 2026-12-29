import "../styles/index.css";
import Analytics from "../components/Analytics";

export const metadata = {
  title: "BlueKing — Games on Base",
  description: "Explore the BlueKing games hub on Base. Play Ludo and Chess in the BlueKing gaming hub.",
  icons: { icon: "/logo.webp" },
};
export const viewport = {
  themeColor: "#0052ff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}

        {process.env.NEXT_PUBLIC_GA_ID && (
          <Analytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
      </body>
    </html>
  );
}