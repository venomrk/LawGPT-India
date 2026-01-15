'use client'

import { motion } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface GlassCardProps {
    children: React.ReactNode
    className?: string
    hoverEffect?: boolean
    delay?: number
}

export default function GlassCard({
    children,
    className,
    hoverEffect = true,
    delay = 0
}: GlassCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            whileHover={hoverEffect ? {
                y: -5,
                scale: 1.02,
                boxShadow: "0 20px 40px -15px rgba(63, 81, 181, 0.3)"
            } : undefined}
            className={cn(
                "bg-white/5 dark:bg-dark-800/40 backdrop-blur-xl border border-white/10 dark:border-white/5",
                "rounded-2xl shadow-xl",
                className
            )}
        >
            {children}
        </motion.div>
    )
}
