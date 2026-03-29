'use client';

import { useRef, useEffect, useState } from 'react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { useRouter } from 'next/navigation';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export function RefinementChat({ ticketId, initialMessages = [] }: { ticketId: number, initialMessages?: any[] }) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  
  const [messages, setMessages] = useState<Message[]>(initialMessages.map(m => ({
    id: m.id.toString(),
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.content
  })));

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, messages: newMessages }),
      });
      
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: data.text }]);
        
        // If the agent used a tool (updated the ticket), refresh the page to show new data
        if (data.toolUsed) {
          router.refresh();
        }
      } else {
        const errorText = await res.text();
        setMessages(prev => [...prev, { 
          id: Date.now().toString(), 
          role: 'assistant', 
          content: `⚠️ **Error:** ${res.status} ${res.statusText}\n\n${errorText || 'Failed to get response from agents.'}` 
        }]);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'assistant', 
        content: `⚠️ **Network Error:** Could not connect to the refinement agents. Please check your connection.` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-white rounded-xl shadow-sm border border-indigo-100 overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-50 px-4 py-3 border-b border-indigo-100 flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-indigo-900 text-sm flex items-center gap-2">
          <span className="text-indigo-500">✨</span> Refinement Copilot
        </h3>
        <span className="text-xs text-indigo-500 font-medium bg-white px-2 py-0.5 rounded-full shadow-sm">
          Try typing @QA or @Tech
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-2">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 text-xl">
              🤖
            </div>
            <p className="text-sm max-w-[200px]">
              Hi! I can help you refine this idea. Mention <span className="text-indigo-600 font-medium">@QA</span> or <span className="text-blue-600 font-medium">@Tech</span> for specialized feedback.
            </p>
          </div>
        )}
        
        {messages.map(m => (
          <div key={m.id} className={`flex gap-3 max-w-[90%] ${m.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 shadow-sm ${
              m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-700'
            }`}>
              {m.role === 'user' ? 'BA' : 'AI'}
            </div>
            <div className={`p-3 rounded-xl text-sm shadow-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none prose-sm prose-indigo prose-p:leading-relaxed'
            }`}>
              {m.role === 'user' ? (
                m.content
              ) : (
                <MarkdownViewer content={m.content} />
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
             <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm animate-pulse">
               🤖
             </div>
             <div className="p-3 bg-white border border-gray-200 rounded-xl rounded-tl-none shadow-sm flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
               <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
               <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100 shrink-0">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            className="w-full bg-gray-50 border border-gray-200 rounded-full pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            value={input}
            placeholder="Ask the copilot to draft acceptance criteria..."
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="absolute right-1.5 w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            <svg className="w-4 h-4 translate-x-px translate-y-px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
}
