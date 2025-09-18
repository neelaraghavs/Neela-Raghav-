
import { useState, useCallback } from 'react';
import { ChatMessage } from '../types';
import { extractTextFromPdfs } from '../services/pdfParser';
import { getAnswer } from '../services/geminiService';

export const useStudyMate = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pdfTextChunks, setPdfTextChunks] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documentsLoaded, setDocumentsLoaded] = useState(false);

  const handleFileUpload = useCallback(async (files: FileList) => {
    if (!files || files.length === 0) {
      setError('Please select at least one PDF file.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const chunks = await extractTextFromPdfs(Array.from(files));
      setPdfTextChunks(chunks);
      setDocumentsLoaded(true);
      setMessages([
        {
          id: 'system-1',
          role: 'system',
          content: `Successfully processed ${files.length} document(s). You can now ask questions.`,
        },
      ]);
    } catch (e) {
      setError('Failed to process PDF files. Please try again with valid PDF documents.');
      console.error(e);
      setDocumentsLoaded(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!documentsLoaded || pdfTextChunks.length === 0) {
        setError('Please upload and process documents before asking questions.');
        return;
    }

    const newUserMessage: ChatMessage = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);
    setError(null);

    try {
        const assistantResponse = await getAnswer(text, pdfTextChunks);
        const newAssistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: assistantResponse,
        };
        setMessages(prev => [...prev, newAssistantMessage]);
    } catch (e: any) {
        const errorMessage = `An error occurred: ${e.message || 'Please try again.'}`;
        setError(errorMessage);
        console.error(e);
        // Optionally remove the user's message if the call fails, or add an error message
        const newErrorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'system',
          content: `Error: Could not get an answer. Please check your connection or API key and try again.`,
        }
        setMessages(prev => [...prev, newErrorMessage]);
    } finally {
        setIsLoading(false);
    }

  }, [documentsLoaded, pdfTextChunks]);


  return {
    messages,
    isLoading,
    error,
    documentsLoaded,
    handleFileUpload,
    sendMessage,
  };
};
