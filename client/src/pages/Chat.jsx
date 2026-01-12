import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

const API_BASE = 'http://localhost:8001';

const Chat = () => {
    const [messages, setMessages] = useState([
        { role: 'system', content: '你好！我是你的智能知识库助手。可以根据你上传的文档回答问题。' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post(`${API_BASE}/chat`, {
                question: userMsg.content,
                history: messages
            });

            const botMsg = {
                role: 'assistant',
                content: res.data.answer,
                sources: res.data.sources
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (e) {
            setMessages(prev => [...prev, { role: 'assistant', content: "抱歉，回答您的问题时出现了错误，请检查后端服务是否正常。" }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-6 flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                    <div className="p-1.5 bg-gradient-to-br from-orange-400 to-rose-500 rounded-lg shadow-md shadow-orange-500/20">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    智能问答 (AI Chat)
                </h1>
                <p className="text-gray-500 text-sm">基于本地向量知识库的实时问答。</p>
            </div>

            {/* Chat Box */}
            <div className="flex-1 bg-white rounded-2xl border border-gray-200/60 shadow-xl shadow-gray-200/40 overflow-hidden flex flex-col relative">

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth">
                    {messages.length === 0 && (
                        <div className="h-full flex items-center justify-center opacity-50">
                            <p>No messages yet.</p>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <div key={idx} className={clsx(
                            "flex gap-4 max-w-[85%]",
                            msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}>
                            <div className={clsx(
                                "w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border",
                                msg.role === 'user'
                                    ? "bg-gray-900 border-gray-900 text-white"
                                    : "bg-white border-gray-100 text-orange-500"
                            )}>
                                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
                            </div>

                            <div className={clsx(
                                "flex flex-col gap-1 min-w-[100px]",
                                msg.role === 'user' ? "items-end" : "items-start"
                            )}>
                                <div className={clsx(
                                    "px-5 py-3.5 text-sm leading-7 shadow-sm",
                                    msg.role === 'user'
                                        ? "bg-gray-900 text-white rounded-[20px] rounded-tr-md"
                                        : "bg-gray-50 text-gray-800 rounded-[20px] rounded-tl-md border border-gray-100"
                                )}>
                                    {msg.content}
                                </div>

                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-2 text-xs bg-white p-3 rounded-lg border border-orange-100/60 shadow-sm w-full animate-in fade-in slide-in-from-top-2">
                                        <p className="font-semibold text-orange-800/80 mb-2 flex items-center gap-1.5">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            参考来源 (Sources)
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {msg.sources.slice(0, 3).map((s, i) => (
                                                <span key={i} className="px-2 py-1 bg-orange-50 text-orange-700/80 rounded border border-orange-100/50 truncate max-w-[150px]">
                                                    {s.metadata?.filename}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex gap-4 max-w-[85%]">
                            <div className="w-9 h-9 rounded-full bg-white border border-gray-100 text-orange-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-3 px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-[20px] rounded-tl-md">
                                <span className="text-sm text-gray-500">正在思考 (Thinking)</span>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white/80 backdrop-blur-sm border-t border-gray-100 sticky bottom-0 z-10">
                    <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center gap-3">
                        <div className="relative flex-1 group">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="请输入您的问题... (Type a question)"
                                className="w-full pl-5 pr-14 py-3.5 rounded-xl bg-gray-50 border-transparent focus:bg-white border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm group-hover:bg-white group-hover:border-gray-200"
                            />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                <button
                                    type="submit"
                                    disabled={!input.trim() || loading}
                                    className="p-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-gray-900/10 active:scale-95"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </form>
                    <p className="text-center text-xs text-gray-300 mt-2">AI 模型可能会犯错，请以原文为准。</p>
                </div>
            </div>
        </div>
    );
};

export default Chat;
