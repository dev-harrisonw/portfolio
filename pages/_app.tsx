import "tailwindcss/tailwind.css";
import "@/styles/main.css";
import "@/styles/dashboard.css";
import "nprogress/nprogress.css";

import { AppProps } from "next/app";
import { ClerkProvider } from "@clerk/nextjs";
import { MotionConfig } from "framer-motion";
import RouteProgress from "@/components/utility/RouteProgress";
import CommandPalette from "@/components/global/CommandPalette";
import { clerkAppearance, clerkLocalization } from "@/lib/clerkUi";

export default function App({ Component, pageProps }: AppProps) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  // reducedMotion="user" lets framer-motion drop movement for people who ask for less, while every
  // component renders the same markup on the server and client (branching on it broke hydration).
  const tree = (
    <MotionConfig reducedMotion="user">
      <RouteProgress />
      <CommandPalette />
      <Component {...pageProps} />
    </MotionConfig>
  );

  if (!publishableKey) {
    return tree;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={clerkAppearance}
      localization={clerkLocalization}
      signInFallbackRedirectUrl="/auth/continue"
      signUpFallbackRedirectUrl="/auth/continue"
      {...pageProps}
    >
      {tree}
    </ClerkProvider>
  );
}
