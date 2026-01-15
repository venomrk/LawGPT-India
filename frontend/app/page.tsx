'use client'

import Link from 'next/link'
import { motion, useScroll, useTransform } from 'framer-motion'
import { MessageSquare, FileText, Scale, ChevronRight, Zap, Shield, Globe, CheckCircle2 } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedText from '@/components/ui/AnimatedText'

export default function HomePage() {
    const { scrollY } = useScroll()
    const navBackground = useTransform(
        scrollY,
        [0, 100],
        ['rgba(26, 26, 46, 0)', 'rgba(26, 26, 46, 0.8)']
    )
    const navBackdropBlur = useTransform(
        scrollY,
        [0, 100],
        ['blur(0px)', 'blur(12px)']
    )

    return (
        <div className="min-h-screen bg-dark-900 text-white overflow-hidden selection:bg-primary-500/30">

            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-900/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary-900/10 rounded-full blur-[120px]" />
            </div>

            {/* Navigation */}
            <motion.nav
                style={{ backgroundColor: navBackground, backdropFilter: navBackdropBlur }}
                className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 transition-all duration-300"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <Link href="/" className="flex items-center gap-2 group">
                            <motion.div
                                whileHover={{ rotate: 20 }}
                                transition={{ type: "spring", stiffness: 300 }}
                            >
                                <Scale className="w-8 h-8 text-primary-400" />
                            </motion.div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                LawGPT India
                            </span>
                        </Link>

                        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                            {['Features', 'Pricing', 'FAQ'].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="hover:text-white transition-colors relative group"
                                >
                                    {item}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary-500 transition-all group-hover:w-full" />
                                </a>
                            ))}
                        </div>

                        <div className="flex items-center gap-4">
                            <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition">
                                Login
                            </Link>
                            <Link href="/register">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="btn-primary px-6 py-2.5 shadow-lg shadow-primary-500/20"
                                >
                                    Get Started
                                </motion.button>
                            </Link>
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-4 min-h-screen flex items-center justify-center">
                <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">

                    {/* Text Content */}
                    <div className="text-left z-10">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
                        >
                            <Zap className="w-4 h-4 text-secondary-400" />
                            <span className="text-sm text-gray-300">New: Multi-language Support Added</span>
                        </motion.div>

                        <AnimatedText
                            text="India's Most Trusted AI Legal Assistant"
                            className="text-5xl md:text-7xl font-bold leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-100 to-primary-200"
                        />

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="text-xl text-gray-400 mb-10 max-w-xl leading-relaxed"
                        >
                            Understand Indian law, generate documents, and get instant answers in your language.
                            Powered by advanced AI trained on IPC, CPC, and the Constitution.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="flex flex-col sm:flex-row gap-4"
                        >
                            <Link href="/register" className="w-full sm:w-auto">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full btn-primary text-lg px-8 py-4 flex items-center justify-center gap-2 shadow-xl shadow-primary-600/20"
                                >
                                    Start Free Trial
                                    <ChevronRight className="w-5 h-5" />
                                </motion.button>
                            </Link>
                            <Link href="#features" className="w-full sm:w-auto">
                                <motion.button
                                    whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.08)" }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full px-8 py-4 rounded-lg font-medium border border-white/10 hover:bg-white/5 transition flex items-center justify-center gap-2"
                                >
                                    <motion.div
                                        animate={{ x: [0, 5, 0] }}
                                        transition={{ repeat: Infinity, duration: 1.5 }}
                                    >
                                        👇
                                    </motion.div>
                                    How it works
                                </motion.button>
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                            className="mt-12 flex items-center gap-6 text-sm text-gray-500"
                        >
                            <div className="flex -space-x-3">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-dark-900 bg-gray-700" />
                                ))}
                            </div>
                            <p>Trusted by 10,000+ users</p>
                        </motion.div>
                    </div>

                    {/* Visual Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="relative lg:h-[600px] hidden lg:flex items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-transparent rounded-full blur-3xl animate-pulse-slow" />

                        <GlassCard className="relative z-10 w-full max-w-md p-6 border-white/10 !bg-dark-800/80">
                            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                                <div className="w-3 h-3 rounded-full bg-red-400" />
                                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                                <div className="w-3 h-3 rounded-full bg-green-400" />
                            </div>

                            <div className="space-y-4">
                                <motion.div
                                    initial={{ x: 20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: 1.2 }}
                                    className="flex justify-end"
                                >
                                    <div className="bg-primary-600 text-white p-3 rounded-2xl rounded-tr-sm max-w-[80%]">
                                        <p className="text-sm">What are the tenant rights in India if landlord refuses to return deposit?</p>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: 2 }}
                                    className="flex justify-start"
                                >
                                    <div className="bg-dark-700 text-gray-200 p-4 rounded-2xl rounded-tl-sm max-w-[90%] border border-white/5">
                                        <p className="text-sm mb-2">Under the <span className="text-primary-400 font-semibold">Model Tenancy Act, 2021</span> and local Rent Control Acts:</p>
                                        <ul className="text-xs space-y-2 text-gray-400 list-disc pl-4">
                                            <li>Landlord must return security deposit within stipulated time (usually 30 days).</li>
                                            <li>Deductions only allowed for damages or arrears.</li>
                                            <li>You can file a complaint with the Rent Authority.</li>
                                        </ul>
                                    </div>
                                </motion.div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/5 flex gap-2">
                                <div className="h-8 flex-1 bg-dark-700 rounded-lg animate-pulse" />
                                <div className="h-8 w-8 bg-primary-600 rounded-lg" />
                            </div>
                        </GlassCard>

                        {/* Floating Elements */}
                        <motion.div
                            animate={{ y: [-10, 10, -10] }}
                            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                            className="absolute -right-8 top-20 bg-dark-800 p-4 rounded-xl border border-white/10 shadow-xl"
                        >
                            <FileText className="w-6 h-6 text-secondary-400" />
                        </motion.div>

                        <motion.div
                            animate={{ y: [10, -10, 10] }}
                            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                            className="absolute -left-8 bottom-32 bg-dark-800 p-4 rounded-xl border border-white/10 shadow-xl"
                        >
                            <Shield className="w-6 h-6 text-primary-400" />
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-32 px-4 relative z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl md:text-5xl font-bold mb-6"
                        >
                            Powering Your Legal Journey
                        </motion.h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Advanced tools designed for individuals, businesses, and legal professionals.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        <FeatureCard
                            delay={0.1}
                            icon={<MessageSquare className="w-8 h-8 text-blue-400" />}
                            title="AI Legal Chat"
                            description="Get instant answers referenced from IPC, CPC, and valid Acts. No more confusing legal jargon."
                        />
                        <FeatureCard
                            delay={0.2}
                            icon={<FileText className="w-8 h-8 text-yellow-400" />}
                            title="Smart Drafting"
                            description="Generate rent agreements, NDAs, and employment contracts in seconds with AI assistance."
                        />
                        <FeatureCard
                            delay={0.3}
                            icon={<Globe className="w-8 h-8 text-green-400" />}
                            title="Vernacular Support"
                            description="Legal help in your language. Support for Hindi, Tamil, Telugu, Kannada, and 8 others."
                        />
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-32 px-4 bg-dark-800/50">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, Transparent Pricing</h2>
                        <p className="text-gray-400">Choose the plan that fits your needs</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <PricingCard
                            delay={0.1}
                            tier="Free"
                            price="₹0"
                            features={["5 queries/day", "Basic Templates", "Web Access"]}
                            cta="Get Started"
                            href="/register"
                        />
                        <PricingCard
                            delay={0.2}
                            tier="Pro"
                            price="₹499"
                            period="/mo"
                            features={["Unlimited Queries", "All 25+ Templates", "Multilingual Support", "Priority Support"]}
                            cta="Start Free Trial"
                            href="/register?plan=pro"
                            featured
                        />
                        <PricingCard
                            delay={0.3}
                            tier="Business"
                            price="₹1,999"
                            period="/mo"
                            features={["Team Access (5 Seats)", "API Access", "Custom Templates", "Dedicated Account Manager"]}
                            cta="Contact Sales"
                            href="/contact"
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-white/5 bg-dark-900">
                <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2 mb-4 text-white">
                        <Scale className="w-6 h-6" />
                        <span className="font-bold text-lg">LawGPT India</span>
                    </div>
                    <p>© 2026 RKO Labs. Built for India 🇮🇳</p>
                </div>
            </footer>
        </div>
    )
}

function FeatureCard({ icon, title, description, delay }: any) {
    return (
        <GlassCard delay={delay} className="p-8 h-full">
            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{title}</h3>
            <p className="text-gray-400 leading-relaxed">{description}</p>
        </GlassCard>
    )
}

function PricingCard({ tier, price, period = "", features, cta, href, featured = false, delay }: any) {
    return (
        <GlassCard
            delay={delay}
            className={`p-8 relative ${featured ? 'border-primary-500/50 bg-primary-900/10' : ''}`}
        >
            {featured && (
                <div className="absolute top-0 right-0 bg-primary-500 text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl">
                    RECOMMENDED
                </div>
            )}
            <h3 className="text-lg font-medium text-gray-400 mb-2">{tier}</h3>
            <div className="mb-6 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">{price}</span>
                <span className="text-sm text-gray-500">{period}</span>
            </div>
            <ul className="space-y-4 mb-8">
                {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                        <CheckCircle2 className="w-4 h-4 text-primary-400 flex-shrink-0" />
                        {f}
                    </li>
                ))}
            </ul>
            <Link href={href}>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-3 rounded-lg font-medium transition-all ${featured
                            ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                            : 'bg-white/5 hover:bg-white/10 text-white border border-white/5'
                        }`}
                >
                    {cta}
                </motion.button>
            </Link>
        </GlassCard>
    )
}
