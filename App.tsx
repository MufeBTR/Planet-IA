
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, Role, ChatThread } from './types';
import { geminiService } from './services/geminiService';
import { 
  HomeIcon, 
  SearchIcon, 
  PlusIcon, 
  ChatIcon, 
  ProfileIcon, 
  MicIcon, 
  LogoCHAI,
  SendIcon
} from './components/Icons';
import ChatMessage from './components/ChatMessage';

const App: React.FC = () => {
  const [threads, setThreads] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem('chat_threads');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [view, setView] = useState<'explore' | 'chat'>('explore');
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId);

  useEffect(() => {
    localStorage.setItem('chat_threads', JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeThread?.messages, isGenerating]);

  const handleStartNewChat = useCallback(() => {
    const newThread: ChatThread = {
      id: crypto.randomUUID(),
      title: 'Nova Conversa',
      messages: [],
      updatedAt: Date.now(),
    };
    setThreads(prev => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setView('chat');
  }, []);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isGenerating) return;

    let currentThreadId = activeThreadId;
    if (!currentThreadId) {
      const newThread: ChatThread = {
        id: crypto.randomUUID(),
        title: 'Nova Conversa',
        messages: [],
        updatedAt: Date.now(),
      };
      currentThreadId = newThread.id;
      setThreads(prev => [newThread, ...prev]);
      setActiveThreadId(currentThreadId);
      setView('chat');
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: Role.USER,
      content: inputText,
      timestamp: Date.now(),
    };

    const assistantPlaceholder: Message = {
      id: crypto.randomUUID(),
      role: Role.ASSISTANT,
      content: '',
      timestamp: Date.now(),
    };

    setThreads(prev => prev.map(t => 
      t.id === currentThreadId 
        ? { ...t, messages: [...t.messages, userMessage, assistantPlaceholder], updatedAt: Date.now() }
        : t
    ));

    const prompt = inputText;
    setInputText('');
    setIsGenerating(true);

    try {
      let fullContent = '';
      const stream = geminiService.sendMessageStream(activeThread?.messages || [], prompt);

      for await (const chunk of stream) {
        fullContent += chunk;
        setThreads(prev => prev.map(t => 
          t.id === currentThreadId 
            ? {
                ...t,
                messages: t.messages.map(m => 
                  m.id === assistantPlaceholder.id ? { ...m, content: fullContent } : m
                )
              }
            : t
        ));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const categories = [
    { name: "Musicians and Band Life", emoji: "🎸" },
    { name: "Anime & Manga", emoji: "🌸" },
    { name: "Sports Coaches", emoji: "🏈" },
    { name: "Zombie Apocalypse", emoji: "🧟" },
    { name: "Friends, Best Friends", emoji: "👯" },
    { name: "Spooky and Paranormal", emoji: "👻" }
  ];

  return (
    <div className="flex flex-col h-screen bg-[#080808] text-white overflow-hidden max-w-lg mx-auto border-x border-gray-900 shadow-2xl">
      
      {/* View: Explore */}
      {view === 'explore' && (
        <div className="flex-1 flex flex-col items-center justify-between py-16 px-6">
          <div className="text-center space-y-2 mt-4">
            <h2 className="text-4xl font-serif">Discover</h2>
            <p className="text-2xl text-gray-300 font-light tracking-tight">Millions of Chat AI</p>
          </div>

          <div className="flex flex-col items-center space-y-6">
            <h1 className="text-2xl font-bold tracking-[0.2em] text-white">CHAI</h1>
            <LogoCHAI className="scale-150" />
            <h3 className="text-xl font-medium pt-8">Explore</h3>
          </div>

          <div className="w-full space-y-8 pb-10">
            <div className="flex flex-wrap gap-2 justify-center px-4">
              {categories.map((cat, idx) => (
                <button 
                  key={idx}
                  className="px-4 py-2 bg-[#1a1a1a] border border-gray-800 rounded-lg text-xs font-medium text-gray-400 flex items-center gap-2 hover:bg-gray-800 transition-colors"
                >
                  <span>{cat.emoji}</span> {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View: Chat */}
      {view === 'chat' && (
        <div className="flex-1 flex flex-col min-h-0">
          <header className="h-16 flex items-center justify-between px-6 border-b border-gray-900">
            <button onClick={() => setView('explore')} className="text-gray-400 hover:text-white transition-colors">
              &larr; Back
            </button>
            <div className="font-serif text-xl">CHAI AI</div>
            <div className="w-10"></div>
          </header>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar py-6">
            {activeThread?.messages.map(message => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Interface */}
      <div className="px-6 pb-6 pt-2 space-y-6">
        {/* Search Input Area */}
        <div className="relative max-w-md mx-auto">
          <div className="flex items-center bg-[#1a1a1a] rounded-full px-5 py-3 border border-gray-800 focus-within:border-gray-600 transition-all shadow-inner">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Search anything..." 
              className="bg-transparent flex-1 outline-none text-sm text-gray-200 placeholder-gray-500"
            />
            {inputText.trim() ? (
              <button onClick={handleSendMessage} className="text-white ml-2">
                <SendIcon />
              </button>
            ) : (
              <div className="flex items-center gap-1 text-gray-500 ml-2">
                <div className="w-[1px] h-3 bg-gray-500 mx-1"></div>
                <div className="w-[1px] h-5 bg-gray-500"></div>
                <div className="w-[1px] h-3 bg-gray-500 mx-1"></div>
                <MicIcon className="ml-1 opacity-60" />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Nav Bar */}
        <nav className="flex items-center justify-between px-4 pb-2 text-gray-400">
          <button onClick={() => setView('explore')} className={`p-2 ${view === 'explore' ? 'text-white' : 'hover:text-gray-200'}`}>
            <HomeIcon />
          </button>
          <button className="p-2 hover:text-gray-200">
            <SearchIcon />
          </button>
          <button onClick={handleStartNewChat} className="p-2 text-white scale-110">
            <PlusIcon />
          </button>
          <button onClick={() => setView('chat')} className={`p-2 ${view === 'chat' ? 'text-white' : 'hover:text-gray-200'}`}>
            <ChatIcon />
          </button>
          <button className="p-2 hover:text-gray-200">
            <ProfileIcon />
          </button>
        </nav>
      </div>
      
      {/* Indicator Bar (iOS Style) */}
      <div className="flex justify-center pb-2">
        <div className="w-32 h-1 bg-white rounded-full opacity-30"></div>
      </div>
    </div>
  );
};

export default App;
