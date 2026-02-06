
import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`flex w-full px-6 py-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
        isUser 
          ? 'bg-indigo-600 text-white rounded-tr-none' 
          : 'bg-[#1a1a1a] border border-gray-800 text-gray-200 rounded-tl-none'
      }`}>
        <div className="whitespace-pre-wrap break-words">
          {message.content || (
            <div className="flex space-x-1 py-1">
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
