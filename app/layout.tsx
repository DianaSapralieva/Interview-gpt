import './globals.css'
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react';

export const metadata: Metadata = {
  title: 'InterviewGPT - AI-Powered Interview Practice',
  description: 'Practice technical interviews with Bob The Interviewer - an AI that adapts to your payment level for the ultimate interview preparation experience.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}