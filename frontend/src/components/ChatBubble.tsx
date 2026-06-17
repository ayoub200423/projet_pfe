import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  index: number;
}

export default function ChatBubble({ role, content, index }: ChatBubbleProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      className={`chat-bubble ${isUser ? 'chat-user' : 'chat-assistant'}`}
      initial={{ opacity: 0, y: 10, x: isUser ? 20 : -20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      {!isUser && (
        <span className="chat-avatar">
          <Sparkles size={18} strokeWidth={1.75} />
        </span>
      )}
      <div className="chat-content">
        {content.split('\n').map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </motion.div>
  );
}
