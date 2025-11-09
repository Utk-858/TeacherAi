'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  chatSessions as initialChatSessions,
  contextDocuments,
} from '@/lib/mock-data';
import { Send, Bot, User, PlusCircle, Loader2, PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChatMessage, ChatSession } from '@/lib/types';
import {
  answerContextualQuestions,
} from '@/ai/flows/answer-contextual-questions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

export default function HelpAssistantPage() {
  const [chatSessions, setChatSessions] =
    React.useState<ChatSession[]>(initialChatSessions);
  const [activeSessionId, setActiveSessionId] = React.useState<number>(1);
  const [message, setMessage] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedContextId, setSelectedContextId] = React.useState('general');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const { toast } = useToast();
  const scrollViewportRef = React.useRef<HTMLDivElement>(null);

  const activeSession = React.useMemo(
    () => chatSessions.find((s) => s.id === activeSessionId),
    [chatSessions, activeSessionId]
  );
  
  const scrollToBottom = React.useCallback(() => {
    if (scrollViewportRef.current) {
        setTimeout(() => {
            scrollViewportRef.current!.scrollTop = scrollViewportRef.current!.scrollHeight;
        }, 0);
    }
  }, []);

  React.useEffect(() => {
    scrollToBottom();
  }, [activeSession?.messages, scrollToBottom]);


  const handleSendMessage = async () => {
    if (!message.trim() || !activeSession) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: message,
    };

    setChatSessions((prevSessions) =>
      prevSessions.map((session) =>
        session.id === activeSessionId
          ? { ...session, messages: [...session.messages, userMessage] }
          : session
      )
    );
    setMessage('');
    setIsLoading(true);

    try {
      const contextDoc = contextDocuments.find(
        (doc) => String(doc.id) === selectedContextId
      );

      const documentContent = contextDoc
        ? `Content from ${contextDoc.title}`
        : 'No specific document context provided.';

      const result = await answerContextualQuestions({
        question: message,
        documentContent,
      });

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: result.answer,
      };
      
       setChatSessions((prevSessions) =>
        prevSessions.map((session) =>
          session.id === activeSessionId
            ? { ...session, messages: [...session.messages, assistantMessage] }
            : session
        )
      );

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to get a response from the assistant.',
      });
       setChatSessions((prevSessions) =>
        prevSessions.map((session) =>
            session.id === activeSessionId
            ? { ...session, messages: session.messages.slice(0, -1) }
            : session
        )
       );
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    const newSessionId = Date.now();
    const newSession: ChatSession = {
      id: newSessionId,
      name: `New Conversation`,
      messages: [],
    };
    setChatSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSessionId);
  };

  return (
     <div className="flex h-[calc(100vh-100px)] rounded-lg overflow-hidden border">
        <div
            className={cn(
            'flex flex-col border-r bg-card/80 transition-all duration-300',
            isSidebarOpen ? 'w-72' : 'w-16'
            )}
        >
            <div className="flex items-center justify-between p-4 border-b">
                <h2
                    className={cn(
                    'text-xl font-bold tracking-tight transition-opacity',
                    !isSidebarOpen && 'opacity-0 w-0'
                    )}
                >
                    Conversations
                </h2>
                <Button variant="ghost" size="icon" onClick={handleNewChat} className="flex-shrink-0">
                    <PlusCircle className="h-5 w-5" />
                </Button>
            </div>
            <ScrollArea className="flex-1">
                <div className="p-2">
                    {chatSessions.map((session) => (
                        <Button
                            key={session.id}
                            variant={activeSessionId === session.id ? 'secondary' : 'ghost'}
                            className="w-full justify-start gap-2"
                            onClick={() => setActiveSessionId(session.id)}
                        >
                            <User className="h-5 w-5 flex-shrink-0" />
                            <span className={cn('truncate', !isSidebarOpen && 'hidden')}>
                                {session.name}
                            </span>
                        </Button>
                    ))}
                </div>
            </ScrollArea>
        </div>

        <main className="flex-1 flex flex-col bg-background/50">
            <Card className="flex h-full flex-col rounded-none border-0 bg-transparent shadow-none">
                <CardHeader className="border-b">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2">
                             <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="h-8 w-8"
                            >
                                <PanelLeft className="h-5 w-5" />
                            </Button>
                            <CardTitle>{activeSession?.name}</CardTitle>
                        </div>
                        <div className="w-full max-w-xs">
                            <Select
                            value={selectedContextId}
                            onValueChange={setSelectedContextId}
                            >
                            <SelectTrigger>
                                <SelectValue placeholder="Select context..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="general">General Knowledge</SelectItem>
                                {contextDocuments.map((doc) => (
                                <SelectItem key={doc.id} value={String(doc.id)}>
                                    {doc.title}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 overflow-hidden p-0">
                    <ScrollArea className="h-full" viewportRef={scrollViewportRef}>
                        <div className="space-y-6 p-4 md:p-6">
                            {activeSession?.messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={cn(
                                'flex items-start gap-4',
                                msg.role === 'user' ? 'justify-end' : ''
                                )}
                            >
                                {msg.role === 'assistant' && (
                                <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                                    <AvatarFallback>
                                    <Bot className="h-5 w-5" />
                                    </AvatarFallback>
                                </Avatar>
                                )}
                                <div
                                className={cn(
                                    'max-w-xl',
                                    msg.role === 'user'
                                    ? 'message-user'
                                    : 'message-ai'
                                )}
                                >
                                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                                </div>
                                {msg.role === 'user' && (
                                <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground">
                                    <AvatarFallback>
                                    <User className="h-5 w-5" />
                                    </AvatarFallback>
                                </Avatar>
                                )}
                            </div>
                            ))}
                            {isLoading && (
                            <div className='flex items-start gap-4'>
                                <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                                    <AvatarFallback>
                                    <Bot className="h-5 w-5" />
                                    </AvatarFallback>
                                </Avatar>
                                <div className="max-w-xl rounded-lg p-3 bg-muted">
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                </div>
                            </div>
                            )}
                        </div>
                    </ScrollArea>
                </CardContent>
                <div className="border-t p-4">
                    <div className="relative w-full">
                    <Input
                        placeholder="Type your message..."
                        className="pr-12"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                        disabled={isLoading}
                    />
                    <Button
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={handleSendMessage}
                        disabled={isLoading || !message.trim()}
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                    </div>
                </div>
            </Card>
        </main>
     </div>
  );
}
