'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
    Scale, Send, Plus, Settings, LogOut, MessageSquare,
    FileText, ChevronLeft, Mic, Loader2
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'

interface Message {
    role: 'user' | 'assistant'
    content: string
    citations?: { reference: string; source: string }[]
}

interface Conversation {
    id: string
    title: string
    updated_at: string
}

export default function DashboardPage() {
    const router = useRouter()
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        const token = localStorage.getItem('access_token')
        if (!token) {
            router.push('/login')
            return
        }
        fetchConversations()
    }, [])

    const fetchConversations = async () => {
        try {
            const token = localStorage.getItem('access_token')
            const res = await fetch('http://localhost:8000/api/chat/conversations', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setConversations(data)
            }
        } catch (error) {
            console.error('Failed to fetch conversations')
        }
    }

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || loading) return

        const userMessage = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: userMessage }])
        setLoading(true)

        try {
            const token = localStorage.getItem('access_token')
            const res = await fetch('http://localhost:8000/api/chat/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: userMessage,
                    conversation_id: currentConversationId,
                    language: 'en'
                })
            })

            if (!res.ok) {
                if (res.status === 429) {
                    throw new Error('Daily query limit exceeded. Please upgrade your plan.')
                }
                throw new Error('Failed to get response')
            }

            const data = await res.json()
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.message,
                citations: data.citations
            }])

            if (!currentConversationId) {
                setCurrentConversationId(data.conversation_id)
                fetchConversations()
            }
        } catch (error: any) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    const startNewChat = () => {
        setMessages([])
        setCurrentConversationId(null)
    }

    const loadConversation = async (conversationId: string) => {
        try {
            const token = localStorage.getItem('access_token')
            const res = await fetch(`http://localhost:8000/api/chat/conversations/${conversationId}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setMessages(data.messages)
                setCurrentConversationId(conversationId)
            }
        } catch (error) {
            toast.error('Failed to load conversation')
        }
    }

    const logout = () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        router.push('/')
    }

    return (
        <div className="h-screen flex bg-dark-900 overflow-hidden">
            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: sidebarOpen ? 280 : 0 }}
                className="bg-dark-800 border-r border-dark-700 flex flex-col overflow-hidden"
            >
                <div className="p-4 border-b border-dark-700 min-w-[280px]">
                    <div className="flex items-center gap-2 mb-6">
                        <Scale className="w-6 h-6 text-primary-400" />
                        <span className="font-bold text-white text-lg">LawGPT India</span>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={startNewChat}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-3 shadow-lg shadow-primary-500/20"
                    >
                        <Plus className="w-4 h-4" />
                        New Chat
                    </motion.button>
                </div>

                <div className="flex-1 overflow-y-auto p-2 min-w-[280px]">
                    <h3 className="text-xs font-bold text-gray-500 uppercase px-3 py-3 tracking-wider">
                        Recent Chats
                    </h3>
                    <AnimatePresence>
                        {conversations.map(conv => (
                            <motion.button
                                key={conv.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                onClick={() => loadConversation(conv.id)}
                                className={`w-full text-left p-3 rounded-lg mb-1 transition text-sm flex items-center gap-3 ${currentConversationId === conv.id
                                        ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                                        : 'text-gray-400 hover:bg-dark-700/50 hover:text-gray-200'
                                    }`}
                            >
                                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{conv.title}</span>
                            </motion.button>
                        ))}
                    </AnimatePresence>
                </div>

                <div className="p-4 border-t border-dark-700 min-w-[280px]">
                    <button className="w-full flex items-center gap-3 p-3 rounded-lg text-gray-400 hover:bg-dark-700 transition hover:text-white">
                        <Settings className="w-4 h-4" />
                        <span className="text-sm">Settings</span>
                    </button>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 p-3 rounded-lg text-red-400 hover:bg-red-500/10 transition mt-1"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">Logout</span>
                    </button>
                </div>
            </motion.aside>

            {/* Main Chat Area */}
            <main className="flex-1 flex flex-col relative w-full h-full">
                {/* Header */}
                <header className="h-16 border-b border-dark-700 flex items-center justify-between px-6 bg-dark-900/50 backdrop-blur-md sticky top-0 z-10">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-2 -ml-2 rounded-lg text-gray-400 hover:bg-dark-700 transition"
                    >
                        <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${!sidebarOpen && 'rotate-180'}`} />
                    </button>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-mon font-medium px-3 py-1 bg-dark-800 rounded-full text-gray-400 border border-dark-700">Free Plan</span>
                        <button className="text-xs font-bold bg-secondary-500 text-dark-900 px-3 py-1.5 rounded-full hover:bg-secondary-400 transition">
                            Upgrade to Pro
                        </button>
                    </div>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-4">
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.5 }}
                            >
                                <div className="w-20 h-20 bg-primary-500/10 rounded-3xl flex items-center justify-center mb-6 mx-auto border border-primary-500/20">
                                    <Scale className="w-10 h-10 text-primary-400" />
                                </div>
                                <h2 className="text-3xl font-bold text-white mb-3">
                                    Hello! I'm LawGPT India
                                </h2>
                                <p className="text-gray-400 max-w-md mb-10 text-lg">
                                    Your AI assistant for Indian legal queries. Ask securely about IPC, property laws, contracts, and more.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
                                    {[
                                        "What are the rights of a tenant in India?",
                                        "Draft a basic NDA for a freelancer",
                                        "Explain Section 302 of IPC",
                                        "How to register for GST online?"
                                    ].map((suggestion, i) => (
                                        <motion.button
                                            key={i}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.1 + 0.3 }}
                                            onClick={() => setInput(suggestion)}
                                            className="text-left p-4 rounded-xl bg-dark-800 border border-dark-700 hover:border-primary-500/50 hover:bg-dark-700 transition-all group"
                                        >
                                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                                                {suggestion}
                                            </span>
                                        </motion.button>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    ) : (
                        <div className="max-w-3xl mx-auto space-y-6 pb-4">
                            <AnimatePresence mode="popLayout">
                                {messages.map((msg, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm ${msg.role === 'user'
                                                ? 'bg-dark-800 text-white border border-dark-700'
                                                : 'bg-gradient-to-br from-primary-900/40 to-primary-800/20 border border-primary-500/20 text-gray-100'
                                            }`}>
                                            <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
                                                <ReactMarkdown>{msg.content}</ReactMarkdown>
                                            </div>

                                            {msg.citations && msg.citations.length > 0 && (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    transition={{ delay: 0.5 }}
                                                    className="mt-4 pt-4 border-t border-white/5"
                                                >
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-2 flex items-center gap-1">
                                                        <Scale className="w-3 h-3" />
                                                        Legal References
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {msg.citations.map((citation, i) => (
                                                            <span key={i} className="px-2 py-1 rounded bg-primary-500/10 border border-primary-500/20 text-primary-300 text-xs font-medium hover:bg-primary-500/20 cursor-help transition">
                                                                {citation.reference}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {loading && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex justify-start"
                                >
                                    <div className="rounded-2xl p-4 bg-dark-800/50 border border-dark-700/50">
                                        <div className="flex gap-1.5 items-center">
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ repeat: Infinity, duration: 1 }}
                                                className="w-2 h-2 rounded-full bg-primary-500"
                                            />
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                                                className="w-2 h-2 rounded-full bg-primary-500"
                                            />
                                            <motion.div
                                                animate={{ scale: [1, 1.2, 1] }}
                                                transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                                                className="w-2 h-2 rounded-full bg-primary-500"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 border-t border-dark-700 bg-dark-900/80 backdrop-blur-lg">
                    <form onSubmit={sendMessage} className="max-w-3xl mx-auto relative">
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                            <div className="relative flex items-center gap-2 bg-dark-800 rounded-xl p-2 border border-dark-700 group-hover:border-dark-600 transition">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask any legal question..."
                                    className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-white placeholder-gray-500 font-medium"
                                    disabled={loading}
                                />

                                <div className="flex items-center gap-1 pr-1">
                                    <button
                                        type="button"
                                        className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-700 transition"
                                    >
                                        <Mic className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading || !input.trim()}
                                        className="p-2 rounded-lg bg-primary-600 text-white hover:bg-primary-500 disabled:opacity-50 disabled:hover:bg-primary-600 transition shadow-lg shadow-primary-900/50"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Send className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                        <p className="text-center text-[10px] text-gray-600 mt-3 font-medium uppercase tracking-widest">
                            AI generated content may be inaccurate.
                        </p>
                    </form>
                </div>
            </main>
        </div>
    )
}
