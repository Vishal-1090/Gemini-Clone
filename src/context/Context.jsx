import { createContext, useState, useCallback, useRef } from "react";
import run from "../config/gemini";

export const Context = createContext();

const ContextProvider = (props) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompt, setPrevPrompt] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");
  
  const typingTimerRef = useRef([]);

  const clearTypingTimers = () => {
    typingTimerRef.current.forEach(clearTimeout);
    typingTimerRef.current = [];
  };

  const onSent = async (prompt) => {
    const currentPrompt = prompt !== undefined ? prompt : input;
    if (!currentPrompt.trim()) return;

    try {
      clearTypingTimers();
      setResultData("");
      setLoading(true);
      setShowResult(true);

      if (prompt === undefined) {
        setPrevPrompt((prev) => [...prev, input]);
      }
      setRecentPrompt(currentPrompt);

      const response = await run(currentPrompt);
      if (!response) throw new Error("Empty Response");

      let formatted = response
        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
        .replace(/\*/g, "<br/>");

      const wordsArray = formatted.split(" ");

      wordsArray.forEach((word, i) => {
        const timer = setTimeout(() => {
          setResultData((prev) => prev + word + " ");
        }, 30 * i); 
        typingTimerRef.current.push(timer);
      });

    } catch (error) {
      console.error("Gemini Error:", error);
      setResultData("System offline. Please check model configuration.");
    } finally {
      setLoading(false);
      setInput("");
    }
  };

  const newChat = () => {
    clearTypingTimers();
    setResultData("");
    setLoading(false);
    setShowResult(false);
  };

  const contextValue = {
    input, setInput, recentPrompt, prevPrompt, 
    showResult, loading, resultData, onSent, newChat,
  };

  return <Context.Provider value={contextValue}>{props.children}</Context.Provider>;
};

export default ContextProvider;