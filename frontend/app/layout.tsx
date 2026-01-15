import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import QueryProvider from '@/components/QueryProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'LawGPT India - AI Legal Assistant',
    description: 'AI-powered legal assistant for Indian law. Get instant answers, document templates, and legal guidance in your language.',
    keywords: 'Indian law, legal assistant, AI, IPC, CPC, legal documents, contract templates, lawyer',
    authors: [{ name: 'RKO Labs' }],
    openGraph: {
        title: 'LawGPT India - AI Legal Assistant',
        description: 'AI-powered legal assistant for Indian law',
        type: 'website',
    }
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                <QueryProvider>
                    {children}
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            className: 'glass-card',
                            style: {
                                background: 'rgba(26, 26, 46, 0.9)',
                                color: '#fff',
                            }
                        }}
                    />
                </QueryProvider>
            </body>
        </html>
    )
}
