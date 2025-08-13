import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, X, Mic, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hi! I\'m Nesto\'s AI assistant with comprehensive knowledge about his journey, music, and videos. Ask me anything about Nesto Banks - I can provide detailed answers without you having to browse the website!',
      isUser: false,
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await apiRequest('POST', '/api/ai/chat', {
        message: userMessage.content,
      });
      const data = await response.json();

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.response,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI chat error:', error);
      toast({
        title: "Error",
        description: "AI assistant is temporarily unavailable.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleVoiceInput = () => {
    // Mock voice input functionality
    toast({
      title: "Voice Input",
      description: "Voice features coming soon! For now, please type your message.",
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <Card className="absolute bottom-16 right-0 w-80 max-h-96 bg-dark-gray border-gold/30 shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gold/20 pb-3">
            <CardTitle className="flex items-center space-x-2 text-sm">
              <div className="w-8 h-8 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center">
                <Bot className="w-4 h-4 text-black" />
              </div>
              <span>AI Assistant</span>
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="p-0">
            <div className="h-48 overflow-y-auto p-4 space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`${message.isUser ? 'text-right' : ''}`}
                >
                  <div
                    className={`inline-block max-w-xs p-3 rounded-lg text-sm ${
                      message.isUser
                        ? 'bg-gold text-black'
                        : 'bg-gold/10 text-white'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="bg-gold/10 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-gold rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gold rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gold rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="border-t border-gold/20 p-4">
              <div className="flex space-x-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-black border-gold/30 focus:border-gold text-white placeholder-gray-400"
                  disabled={isLoading}
                />
                <Button
                  onClick={sendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  className="bg-gold hover:bg-gold-dark text-black"
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex justify-center mt-2">
                <Button
                  variant="ghost"
                  onClick={handleVoiceInput}
                  className="flex items-center space-x-1 text-gold text-xs hover:text-gold-dark"
                >
                  <Mic className="w-3 h-3" />
                  <span>Hold to speak</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-gold to-gold-dark rounded-full shadow-lg hover:shadow-xl hover:shadow-gold/25 animate-pulse-gold"
        size="icon"
      >
        <Bot className="w-6 h-6 text-black" />
      </Button>
    </div>
  );
}
