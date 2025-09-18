
import React, { useState, useRef, useEffect } from 'react';
import { useStudyMate } from './hooks/useStudyMate';
import { ChatBubble } from './components/ChatBubble';
import { FileUpload } from './components/FileUpload';
import { SendIcon } from './components/Icons';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const { messages, isLoading, error, documentsLoaded, handleFileUpload, sendMessage } = useStudyMate();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && documentsLoaded) {
      sendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-800 font-sans">
      <header className="bg-slate-900/70 backdrop-blur-md p-4 border-b border-slate-700 shadow-lg sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-center text-cyan-400 tracking-wider">
          StudyMate AI
        </h1>
        <p className="text-center text-sm text-slate-400">Your personal AI assistant for academic documents</p>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          {!documentsLoaded ? (
            <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} />
          ) : (
            <div className="space-y-6">
              {messages.map((msg) => (
                <ChatBubble key={msg.id} message={msg} />
              ))}
              {isLoading && messages[messages.length-1]?.role === 'user' && (
                <ChatBubble message={{ id: 'loading', role: 'assistant', content: '...' }} isLoading={true} />
              )}
               <div ref={messagesEndRef} />
            </div>
          )}
           {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}
        </div>
      </main>

      {documentsLoaded && (
        <footer className="bg-slate-900/70 backdrop-blur-md p-4 border-t border-slate-700 sticky bottom-0">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="flex items-center bg-slate-700 rounded-full p-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about your documents..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-slate-400 px-4 py-2"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors duration-200"
              >
                <SendIcon />
              </button>
            </div>
          </form>
        </footer>
      )}
    </div>
  );
};

export default App;
