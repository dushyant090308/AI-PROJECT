import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

export function useReadAloud(language: Language) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [unsupportedNotice, setUnsupportedNotice] = useState(false);

  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [isSupported]);

  const speakText = useCallback(
    (text: string) => {
      if (!isSupported) {
        setUnsupportedNotice(true);
        return;
      }
      window.speechSynthesis.cancel();
      const trimmed = text.trim();
      if (!trimmed) return;

      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, language]
  );

  const readVisiblePage = useCallback(() => {
    if (isSpeaking) {
      stop();
      return;
    }
    const mainEl = document.getElementById('main-workspace');
    const content =
      mainEl?.innerText?.replace(/\s+/g, ' ').trim() ||
      document.body.innerText.slice(0, 1200);
    speakText(content.slice(0, 1800));
  }, [isSpeaking, speakText, stop]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    isSpeaking,
    unsupportedNotice,
    dismissUnsupported: () => setUnsupportedNotice(false),
    speakText,
    readVisiblePage,
    stop,
  };
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event?: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function useVoiceCommands(
  language: Language,
  onTranscript: (transcript: string) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const Ctor = getSpeechRecognitionCtor();
  const isSupported = Boolean(Ctor);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const Recognition = getSpeechRecognitionCtor();
    if (!Recognition) return;
    if (isListening) {
      stopListening();
      return;
    }

    const recognition = new Recognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
      if (transcript) {
        setLastHeard(transcript);
        onTranscript(transcript);
      }
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }, [isListening, language, onTranscript, stopListening]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return {
    isSupported,
    isListening,
    lastHeard,
    startListening,
    stopListening,
  };
}

export function useGlobalVoiceControl(
  language: Language,
  onCommand: (transcript: string) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [errorReason, setErrorReason] = useState<'unsupported' | 'denied' | null>(
    null
  );

  const enabledRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const onCommandRef = useRef(onCommand);

  useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  const isSupported = Boolean(getSpeechRecognitionCtor());

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    enabledRef.current = false;
    clearRestartTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    setIsListening(false);
  }, [clearRestartTimer]);

  const startSession = useCallback(
    (lang: Language) => {
      const Recognition = getSpeechRecognitionCtor();
      if (!Recognition) {
        setErrorReason('unsupported');
        enabledRef.current = false;
        setIsListening(false);
        return;
      }

      clearRestartTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore prior instance stop
      }

      const recognition = new Recognition();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const transcript =
          event.results?.[lastIdx]?.[0]?.transcript?.trim() ?? '';
        if (transcript) {
          setLastTranscript(transcript);
          onCommandRef.current(transcript);
        }
      };

      recognition.onerror = (event) => {
        const errCode = event?.error;
        if (
          errCode === 'not-allowed' ||
          errCode === 'service-not-allowed' ||
          errCode === 'audio-capture'
        ) {
          setErrorReason('denied');
          enabledRef.current = false;
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (enabledRef.current) {
          restartTimerRef.current = window.setTimeout(() => {
            if (enabledRef.current) {
              startSession(lang);
            }
          }, 250);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      setErrorReason(null);
      setIsListening(true);
      try {
        recognition.start();
      } catch {
        enabledRef.current = false;
        setIsListening(false);
      }
    },
    [clearRestartTimer]
  );

  const start = useCallback(() => {
    if (!getSpeechRecognitionCtor()) {
      setErrorReason('unsupported');
      return;
    }
    enabledRef.current = true;
    startSession(language);
  }, [language, startSession]);

  const toggle = useCallback(() => {
    if (enabledRef.current) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  // Restart active voice control with updated recognition language when user switches EN/HI
  useEffect(() => {
    if (enabledRef.current) {
      startSession(language);
    }
  }, [language, startSession]);

  useEffect(() => {
    return () => {
      enabledRef.current = false;
      clearRestartTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [clearRestartTimer]);

  return {
    isSupported,
    isListening,
    lastTranscript,
    errorReason,
    start,
    stop,
    toggle,
  };
}
