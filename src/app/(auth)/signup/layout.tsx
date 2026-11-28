import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Sign Up - Free Baseball & Softball Stats Tracker" },
  description:
    "Create a free account. Score baseball and softball games live and track batting and pitching stats and spray charts for your youth team.",
  alternates: {
    canonical: "https://www.baseballstatstracker.com/signup",
  },
};

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
