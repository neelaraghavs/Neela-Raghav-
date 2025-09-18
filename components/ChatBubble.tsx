
import React from 'react';
import { ChatMessage } from '../types';
import { UserIcon, AssistantIcon, SystemIcon, LoaderIcon } from './Icons';

interface ChatBubbleProps {
  message: ChatMessage;
  isLoading?: boolean;
}

const TypingIndicator = () => (
  <div className="flex items-center space-x-1 p-3">
    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></span>
  </div>
);

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isLoading = false }) => {
  const { role, content } = message;

  const wrapperClasses = `flex items-start gap-4 ${role === 'user' ? 'justify-end' : 'justify-start'}`;
  const bubbleClasses = `max-w-xl rounded-2xl px-5 py-3 shadow-md ${
    role === 'user'
      ? 'bg-cyan-600 text-white rounded-br-none'
      : role === 'assistant'
      ? 'bg-slate-700 text-slate-200 rounded-bl-none'
      : 'w-full bg-slate-700/50 border border-slate-600 text-slate-300 text-center italic'
  }`;

  const icon =
    role === 'user' ? (
      <UserIcon />
    ) : role === 'assistant' ? (
      <AssistantIcon />
    ) : null;
  
  if (role === 'system') {
     return (
        <div className="flex items-center gap-3 text-sm text-slate-400 justify-center">
            <SystemIcon />
            <p>{content}</p>
        </div>
     );
  }

  return (
    <div className={wrapperClasses}>
      {role === 'assistant' && icon}
      <div className={bubbleClasses}>
        {isLoading ? <TypingIndicator /> : <p className="whitespace-pre-wrap">{content}</p>}
      </div>
      {role === 'user' && icon}
    </div>
  );
};
