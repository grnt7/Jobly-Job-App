import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { ClerkProvider } from "@clerk/nextjs";
import Header from "@/components/Header";
import { CandidateOnboardingBanner } from "@/components/CandidateOnboardingBanner";
import { ThemeProvider } from "@/components/theme-provider";
import { SkipLink } from "@/components/SkipLink";
import { NuqsAdapter } from "nuqs/adapters/next/app";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Jobly — Find and post jobs",
    template: "%s · Jobly",
  },
  description:
    "Browse curated roles, apply with your profile, and manage hiring with organizations on Jobly.",
  icons: {
    icon: "/convex.svg",
  },
  openGraph: {
    title: "Jobly",
    description:
      "Browse curated roles, apply with your profile, and manage hiring with organizations on Jobly.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${geistSans.className}`}
    >
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkProvider dynamic>
            <ConvexClientProvider>
              <NuqsAdapter>
                <SkipLink />
                <Header />
                <CandidateOnboardingBanner />
                <main id="main-content" className="touch-manipulation">
                  {children}
                </main>
              </NuqsAdapter>
            </ConvexClientProvider>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
