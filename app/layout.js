import "./globals.css";
export const metadata = {
  title: "Locust — The exitability intelligence protocol for tokenized equities",
  description: "Know whether you can actually exit a tokenized equity position, and prove it.",
};
export default function RootLayout({ children }) {
  return (<html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" /></head><body>{children}</body></html>);
}
