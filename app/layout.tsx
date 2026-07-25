import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { deriveUiTheme } from "@/lib/rewards-data";
import ThemeDecor from "@/components/ThemeDecor";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mission Log — reward-driven timetable tracker",
  description:
    "Track your ideal vs actual day, earn XP and personalized rewards.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The whole app's color palette follows the user's chosen reward theme —
  // signed-out visitors (login page) just get the default "space" look.
  let theme = "space";
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("interests")
        .eq("id", user.id)
        .single();
      theme = deriveUiTheme(profile?.interests);
    }
  } catch {
    // not signed in / no profile yet — fall back to default theme
  }

  return (
    <html lang="en" data-theme={theme}>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <ThemeDecor initialTheme={theme} />
        {children}
      </body>
    </html>
  );
}
