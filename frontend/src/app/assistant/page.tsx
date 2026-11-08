"use client";

import React, { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Farm, Plot, ActionPayload } from "@/lib/types";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Square,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  BookOpen,
  Sprout,
  HelpCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Languages,
  SlidersHorizontal,
  BotMessageSquare,
  User,
  Radio,
  Zap,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  speechText?: string;
  language?: string;
  detectedLanguage?: string;
  sources?: string[];
  audioBase64?: string;
  providerUsed?: string;
  modelUsed?: string;
  fallbackTriggered?: boolean;
  fallbackReason?: string;
  pendingAction?: ActionPayload;
  actionStatus?: "pending" | "confirmed" | "cancelled";
  timestamp: string;
}

type AssistantState = "idle" | "listening" | "processing" | "speaking";

export default function AssistantPage() {
  const { t, language: appLanguage } = useI18n();

  // Farm and Plot Context
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);

  // Conversation & Input
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [assistantState, setAssistantState] = useState<AssistantState>("idle");
  const [selectedLanguage, setSelectedLanguage] = useState<"auto" | "ta" | "en" | "thanglish">("auto");
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Audio References
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const assistantStateRef = useRef<AssistantState>("idle");

  useEffect(() => {
    assistantStateRef.current = assistantState;
  }, [assistantState]);

  // Initialize Speech Recognition & Load Farms
  useEffect(() => {
    loadFarms();
    setupSpeechRecognition();

    return () => {
      stopAudioPlayback();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  // Ensure page always opens from the very top on load
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (typeof document !== "undefined") {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, []);

  // Update plots when farm changes
  useEffect(() => {
    if (selectedFarm) {
      loadPlots(selectedFarm.id);
    }
  }, [selectedFarm]);

  // Scroll to bottom only when new active conversation occurs (messages.length > 1)
  useEffect(() => {
    if (messages.length > 1 || assistantState === "processing") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, assistantState]);

  const loadFarms = async () => {
    const welcomeText =
      appLanguage === "ta"
        ? "வணக்கம்! நான் உங்கள் AgroAI வேளாண் குரல் உதவியாளர். தமிழ், ஆங்கிலம், அல்லது Thanglish மொழிகளில் உங்கள் பண்ணை, பயிர்கள், நீர் தேவை, உரம் மற்றும் வேளாண் அரசு திட்டங்கள் பற்றி குரல் மூலமாகவோ தட்டச்சு செய்தோ கேட்கலாம்."
        : "Hello! I am your AgroAI Agricultural Voice Assistant. You can speak or type in Tamil, English, or Thanglish to ask about crop planning, water requirements, fertilizers, and agricultural schemes.";

    setMessages([
      {
        id: "welcome-1",
        sender: "assistant",
        text: welcomeText,
        speechText: welcomeText,
        language: appLanguage,
        sources: ["AgroAI Multilingual Agricultural Engine", "FAO-56 & ICAR-STCR Standards"],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    try {
      const data = await api.get<Farm[]>("/farms");
      setFarms(data);
      if (data && data.length > 0) {
        setSelectedFarm(data[0]);
      }
    } catch {
      // Guest visitor - proceed without personalized farm hydration
    }
  };

  const loadPlots = async (farmId: number) => {
    try {
      const data = await api.get<Plot[]>(`/farms/${farmId}/plots`);
      setPlots(data);
      if (data.length > 0) setSelectedPlot(data[0]);
      else setSelectedPlot(null);
    } catch (err) {
      console.error("Failed to load plots", err);
    }
  };

  // Browser Speech-to-Text Setup
  const setupSpeechRecognition = () => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setAssistantState("listening");
          setErrorMessage(null);
        };

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            handleSendMessage(transcript);
          }
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          setAssistantState("idle");
          if (event.error === "not-allowed") {
            setErrorMessage("Microphone access was denied. Please allow microphone permissions in your browser.");
          } else if (event.error !== "no-speech") {
            setErrorMessage(`Microphone notice: ${event.error}. You can also type your message below.`);
          }
        };

        recognition.onend = () => {
          if (assistantStateRef.current === "listening") {
            setAssistantState("idle");
          }
        };

        recognitionRef.current = recognition;
      }
    }
  };

  // Toggle Microphone Listening
  const toggleListening = () => {
    if (assistantState === "listening") {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setAssistantState("idle");
      return;
    }

    // Stop current audio if playing
    stopAudioPlayback();

    if (!recognitionRef.current) {
      setErrorMessage("Speech recognition is not natively supported in this browser. Please use Chrome, Edge, or type your query below.");
      return;
    }

    try {
      // Set recognition language hint based on selection
      if (selectedLanguage === "ta") {
        recognitionRef.current.lang = "ta-IN";
      } else if (selectedLanguage === "en") {
        recognitionRef.current.lang = "en-IN";
      } else {
        // Auto / Thanglish: use Indian English or Tamil locale
        recognitionRef.current.lang = appLanguage === "ta" ? "ta-IN" : "en-IN";
      }
      recognitionRef.current.start();
    } catch (err: any) {
      console.error("Recognition start error", err);
      setAssistantState("idle");
    }
  };

  // Stop Audio Playback / Interrupt
  const stopAudioPlayback = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      currentAudioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (assistantState === "speaking") {
      setAssistantState("idle");
    }
  };

  // Play Spoken Audio
  const playAudio = (audioBase64?: string, speechText?: string, lang?: string) => {
    if (isMuted) return;
    stopAudioPlayback();

    // 1. If backend Neural TTS audio is provided, play it
    if (audioBase64) {
      try {
        const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
        audio.playbackRate = speechRate;
        currentAudioRef.current = audio;

        audio.onplay = () => setAssistantState("speaking");
        audio.onended = () => {
          setAssistantState("idle");
          currentAudioRef.current = null;
        };
        audio.onerror = () => {
          currentAudioRef.current = null;
          fallbackSpeechSynthesis(speechText, lang);
        };

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn("Autoplay was blocked or audio failed, triggering Web Speech fallback", err);
            fallbackSpeechSynthesis(speechText, lang);
          });
        }
        return;
      } catch (err) {
        console.warn("Audio playback error, using fallback", err);
      }
    }

    // 2. Client-side Web Speech Synthesis fallback
    fallbackSpeechSynthesis(speechText, lang);
  };

  const fallbackSpeechSynthesis = (text?: string, lang?: string) => {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) {
      setAssistantState("idle");
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      const targetLang = lang === "ta" ? "ta-IN" : "en-IN";
      utterance.lang = targetLang;

      // Select matching voice for Tamil or Indian English
      const voices = window.speechSynthesis.getVoices();
      if (lang === "ta") {
        const taVoice = voices.find(
          (v) => v.lang.startsWith("ta") || v.name.toLowerCase().includes("tamil")
        );
        if (taVoice) utterance.voice = taVoice;
      } else {
        const inVoice = voices.find(
          (v) => v.lang.startsWith("en-IN") || v.name.toLowerCase().includes("india")
        );
        if (inVoice) utterance.voice = inVoice;
      }

      utterance.onstart = () => setAssistantState("speaking");
      utterance.onend = () => setAssistantState("idle");
      utterance.onerror = () => setAssistantState("idle");

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setAssistantState("idle");
    }
  };

  // Send Message (Voice or Typed)
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || assistantState === "processing") return;

    stopAudioPlayback();

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setAssistantState("processing");
    setErrorMessage(null);

    try {
      const resp = await api.post<{
        answer: string;
        speech_text: string;
        detected_language: string;
        language: string;
        sources: string[];
        provider_used?: string;
        model_used?: string;
        fallback_triggered?: boolean;
        fallback_reason?: string;
        pending_action?: ActionPayload;
        audio_base64?: string;
      }>("/assistant/chat", {
        message: text,
        language: selectedLanguage,
        voice_preference: voiceGender,
        speaking_rate: speechRate,
        farm_id: selectedFarm?.id,
        plot_id: selectedPlot?.id,
      });

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        text: resp.answer,
        speechText: resp.speech_text,
        language: resp.language,
        detectedLanguage: resp.detected_language,
        sources: resp.sources,
        providerUsed: resp.provider_used,
        modelUsed: resp.model_used,
        fallbackTriggered: resp.fallback_triggered,
        fallbackReason: resp.fallback_reason,
        audioBase64: resp.audio_base64,
        pendingAction: resp.pending_action,
        actionStatus: resp.pending_action ? "pending" : undefined,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Automatically play speech response
      if (!isMuted) {
        playAudio(resp.audio_base64, resp.speech_text, resp.language);
      } else {
        setAssistantState("idle");
      }
    } catch (err: any) {
      console.error("Chat error", err);
      const fallbackError: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        text: "I encountered an error connecting to the agricultural assistant service. Please check your network and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackError]);
      setAssistantState("idle");
    }
  };

  // Confirm or Cancel Safe Voice Action
  const handleActionDecision = async (messageId: string, token: string, confirmed: boolean) => {
    try {
      const resp = await api.post<{
        success: boolean;
        message: string;
        action_type: string;
      }>("/assistant/actions/confirm", {
        confirmation_token: token,
        confirmed,
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                actionStatus: confirmed ? "confirmed" : "cancelled",
                text: `${m.text}\n\n${confirmed ? "✓ " : "✗ "}${resp.message}`,
              }
            : m
        )
      );

      if (confirmed && !isMuted) {
        playAudio(undefined, resp.message, "ta");
      }
    } catch (err) {
      console.error("Action confirmation failed", err);
    }
  };

  // Sample prompt chips in English, Tamil, and Thanglish
  const samplePrompts = [
    { label: "Water requirement", text: "En tomato crop-ku evlo water venum?", tag: "Thanglish" },
    { label: "NPK Deficit", text: "En soil-la NPK level kammiya irukku, enna pannalam?", tag: "Thanglish" },
    { label: "Weather Check", text: "Tomorrow rain varuma? Irrigation postpone pannalama?", tag: "Thanglish" },
    { label: "Today's Work", text: "En farm-ku innikku enna velai irukku?", tag: "Thanglish" },
    { label: "Record Expense", text: "Indha 500 rupees fertilizer expense record pannu", tag: "Thanglish" },
    { label: "மண் பரிசோதனை", text: "மண் பரிசோதனை முடிவுகளை விளக்குங்கள்", tag: "தமிழ்" },
    { label: "Drip Schedule", text: "How do I optimize drip irrigation for my crops?", tag: "English" },
  ];

  return (
    <DashboardLayout requireAuth={false}>
      <div className="flex flex-col flex-1 h-[calc(100dvh-11rem)] md:h-full min-h-0 bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200/80 dark:border-[var(--border)] shadow-xl overflow-hidden relative">
        {/* Top Header Bar */}
        <div className="px-3 sm:px-4 py-2.5 sm:py-3 border-b border-slate-100 dark:border-[var(--border)] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 bg-gradient-to-r from-emerald-50/50 via-white to-slate-50 dark:from-[#11281E] dark:via-[#173629] dark:to-[#0B1F17] shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#00F5A0] to-[#16A34A] text-slate-950 flex items-center justify-center shadow-[0_0_15px_rgba(0,245,160,0.3)] shrink-0">
              <BotMessageSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black text-slate-900 dark:text-white tracking-tight">
                  AgroAI Voice Agronomist
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-[#00F5A0]/10 text-emerald-800 dark:text-[#00F5A0] border border-emerald-300 dark:border-[#00F5A0]/30 items-center gap-1 shadow-2xs">
                  <ShieldCheck className="w-3 h-3 text-[#00F5A0]" /> FAO-56 & STCR Grounded
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-emerald-100/70 truncate max-w-xs sm:max-w-none">
                Tamil, English & Thanglish conversational voice intelligence with farm context.
              </p>
            </div>
          </div>

          {/* Context Selectors & Voice Options */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Farm Selector */}
            {farms.length > 0 && (
              <select
                value={selectedFarm?.id || ""}
                onChange={(e) => {
                  const f = farms.find((farm) => farm.id === parseInt(e.target.value));
                  if (f) setSelectedFarm(f);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 font-medium text-xs focus:ring-2 focus:ring-[#00F5A0]"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    Farm: {f.name} ({f.total_area} {f.area_unit})
                  </option>
                ))}
              </select>
            )}

            {/* Plot Selector */}
            {plots.length > 0 && (
              <select
                value={selectedPlot?.id || ""}
                onChange={(e) => {
                  const p = plots.find((plot) => plot.id === parseInt(e.target.value));
                  if (p) setSelectedPlot(p);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 font-medium text-xs focus:ring-2 focus:ring-[#00F5A0]"
              >
                {plots.map((p) => (
                  <option key={p.id} value={p.id}>
                    Plot: {p.name} {p.current_crop ? `(${p.current_crop})` : ""}
                  </option>
                ))}
              </select>
            )}

            {/* Language Preference */}
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] p-0.5">
              <button
                onClick={() => setSelectedLanguage("auto")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "auto" ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs" : "text-slate-600 dark:text-emerald-200/70"
                }`}
              >
                Auto
              </button>
              <button
                onClick={() => setSelectedLanguage("ta")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "ta" ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs" : "text-slate-600 dark:text-emerald-200/70"
                }`}
              >
                தமிழ்
              </button>
              <button
                onClick={() => setSelectedLanguage("thanglish")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "thanglish" ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs" : "text-slate-600 dark:text-emerald-200/70"
                }`}
              >
                Thanglish
              </button>
              <button
                onClick={() => setSelectedLanguage("en")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "en" ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs" : "text-slate-600 dark:text-emerald-200/70"
                }`}
              >
                English
              </button>
            </div>

            {/* Voice Gender Toggle */}
            <button
              onClick={() => setVoiceGender(voiceGender === "female" ? "male" : "female")}
              title={`Voice: ${voiceGender}`}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] hover:bg-slate-50 dark:hover:bg-[var(--surface)] text-slate-700 dark:text-emerald-200 text-[11px] font-medium transition-colors"
            >
              {voiceGender === "female" ? "Voice: Pallavi" : "Voice: Valluvar"}
            </button>

            {/* Mute Toggle */}
            <button
              onClick={() => {
                if (!isMuted) stopAudioPlayback();
                setIsMuted(!isMuted);
              }}
              title={isMuted ? "Unmute Spoken Responses" : "Mute Spoken Responses"}
              className={`p-1.5 rounded-xl border transition-colors ${
                isMuted
                  ? "bg-red-50 dark:bg-rose-950/50 text-red-600 dark:text-rose-400 border-red-200 dark:border-rose-800"
                  : "bg-white dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-300 border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface)]"
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 font-bold ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* Conversation Transcript Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/30 dark:bg-[#0B1F17]/50">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isUser ? "ml-auto justify-end" : ""}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00F5A0] to-[#16A34A] text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(0,245,160,0.3)] mt-1 font-bold">
                    <BotMessageSquare className="w-4 h-4 stroke-[2.5]" />
                  </div>
                )}

                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed max-w-xl shadow-md ${
                    isUser
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-tr-xs"
                      : "bg-white dark:bg-[var(--surface)] border border-slate-200/90 dark:border-[var(--border)] dark:border-l-4 dark:border-l-[#00F5A0] text-slate-900 dark:text-emerald-50 rounded-tl-xs"
                  }`}
                >
                  {/* Language & Timestamp Badge */}
                  <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-100 dark:border-[var(--border)] text-[10px]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={isUser ? "text-emerald-100 font-semibold" : "text-emerald-600 dark:text-[#00F5A0] font-bold uppercase tracking-wider"}>
                        {isUser ? "Farmer" : `AgroAI • ${msg.language || "ta"}`}
                      </span>

                      {!isUser && msg.modelUsed && (
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-semibold border ${
                            msg.fallbackTriggered
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                              : "bg-emerald-500/10 text-emerald-700 dark:text-[#00F5A0] border-emerald-500/20"
                          }`}
                          title={msg.fallbackReason || "Active inference engine"}
                        >
                          {msg.fallbackTriggered ? `⚡ Offline: ${msg.modelUsed}` : `☁️ ${msg.modelUsed}`}
                        </span>
                      )}
                    </div>
                    <span className={isUser ? "text-emerald-200" : "text-slate-400 dark:text-emerald-200/50"}>
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Message Text */}
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Pending Action Card */}
                  {msg.pendingAction && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-emerald-200 dark:border-[#00F5A0]/30 shadow-xs text-slate-800 dark:text-emerald-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs text-emerald-950 dark:text-[#00F5A0] flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-[#00F5A0]" />
                          {msg.pendingAction.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                          {msg.actionStatus === "confirmed" ? "Completed" : msg.actionStatus === "cancelled" ? "Cancelled" : "Pending Approval"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-emerald-200/80 mb-2.5">
                        {msg.pendingAction.description}
                      </p>

                      {msg.actionStatus === "pending" && msg.pendingAction.confirmation_token && (
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-200 dark:border-[var(--border)]">
                          <button
                            onClick={() =>
                              handleActionDecision(
                                msg.id,
                                msg.pendingAction!.confirmation_token!,
                                true
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#00F5A0] hover:bg-[#00F5A0]/90 text-slate-950 text-[11px] font-bold flex items-center gap-1 transition-all shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirm & Save (உறுதிசெய்)
                          </button>
                          <button
                            onClick={() =>
                              handleActionDecision(
                                msg.id,
                                msg.pendingAction!.confirmation_token!,
                                false
                              )
                            }
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[var(--border)] hover:bg-slate-100 dark:hover:bg-[var(--surface)] text-slate-700 dark:text-emerald-200 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5 text-slate-500 dark:text-rose-400" />
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sources Reference */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-[var(--border)] flex items-center gap-1.5 text-[10px] text-emerald-800 dark:text-[#22D3EE] font-semibold">
                      <BookOpen className="w-3 h-3 text-[#22D3EE] shrink-0" />
                      <span>{msg.sources.join(" • ")}</span>
                    </div>
                  )}

                  {/* Audio Replay & Controls */}
                  {!isUser && (
                    <div className="mt-2.5 pt-1.5 flex items-center justify-end gap-2 text-[11px]">
                      <button
                        onClick={() => playAudio(msg.audioBase64, msg.speechText || msg.text, msg.language)}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-[var(--surface-muted)] border border-emerald-200/80 dark:border-[#00F5A0]/30 text-emerald-800 dark:text-[#00F5A0] hover:bg-emerald-100 dark:hover:bg-[var(--surface)] transition-all font-semibold shadow-xs"
                        title="Listen to Voice Response"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00F5A0]" />
                        <span>{msg.language === "ta" ? "குரல் கேட்க (Listen)" : "Listen Voice"}</span>
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Assistant Processing State */}
          {assistantState === "processing" && (
            <div className="flex gap-3 max-w-md">
              <div className="w-8 h-8 rounded-xl bg-[#00F5A0] text-slate-950 flex items-center justify-center shrink-0 animate-pulse font-bold">
                <BotMessageSquare className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[#00F5A0]/40 text-xs text-slate-600 dark:text-emerald-200 shadow-md flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-bounce delay-150" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-bounce delay-300" />
                </div>
                <span>Analyzing agronomic science & calculating recommendations...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic Voice Waveform & Visualizer Status Bar */}
        {(assistantState === "listening" || assistantState === "speaking") && (
          <div className="px-6 py-2.5 bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 dark:from-[#11281E] dark:via-[#173629] dark:to-[#11281E] border-t border-emerald-100 dark:border-[#00F5A0]/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              {/* Sound Wave Bars */}
              <div className="flex items-center gap-1 h-6">
                <span className="w-1 bg-[#00F5A0] rounded-full animate-wave-bar" style={{ animationDelay: "0ms" }} />
                <span className="w-1 bg-[#00F5A0] rounded-full animate-wave-bar" style={{ animationDelay: "150ms" }} />
                <span className="w-1 bg-[#00F5A0] rounded-full animate-wave-bar" style={{ animationDelay: "300ms" }} />
                <span className="w-1 bg-[#00F5A0] rounded-full animate-wave-bar" style={{ animationDelay: "450ms" }} />
                <span className="w-1 bg-[#00F5A0] rounded-full animate-wave-bar" style={{ animationDelay: "200ms" }} />
              </div>
              <span className="text-xs font-bold text-emerald-950 dark:text-[#00F5A0] flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-[#00F5A0] animate-pulse" />
                {assistantState === "listening"
                  ? "Listening to your voice... (பேசுங்கள்)"
                  : "Speaking response... (பேசுகிறது)"}
              </span>
            </div>

            <button
              onClick={assistantState === "listening" ? toggleListening : stopAudioPlayback}
              className="px-3 py-1 rounded-xl bg-red-100 dark:bg-rose-950/60 hover:bg-red-200 dark:hover:bg-rose-900/60 text-red-800 dark:text-rose-300 text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>{assistantState === "listening" ? "Stop Listening" : "Interrupt Speech"}</span>
            </button>
          </div>
        )}

        {/* Suggested Quick Prompt Chips */}
        <div className="px-3 sm:px-4 py-2.5 bg-slate-50/70 dark:bg-[var(--surface-muted)] border-t border-slate-100 dark:border-[var(--border)] flex items-center gap-2 overflow-x-auto text-[11px] shrink-0 no-scrollbar">
          <span className="text-slate-400 dark:text-emerald-400/80 font-bold shrink-0">Try asking:</span>
          {samplePrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q.text)}
              className="px-3 py-1.5 rounded-full bg-white dark:bg-[var(--surface)] hover:bg-emerald-50 dark:hover:border-[#00F5A0] text-slate-700 dark:text-emerald-100 border border-slate-200 dark:border-[var(--border)] whitespace-nowrap transition-all flex items-center gap-1.5 shadow-2xs hover:scale-[1.02]"
            >
              <span>{q.text}</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 dark:bg-[#00F5A0]/20 text-emerald-800 dark:text-[#00F5A0] font-bold">
                {q.tag}
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Interaction & Input Bar */}
        <div className="p-2.5 sm:p-4 bg-white dark:bg-[var(--surface)] border-t border-slate-200/80 dark:border-[var(--border)] flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Main Pulsing Microphone Orb */}
          <button
            type="button"
            onClick={toggleListening}
            title={assistantState === "listening" ? "Stop listening" : "Click to speak in Tamil / English / Thanglish"}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
              assistantState === "listening"
                ? "bg-red-600 text-white animate-pulse-ring shadow-lg shadow-red-500/40"
                : assistantState === "speaking"
                ? "bg-amber-600 text-white shadow-md shadow-amber-500/20"
                : "bg-gradient-to-br from-[#00F5A0] to-[#16A34A] text-slate-950 hover:scale-105 shadow-[0_0_20px_rgba(0,245,160,0.35)]"
            }`}
          >
            {assistantState === "listening" ? (
              <MicOff className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
            ) : assistantState === "speaking" ? (
              <Square className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            ) : (
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            )}
          </button>

          {/* Text Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex-1 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask in Tamil, English, or Thanglish (e.g. 'En tomato crop-ku evlo water venum?')..."
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/50 dark:bg-[var(--surface-muted)] focus:bg-white dark:focus:bg-[var(--surface-muted)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0] text-slate-800 dark:text-emerald-50 placeholder-slate-400 dark:placeholder-emerald-200/40 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={!inputMessage.trim() || assistantState === "processing"}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] hover:opacity-90 text-slate-950 font-bold text-xs shadow-md shadow-[#00F5A0]/20 disabled:opacity-40 transition-all flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
