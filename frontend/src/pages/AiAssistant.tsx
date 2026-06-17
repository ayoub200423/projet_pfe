import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles } from 'lucide-react';
import { aiApi } from '../api/client';
import ChatBubble from '../components/ChatBubble';
import type { ChatMessage } from '../types';

const STARTERS = [
  'How can I save more money?',
  'Help me create a budget plan',
  'What should I invest in as a beginner?',
  'I have some debt — what should I do?',
];

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: "Hi! I'm your FinWise assistant.\n\nI can help with saving tips, budgeting, investing basics, and debt strategies.\n\nWhat would you like to explore?" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | undefined>();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const { data } = await aiApi.chat(text, conversationId);
      setConversationId(data.conversation_id);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again!' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page ai-page">
      <div className="page-header"><h2>AI Financial Assistant</h2></div>

      <div className="disclaimer-banner small">
        Educational guidance only — not professional financial advice.
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <ChatBubble key={i} role={msg.role as 'user' | 'assistant'} content={msg.content} index={i} />
          ))}
          {loading && (
            <motion.div className="chat-typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Sparkles size={16} /> Thinking...
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chat-starters">
          {STARTERS.map((s) => (
            <button key={s} className="starter-chip" onClick={() => sendMessage(s)} disabled={loading}>
              {s}
            </button>
          ))}
        </div>

        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about your finances..."
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
