import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Mainlayout from "@/layout/Mainlayout";
import { Bot, ExternalLink, Send, Loader2 } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

type SOResult = {
  id: number;
  title: string;
  answers: number;
  score: number;
  tags: string[];
  views: number;
  link: string;
  author: string;
};

type Message = {
  role: "ai" | "user";
  text: string;
  results?: SOResult[];
  isLoading?: boolean;
};

const AIAssistPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Hi! I'm your Stack Overflow AI Assistant. Ask me anything — I'll search real StackOverflow questions and show you the most relevant results!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const query = input.trim();
    if (!query || loading) return;

    // Add user message
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    setLoading(true);

    // Add AI loading placeholder
    setMessages((prev) => [
      ...prev,
      { role: "ai", text: "", isLoading: true },
    ]);

    try {
      const response = await axios.get(`${BACKEND_URL}/stackoverflow/search`, {
        params: { q: query, limit: 5 },
      });

      const results: SOResult[] = response.data?.data || [];

      setMessages((prev) => {
        const updated = [...prev];
        // Replace last loading message
        updated[updated.length - 1] = {
          role: "ai",
          text:
            results.length > 0
              ? `I found ${results.length} related StackOverflow question${results.length > 1 ? "s" : ""} for "${query}". Click any link to read the full thread:`
              : `I couldn't find any matching StackOverflow questions for "${query}". Try rephrasing with more specific keywords (e.g., language or framework name).`,
          results: results.length > 0 ? results : undefined,
        };
        return updated;
      });
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "ai",
          text: "⚠️ Failed to reach the StackOverflow API. Please make sure the backend server is running and try again.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Mainlayout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-100px)] flex flex-col p-4">
        <div className="mb-4 text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2 text-gray-900 dark:text-white">
            <Bot className="w-8 h-8 text-orange-500" />
            AI Assist{" "}
            <span className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
              Labs
            </span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Powered by StackOverflow API — searches real questions for you.
          </p>
        </div>

        <Card className="flex-grow flex flex-col overflow-hidden border shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <CardContent className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : "bg-white dark:bg-gray-800 border dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.isLoading ? (
                    <div className="flex items-center gap-2 text-gray-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Searching StackOverflow...
                    </div>
                  ) : (
                    <>
                      <p>{msg.text}</p>
                      {msg.results && msg.results.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {msg.results.map((r) => (
                            <a
                              key={r.id}
                              href={r.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex flex-col gap-1 p-2 rounded-md border border-gray-100 dark:border-gray-700 hover:bg-orange-50 dark:hover:bg-gray-700 transition-colors"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-medium text-blue-600 dark:text-blue-400 hover:underline leading-snug">
                                  {r.title}
                                </span>
                                <ExternalLink className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {r.tags.slice(0, 4).map((tag) => (
                                  <span
                                    key={tag}
                                    className="text-xs bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <div className="flex gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                <span>⬆ {r.score} votes</span>
                                <span>💬 {r.answers} answers</span>
                                <span>👁 {r.views?.toLocaleString()} views</span>
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </CardContent>

          <div className="p-4 bg-white dark:bg-gray-800 border-t dark:border-gray-700">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me about any coding issue..."
                className="flex-grow"
                disabled={loading}
              />
              <Button
                type="submit"
                size="icon"
                className="bg-orange-500 hover:bg-orange-600"
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </Mainlayout>
  );
};

export default AIAssistPage;
