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
  Image as ImageIcon,
  Camera,
  Trash2,
  X,
  Paperclip,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  imageUrl?: string;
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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [assistantState, setAssistantState] = useState<AssistantState>("idle");
  const [selectedLanguage, setSelectedLanguage] = useState<"auto" | "ta" | "en" | "thanglish">("auto");
  const [voiceGender, setVoiceGender] = useState<"female" | "male">("female");
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState<string>("");

  // References
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const assistantStateRef = useRef<AssistantState>("idle");
  const [promptCategory, setPromptCategory] = useState<"all" | "crop" | "fertilizer" | "scheme" | "water" | "livestock">("all");

  const STORAGE_KEY = "agroai_assistant_chat_history";

  useEffect(() => {
    assistantStateRef.current = assistantState;
  }, [assistantState]);

  // Save chat messages to localStorage whenever they update
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
      } catch (e) {
        // quota limit guard
      }
    }
  }, [messages]);

  // Initialize Speech Recognition, Load Chat History & Load Farms
  useEffect(() => {
    loadFarms();
    loadChatHistory();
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

  const loadChatHistory = async () => {
    let localMsgs: ChatMessage[] = [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          localMsgs = parsed;
          setMessages(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to read local chat history", e);
    }

    try {
      const serverMsgs = await api.get<ChatMessage[]>("/assistant/history");
      if (Array.isArray(serverMsgs) && serverMsgs.length > 0) {
        setMessages(serverMsgs);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(serverMsgs));
        } catch {}
        return;
      }
    } catch {
      // Guest or offline
    }

    if (localMsgs.length === 0) {
      const welcomeText =
        appLanguage === "ta"
          ? "வணக்கம்! நான் உங்கள் AgroAI வேளாண் குரல் உதவியாளர். தமிழ், ஆங்கிலம், அல்லது Thanglish மொழிகளில் உங்கள் பண்ணை, பயிர்கள், நீர் தேவை, உரம் மற்றும் வேளாண் அரசு திட்டங்கள் பற்றி குரல் மூலமாகவோ தட்டச்சு செய்தோ கேட்கலாம். பயிர் இலைகளின் புகைப்படங்களையும் இணைக்கலாம்!"
          : "Hello! I am your AgroAI Agricultural Voice Assistant. You can speak or type in Tamil, English, or Thanglish to ask about crop planning, water requirements, fertilizers, and agricultural schemes. You can also attach crop leaf photos for instant diagnosis!";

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
    }
  };

  const clearChatHistory = async () => {
    stopAudioPlayback();
    setSelectedImage(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}

    try {
      await api.delete("/assistant/history");
    } catch {}

    const welcomeText =
      appLanguage === "ta"
        ? "வணக்கம்! பழைய அரட்டை அழிக்கப்பட்டது. நான் உங்கள் AgroAI வேளாண் குரல் உதவியாளர். புதிய கேள்வியை கேட்கவும் அல்லது புகைப்படத்தை பதிவேற்றவும்."
        : "Hello! Chat history cleared. I am your AgroAI Agricultural Voice Assistant. Ask a new question or attach a crop photo.";

    setMessages([
      {
        id: "welcome-" + Date.now(),
        sender: "assistant",
        text: welcomeText,
        speechText: welcomeText,
        language: appLanguage,
        sources: ["AgroAI Multilingual Agricultural Engine"],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 8 * 1024 * 1024) {
        setErrorMessage(
          appLanguage === "ta"
            ? "படத்தின் அளவு 8MB-க்கு குறைவாக இருக்க வேண்டும்."
            : "Image size must be less than 8MB."
        );
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setSelectedImage(reader.result);
          setErrorMessage(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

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

  // Scroll strictly within inner transcript container without shifting viewport or triggering outer window scrolling
  const scrollToBottom = (smooth = true) => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  };

  useEffect(() => {
    if (messages.length > 1 || assistantState === "processing") {
      scrollToBottom(true);
    }
  }, [messages, assistantState]);

  const loadFarms = async () => {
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

  // Browser Speech-to-Text Setup with Live Transcription Preview
  const setupSpeechRecognition = () => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setAssistantState("listening");
          setErrorMessage(null);
          setInterimTranscript("");
        };

        recognition.onresult = (event: any) => {
          let interim = "";
          let final = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              final += transcript;
            } else {
              interim += transcript;
            }
          }

          if (interim) {
            setInterimTranscript(interim);
          }

          if (final && final.trim()) {
            setInterimTranscript("");
            handleSendMessage(final.trim());
          }
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          setAssistantState("idle");
          setInterimTranscript("");
          if (event.error === "not-allowed") {
            setErrorMessage("Microphone access was denied. Please allow microphone permissions in your browser.");
          } else if (event.error !== "no-speech") {
            setErrorMessage(`Microphone notice: ${event.error}. You can also type your message below.`);
          }
        };

        recognition.onend = () => {
          setInterimTranscript("");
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

  // Send Message (Voice, Typed, or Image)
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if ((!text && !selectedImage) || assistantState === "processing") return;

    stopAudioPlayback();

    const currentImg = selectedImage;
    const userMsgText = text || (currentImg ? (appLanguage === "ta" ? "பயிர் இலை புகைப்படம் ஆய்வுக்காக இணைக்கப்பட்டுள்ளது" : "Uploaded crop leaf photo for agronomic inspection") : "");

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: userMsgText,
      imageUrl: currentImg || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setAssistantState("processing");
    setErrorMessage(null);

    try {
      const lastAssistantMsg = [...messages].reverse().find((m) => m.sender === "assistant" && m.detectedLanguage);
      const prevLang = lastAssistantMsg?.detectedLanguage;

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
        message: text || (currentImg ? "Please inspect this crop leaf photo, identify any disease, pathogen, or symptoms, and provide certified organic and chemical prescriptions." : ""),
        language: selectedLanguage,
        voice_preference: voiceGender,
        speaking_rate: speechRate,
        farm_id: selectedFarm?.id,
        plot_id: selectedPlot?.id,
        previous_language: prevLang,
        image_base64: currentImg || undefined,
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
      console.warn("[Assistant] Voice service connection warning:", err);
      const isTamil = selectedLanguage === "ta" || text.match(/[\u0B80-\u0BFF]/);
      const isThanglish = selectedLanguage === "thanglish" || text.toLowerCase().includes("enna") || text.toLowerCase().includes("pannalam") || text.toLowerCase().includes("soil-la");
      const errorText = isTamil
        ? "வேளாண் உதவியாளர் சேவையை இணைப்பதில் சிறிய தாமதம் ஏற்பட்டுள்ளது. உங்கள் கேள்வியை மீண்டும் கேட்கவும்."
        : isThanglish
        ? "Agricultural assistant connect aaguradhula chinna delay. Unga question-ah thirumba oru thadava kelunga."
        : "I encountered a brief connection delay with the agricultural assistant service. Please ask your question again.";

      const fallbackError: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        text: errorText,
        speechText: errorText,
        language: isTamil ? "ta" : isThanglish ? "tanglish" : "en",
        detectedLanguage: isTamil ? "ta" : isThanglish ? "tanglish" : "en",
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

  // Sample prompt chips in English, Tamil, and Thanglish covering Crops, Fertilizers, Schemes, Water, and Livestock
  const samplePrompts = [
    { label: "Crop Advisory", text: "Indha season-ku enna crop grow pannalam?", tag: "Crop", category: "crop" as const },
    { label: "நெல் ரகங்கள்", text: "குறுவை மற்றும் சம்பா பருவத்திற்கு ஏற்ற சிறந்த நெல் ரகங்கள் எவை?", tag: "Crop", category: "crop" as const },
    { label: "NPK & Fertilizer", text: "En soil-la NPK level kammiya irukku, enna pannalam?", tag: "Fertilizer", category: "fertilizer" as const },
    { label: "நெல் உரம்", text: "நெல் பயிருக்கு தழை, மணி, சாம்பல் சத்து உரம் இடும் முறை என்ன?", tag: "Fertilizer", category: "fertilizer" as const },
    { label: "Tomato Nutrition", text: "Tomato crop-ku basal and fertigation schedule sollunga", tag: "Fertilizer", category: "fertilizer" as const },
    { label: "Govt Schemes", text: "Enakku enna government subsidies and schemes kedaikkum?", tag: "Schemes", category: "scheme" as const },
    { label: "Drip Subsidy", text: "Drip irrigation 100% subsidy eppadi apply panradhu?", tag: "Schemes", category: "scheme" as const },
    { label: "PM-KISAN", text: "PM-KISAN 6000 rupees apply panna enna documents venum?", tag: "Schemes", category: "scheme" as const },
    { label: "Water Requirement", text: "En tomato crop-ku evlo water venum?", tag: "Irrigation", category: "water" as const },
    { label: "AWD பாசனம்", text: "AWD முறையில் நெல் பாசனம் எப்படி செய்வது?", tag: "Irrigation", category: "water" as const },
    { label: "Free Cow/Goat", text: "Free milch cow and goat scheme eligibility enna?", tag: "Livestock", category: "livestock" as const },
    { label: "Cattle Shed Grant", text: "MGNREGS 70000 rupees maattu kottagai subsidy details sollunga", tag: "Livestock", category: "livestock" as const },
    { label: "Pest Control", text: "Tomato leaf yellowing and curling aagudhu, enna spray pannalam?", tag: "Pest", category: "crop" as const },
  ];

  const filteredPrompts = promptCategory === "all"
    ? samplePrompts
    : samplePrompts.filter((p) => p.category === promptCategory);

  return (
    <DashboardLayout requireAuth={false}>
      <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200/80 dark:border-[var(--border)] shadow-xl overflow-hidden relative">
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
                  selectedLanguage === "auto"
                    ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-950 hover:bg-white/80 dark:hover:text-white dark:hover:bg-[#173629]"
                }`}
              >
                Auto
              </button>
              <button
                onClick={() => setSelectedLanguage("ta")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "ta"
                    ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-950 hover:bg-white/80 dark:hover:text-white dark:hover:bg-[#173629]"
                }`}
              >
                தமிழ்
              </button>
              <button
                onClick={() => setSelectedLanguage("thanglish")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "thanglish"
                    ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-950 hover:bg-white/80 dark:hover:text-white dark:hover:bg-[#173629]"
                }`}
              >
                Thanglish
              </button>
              <button
                onClick={() => setSelectedLanguage("en")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  selectedLanguage === "en"
                    ? "bg-white dark:bg-[#00F5A0] text-emerald-950 shadow-xs"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-950 hover:bg-white/80 dark:hover:text-white dark:hover:bg-[#173629]"
                }`}
              >
                English
              </button>
            </div>

            {/* Voice Gender Toggle */}
            <button
              onClick={() => setVoiceGender(voiceGender === "female" ? "male" : "female")}
              title={`Voice: ${voiceGender}`}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#173629] dark:hover:text-[#00F5A0] dark:hover:border-[#00F5A0]/50 text-slate-700 dark:text-emerald-200 text-[11px] font-medium transition-colors"
            >
              {voiceGender === "female" ? "Voice: Sarah (Neural)" : "Voice: George (Neural)"}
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
                  ? "bg-red-50 dark:bg-rose-950/50 text-red-600 dark:text-rose-400 border-red-200 dark:border-rose-800 hover:bg-red-100 dark:hover:bg-rose-900/60"
                  : "bg-white dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-300 border-slate-200 dark:border-[var(--border)] hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#173629] dark:hover:text-[#00F5A0] dark:hover:border-[#00F5A0]/50"
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Clear Chat History */}
            <button
              onClick={clearChatHistory}
              title="Clear Conversation History (அரட்டை அழிக்க)"
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 dark:hover:border-rose-800 text-slate-600 dark:text-emerald-300 text-[11px] font-medium transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Clear</span>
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

        {/* Conversation Transcript Area with dedicated inner scroll */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 space-y-4 bg-slate-50/30 dark:bg-[#0B1F17]/50 scroll-smooth overscroll-contain"
        >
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
                        {isUser ? "Farmer" : "AgroAI Voice"}
                      </span>

                      {!isUser && msg.detectedLanguage && (
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          msg.detectedLanguage === 'ta'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-[#00F5A0] border-emerald-500/30'
                            : msg.detectedLanguage === 'tanglish'
                            ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30'
                            : msg.detectedLanguage === 'mixed'
                            ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                            : 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30'
                        }`}>
                          {msg.detectedLanguage === 'ta' ? 'தமிழ்' : msg.detectedLanguage === 'tanglish' ? 'Thanglish' : msg.detectedLanguage === 'mixed' ? 'Tamil-English Mixed' : 'English'}
                        </span>
                      )}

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

                  {/* Message Image if attached */}
                  {msg.imageUrl && (
                    <div className="mb-2.5 overflow-hidden rounded-xl border border-emerald-400/30">
                      <img
                        src={msg.imageUrl}
                        alt="Crop inspection photo"
                        className="max-h-56 w-auto max-w-full rounded-lg object-cover cursor-pointer hover:opacity-95 transition-opacity"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            const w = window.open("");
                            w?.document.write(`<img src="${msg.imageUrl}" style="max-width:100%; height:auto;" />`);
                          }
                        }}
                      />
                    </div>
                  )}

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
                        className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-[#11281E] border border-emerald-200/80 dark:border-[#00F5A0]/30 text-emerald-800 dark:text-[#00F5A0] hover:bg-emerald-100 hover:text-emerald-950 dark:hover:bg-[#1E4434] dark:hover:text-white dark:hover:border-[#00F5A0]/60 transition-all font-semibold shadow-xs"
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
              <div className="flex flex-col">
                <span className="text-xs font-bold text-emerald-950 dark:text-[#00F5A0] flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-[#00F5A0] animate-pulse" />
                  {assistantState === "listening"
                    ? "Listening to your voice... (பேசுங்கள்)"
                    : "Speaking response with ElevenLabs..."}
                </span>
                {assistantState === "listening" && interimTranscript && (
                  <span className="text-[11px] text-emerald-800 dark:text-emerald-300 italic truncate max-w-xs sm:max-w-md">
                    &ldquo;{interimTranscript}&rdquo;
                  </span>
                )}
              </div>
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

        {/* Suggested Quick Prompt Chips with Category Tabs */}
        <div className="px-3 sm:px-4 py-2 bg-slate-50/80 dark:bg-[var(--surface-muted)] border-t border-slate-100 dark:border-[var(--border)] flex flex-col gap-1.5 shrink-0">
          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
            <span className="text-slate-400 dark:text-emerald-400/80 font-bold shrink-0 text-[11px] mr-1">
              {selectedLanguage === "ta" ? "வழிகாட்டுதல்:" : "Guidance:"}
            </span>
            {[
              { id: "all", label: "All Topics" },
              { id: "crop", label: "🌾 Crop Selection" },
              { id: "fertilizer", label: "🧪 NPK & Fertilizers" },
              { id: "scheme", label: "🏛️ Govt Schemes" },
              { id: "water", label: "💧 Water & AWD" },
              { id: "livestock", label: "🐄 Livestock & Shed" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setPromptCategory(cat.id as any)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap ${
                  promptCategory === cat.id
                    ? "bg-[#00F5A0] hover:bg-[#00F5A0]/90 text-slate-950 shadow-2xs font-extrabold"
                    : "bg-white dark:bg-[#11281E] text-slate-600 dark:text-emerald-200/80 border border-slate-200/80 dark:border-[#1E4434] hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#173629] dark:hover:text-[#00F5A0] dark:hover:border-[#00F5A0]/50"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Quick Prompts Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto text-[11px] no-scrollbar py-0.5">
            {filteredPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q.text)}
                className="group px-3 py-1.5 rounded-full bg-white dark:bg-[#11281E] border border-slate-200 dark:border-[#1E4434] text-slate-700 dark:text-emerald-100 hover:bg-emerald-50 hover:text-emerald-950 hover:border-emerald-300 dark:hover:bg-[#173629] dark:hover:text-[#00F5A0] dark:hover:border-[#00F5A0]/60 whitespace-nowrap transition-all flex items-center gap-1.5 shadow-2xs hover:scale-[1.02]"
              >
                <span>{q.text}</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 dark:bg-[#00F5A0]/20 text-emerald-800 dark:text-[#00F5A0] font-bold group-hover:bg-emerald-200 dark:group-hover:bg-[#00F5A0]/35 transition-colors">
                  {q.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Image Preview Chip */}
        {selectedImage && (
          <div className="px-3.5 py-2 bg-emerald-50 dark:bg-[#11281E] border-t border-emerald-200 dark:border-[#1E4434] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-emerald-500/40 shrink-0">
                <img
                  src={selectedImage}
                  alt="Upload preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-950 dark:text-[#00F5A0] truncate">
                  {appLanguage === "ta" ? "பயிர் இலை புகைப்படம் இணைக்கப்பட்டது" : "Crop leaf photo attached"}
                </p>
                <p className="text-[9px] text-slate-500 dark:text-emerald-300/70">
                  {appLanguage === "ta" ? "அனுப்பினால் AI நோய் கண்டறிந்து ஆலோசனை வழங்கும்" : "Multimodal vision analysis ready upon sending"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeSelectedImage}
              title="Remove image"
              className="p-1 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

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

          {/* Hidden File Input for Image Upload / Camera */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />

          {/* Camera / Image Attachment Trigger */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={appLanguage === "ta" ? "பயிர் இலை புகைப்படம் சேர்க்க" : "Attach crop leaf photo"}
            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center transition-all shrink-0 ${
              selectedImage
                ? "bg-emerald-50 dark:bg-[#173629] text-[#00F5A0] border-[#00F5A0]"
                : "border-slate-200 dark:border-[var(--border)] bg-slate-50/80 dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-[#00F5A0] hover:bg-emerald-50 dark:hover:bg-[#173629]"
            }`}
          >
            <Camera className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2]" />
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
                placeholder={selectedImage ? (appLanguage === "ta" ? "புகைப்படம் குறித்து ஏதேனும் குறிப்பு சேர்க்கவும் (விருப்பம்)..." : "Add note about this crop photo (optional)...") : "Ask in Tamil, English, or Thanglish (e.g. 'En tomato crop-ku evlo water venum?')..."}
                className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/50 dark:bg-[var(--surface-muted)] focus:bg-white dark:focus:bg-[var(--surface-muted)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0] text-slate-800 dark:text-emerald-50 placeholder-slate-400 dark:placeholder-emerald-200/40 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={(!inputMessage.trim() && !selectedImage) || assistantState === "processing"}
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
