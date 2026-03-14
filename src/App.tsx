import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import GlobalStyles from "./components/common/GlobalStyles";
import RegisterScreen from "./components/security/RegisterScreen";
import PinPad from "./components/security/PinPad";

import OnboardingScreen from "./screens/OnboardingScreen";
import HomeScreen from "./screens/HomeScreen";
import MoodScreen from "./screens/MoodScreen";
import WriteScreen from "./screens/WriteScreen";
import DrawScreen from "./screens/DrawScreen";
import ArchiveScreen from "./screens/ArchiveScreen";
import EntryDetailScreen from "./screens/EntryDetailScreen";
import SettingsScreen from "./screens/SettingsScreen";

import { MODES } from "./data/modes";
import { MOODS, MOOD_MESSAGE } from "./data/moods";
import type { ThemeKey } from "./data/themes";

import { hashPin, deriveKey, encryptStore, decryptStore } from "./security/crypto";
import { useCanvas } from "./hooks/useCanvas";
import type { Step } from "./engine/questionEngine";

const AUTO_LOCK_MS = 5 * 60 * 1000;

type AppState = "boot" | "setup-name" | "setup-pin" | "confirm-pin" | "locked" | "unlocked";

type Screen =
  | "onboarding"
  | "home"
  | "mood"
  | "write"
  | "draw"
  | "archive"
  | "view-entry"
  | "settings";

type PendingQuestion = {
  question: string;
  type: string;
};

type ModeKey = "child" | "tween" | "open";

type MoodItem = {
  emoji: string;
  label: string;
};

type Entry = {
  id: string;
  date: string;
  mood?: string;
  mode: ModeKey;
  text: string;
  drawing?: string | null;
  entities: string[];
  patterns: string[];
  createdAt: string;
  steps?: Step[];
};

type EncryptedPayload = {
  modeKey: ModeKey | null;
  entries: Entry[];
  streakDates: Record<string, boolean>;
};

const getTodayISO = () => new Date().toISOString().split("T")[0];

function calculateStreak(streakDates: Record<string, boolean>) {
  if (!streakDates || Object.keys(streakDates).length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayISO = getTodayISO();
  const startFromYesterday = !streakDates[todayISO];

  for (let i = startFromYesterday ? 1 : 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split("T")[0];

    if (streakDates[iso]) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  return streak;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>("boot");
  const [screen, setScreen] = useState<Screen>("onboarding");

  const [pinError, setPinError] = useState<string | null>(null);
  const [tempPin, setTempPin] = useState("");
  const [userName, setUserName] = useState("");

  const [modeKey, setModeKey] = useState<ModeKey | null>(null);
  const [themeKey, setThemeKey] = useState<ThemeKey>("dream");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [streakDates, setStreakDates] = useState<Record<string, boolean>>({});
  const [viewingEntry, setViewingEntry] = useState<Entry | null>(null);

  const [selectedMood, setSelectedMood] = useState<MoodItem | null>(null);
  const [entryText, setEntryText] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentQ, setCurrentQ] = useState<PendingQuestion | null>(null);
  const [currentAns, setCurrentAns] = useState("");
  const [showTyping, setShowTyping] = useState(false);

  const cryptoKeyRef = useRef<CryptoKey | null>(null);
  const lockTimer = useRef<number | null>(null);

  const canvas = useCanvas(screen === "draw");

  const mode = useMemo(() => (modeKey ? MODES[modeKey] : null), [modeKey]);
  const accentColor = mode?.color ?? "#4a6fa5";
  const streak = useMemo(() => calculateStreak(streakDates), [streakDates]);

  const postItClass = modeKey ?? "child";
  const postItLabel =
    modeKey === "child"
      ? "💡 Ein kleiner Gedanke"
      : modeKey === "tween"
      ? "🔍 Schau genauer hin"
      : "🌀 Denk tiefer";

  const isDone = !currentQ && steps.length > 0 && !showTyping;

  const resetLockTimer = useCallback(() => {
    const pinHash = localStorage.getItem("diary-pin-hash");
    if (!pinHash || pinHash === "SKIPPED") return;

    if (lockTimer.current) {
      window.clearTimeout(lockTimer.current);
    }

    lockTimer.current = window.setTimeout(() => {
      cryptoKeyRef.current = null;
      setAppState("locked");
    }, AUTO_LOCK_MS);
  }, []);

  useEffect(() => {
    const events: Array<keyof WindowEventMap> = ["mousemove", "keydown", "touchstart", "click"];

    events.forEach((eventName) => {
      window.addEventListener(eventName, resetLockTimer, { passive: true });
    });

    return () => {
      events.forEach((eventName) => {
        window.removeEventListener(eventName, resetLockTimer);
      });

      if (lockTimer.current) {
        window.clearTimeout(lockTimer.current);
      }
    };
  }, [resetLockTimer]);

  useEffect(() => {
    const storedName = localStorage.getItem("diary-username");
    if (storedName !== null) {
      setUserName(storedName);
    }

    const nameSet = localStorage.getItem("diary-name-set");
    const pinHash = localStorage.getItem("diary-pin-hash");

    if (!nameSet) {
      setAppState("setup-name");
      return;
    }

    if (!pinHash) {
      setAppState("setup-pin");
      return;
    }

    if (pinHash === "SKIPPED") {
      setAppState("unlocked");
      setScreen("onboarding");
      return;
    }

    setAppState("locked");
  }, []);

  const loadData = useCallback(async (key: CryptoKey) => {
    const stored = localStorage.getItem("diary-encrypted-store");

    if (!stored) {
      setModeKey(null);
      setEntries([]);
      setStreakDates({});
      setScreen("onboarding");
      return;
    }

    try {
      const data = (await decryptStore(stored, key)) as EncryptedPayload;
      setModeKey(data.modeKey ?? null);
      setEntries(data.entries ?? []);
      setStreakDates(data.streakDates ?? {});
      setScreen(data.modeKey ? "home" : "onboarding");
    } catch {
      setPinError("Falscher PIN – bitte nochmal versuchen.");
    }
  }, []);

  const persistData = useCallback(
    async (
      newEntries?: Entry[],
      newStreakDates?: Record<string, boolean>,
      newModeKey?: ModeKey | null
    ) => {
      if (!cryptoKeyRef.current) return;

      const payload: EncryptedPayload = {
        modeKey: newModeKey ?? modeKey ?? null,
        entries: newEntries ?? entries,
        streakDates: newStreakDates ?? streakDates,
      };

      const encrypted = await encryptStore(payload, cryptoKeyRef.current);
      localStorage.setItem("diary-encrypted-store", encrypted);
    },
    [entries, modeKey, streakDates]
  );

  const handleSaveName = (name: string) => {
    setUserName(name);
    localStorage.setItem("diary-username", name);
    localStorage.setItem("diary-name-set", "1");
    setAppState("setup-pin");
  };

  const handleSkipName = () => {
    localStorage.setItem("diary-name-set", "1");
    setAppState("setup-pin");
  };

  const handleSetPin = (pin: string) => {
    setTempPin(pin);
    setPinError(null);
    setAppState("confirm-pin");
  };

  const handleConfirmPin = async (pin: string) => {
    if (pin !== tempPin) {
      setPinError("Die PINs stimmen nicht überein.");
      setAppState("confirm-pin");
      return;
    }

    const hash = await hashPin(pin);
    localStorage.setItem("diary-pin-hash", hash);

    const key = await deriveKey(pin);
    cryptoKeyRef.current = key;

    setTempPin("");
    setPinError(null);

    await loadData(key);
    setAppState("unlocked");
    resetLockTimer();
  };

  const handleSkipPin = () => {
    localStorage.setItem("diary-pin-hash", "SKIPPED");
    setAppState("unlocked");
    setScreen("onboarding");
  };

  const handleUnlock = async (pin: string) => {
    setPinError(null);

    const storedHash = localStorage.getItem("diary-pin-hash");
    if (storedHash === "SKIPPED") {
      setAppState("unlocked");
      return;
    }

    const inputHash = await hashPin(pin);
    if (inputHash !== storedHash) {
      setPinError("Falscher PIN – bitte nochmal versuchen.");
      return;
    }

    const key = await deriveKey(pin);
    cryptoKeyRef.current = key;

    await loadData(key);
    setAppState("unlocked");
    resetLockTimer();
  };

  const selectMode = async (key: ModeKey) => {
    setModeKey(key);
    setScreen("home");
    await persistData(entries, streakDates, key);
  };

  const handleMoodSelect = (mood: MoodItem) => {
    setSelectedMood(mood);
    setEntryText("");
    setSteps([]);
    setCurrentQ(null);
    setCurrentAns("");
    setShowTyping(false);
    setScreen("write");
  };

  const handleStartReflection = () => {
    if (!entryText.trim()) return;
    if (!modeKey || !mode || !selectedMood) return;
    if (entryText.trim().length < mode.minChars) return;

    setShowTyping(true);

    window.setTimeout(() => {
      const baseQuestion =
        selectedMood.emoji === "😄"
          ? `Was war heute das Schönste${userName ? ", " + userName : ""}?`
          : selectedMood.emoji === "😢"
          ? "Was hat dich traurig gemacht?"
          : selectedMood.emoji === "😠"
          ? "Was hat deine Wut ausgelöst?"
          : selectedMood.emoji === "😐"
          ? "Was beschäftigt dich daran am meisten?"
          : "Was genau ist passiert?";

      setCurrentQ({
        question: baseQuestion,
        type: "clarify",
      });
      setCurrentAns("");
      setShowTyping(false);
    }, 500);
  };

  const handleSubmitAnswer = () => {
    if (!currentQ || !currentAns.trim() || !mode) return;

    const newSteps: Step[] = [
      ...steps,
      {
        question: currentQ.question,
        type: currentQ.type,
        answer: currentAns.trim(),
      },
    ];

    setSteps(newSteps);
    setCurrentAns("");

    if (newSteps.length >= mode.maxQuestions) {
      setCurrentQ(null);
      return;
    }

    setShowTyping(true);

    window.setTimeout(() => {
      const nextQuestion =
        newSteps.length === 1
          ? "Wie hat sich das für dich angefühlt?"
          : newSteps.length === 2
          ? "Was hättest du in diesem Moment gebraucht?"
          : newSteps.length === 3
          ? "Was nimmst du aus dieser Situation mit?"
          : "Was möchtest du dazu noch festhalten?";

      const nextType =
        newSteps.length === 1
          ? "feeling"
          : newSteps.length === 2
          ? "supportNeed"
          : "close";

      setCurrentQ({
        question: nextQuestion,
        type: nextType,
      });
      setShowTyping(false);
    }, 450);
  };

  const saveEntry = async () => {
    if (!entryText.trim() || !modeKey) return;

    const today = getTodayISO();

    const newEntry: Entry = {
      id: crypto.randomUUID(),
      date: today,
      mood: selectedMood?.emoji,
      mode: modeKey,
      text: entryText.trim(),
      drawing: null,
      entities: [],
      patterns: [],
      createdAt: new Date().toISOString(),
      steps,
    };

    const newEntries = [newEntry, ...entries];
    const newDates = { ...streakDates, [today]: true };

    setEntries(newEntries);
    setStreakDates(newDates);

    await persistData(newEntries, newDates, modeKey);

    setSelectedMood(null);
    setEntryText("");
    setSteps([]);
    setCurrentQ(null);
    setCurrentAns("");
    setScreen("home");
  };

  const saveDrawing = async () => {
    if (!modeKey) return;

    const imageData = canvas.getImageData();
    if (!imageData) return;

    const today = getTodayISO();
    const existingIndex = entries.findIndex((entry) => entry.date === today);

    let newEntries: Entry[];

    if (existingIndex !== -1) {
      newEntries = [...entries];
      newEntries[existingIndex] = {
        ...newEntries[existingIndex],
        drawing: imageData,
      };
    } else {
      newEntries = [
        {
          id: crypto.randomUUID(),
          date: today,
          mood: undefined,
          mode: modeKey,
          text: "🖍️ Ich habe heute etwas gemalt.",
          drawing: imageData,
          entities: [],
          patterns: [],
          createdAt: new Date().toISOString(),
          steps: [],
        },
        ...entries,
      ];
    }

    const newDates = { ...streakDates, [today]: true };

    setEntries(newEntries);
    setStreakDates(newDates);

    await persistData(newEntries, newDates, modeKey);
    setScreen("home");
  };

  const handleSaveSettings = async (nextName: string) => {
    setUserName(nextName);
    localStorage.setItem("diary-username", nextName);
    setScreen("home");
  };

  const handleResetPinAndProfile = () => {
    localStorage.removeItem("diary-pin-hash");
    localStorage.removeItem("diary-name-set");
    localStorage.removeItem("diary-username");
    localStorage.removeItem("diary-encrypted-store");

    setUserName("");
    setModeKey(null);
    setEntries([]);
    setStreakDates({});
    setViewingEntry(null);
    setSelectedMood(null);
    setEntryText("");
    setSteps([]);
    setCurrentQ(null);
    setCurrentAns("");
    cryptoKeyRef.current = null;

    setAppState("setup-name");
  };

  const handleLockNow = () => {
    cryptoKeyRef.current = null;
    setAppState("locked");
  };

  if (appState === "boot") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0f172a",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div style={{ fontSize: 42 }}>📓</div>
      </div>
    );
  }

  if (appState === "setup-name") {
    return <RegisterScreen onComplete={handleSaveName} onSkip={handleSkipName} />;
  }

  if (appState === "setup-pin") {
    return (
      <PinPad
        title="Dein Tagebuch schützen"
        subtitle="Wähle einen 4-stelligen PIN."
        onComplete={handleSetPin}
        showSkip
        onSkip={handleSkipPin}
        error={pinError}
      />
    );
  }

  if (appState === "confirm-pin") {
    return (
      <PinPad
        title="PIN bestätigen"
        subtitle="Gib deinen PIN nochmal ein."
        onComplete={handleConfirmPin}
        error={pinError}
      />
    );
  }

  if (appState === "locked") {
    return (
      <PinPad
        title="Dein Tagebuch"
        subtitle="Gib deinen PIN ein."
        onComplete={handleUnlock}
        error={pinError}
      />
    );
  }

  return (
    <div className="app-container">
      <GlobalStyles modeKey={modeKey} themeKey={themeKey} />

      {screen === "onboarding" && (
        <OnboardingScreen modes={MODES} onSelectMode={selectMode} />
      )}

      {screen === "home" && (
        <HomeScreen
          userName={userName}
          mode={mode}
          streak={streak}
          accentColor={accentColor}
          onNewEntry={() => setScreen("mood")}
          onDraw={() => setScreen("draw")}
          onArchive={() => setScreen("archive")}
          onOpenSettings={() => setScreen("settings")}
          onChangeMode={() => setScreen("onboarding")}
          onLock={handleLockNow}
        />
      )}

      {screen === "mood" && (
        <MoodScreen
          moods={MOODS}
          onBack={() => setScreen("home")}
          onSelectMood={handleMoodSelect}
        />
      )}

      {screen === "write" && (
        <WriteScreen
          mode={mode}
          modeKey={modeKey}
          mood={selectedMood}
          moodMessage={selectedMood ? MOOD_MESSAGE[selectedMood.emoji as keyof typeof MOOD_MESSAGE] : ""}
          entryText={entryText}
          steps={steps}
          currentQuestion={currentQ?.question ?? null}
          currentAnswer={currentAns}
          showTyping={showTyping}
          isDone={isDone}
          postItClass={postItClass}
          postItLabel={postItLabel}
          accentColor={accentColor}
          onBack={() => setScreen("mood")}
          onEntryTextChange={setEntryText}
          onAnswerChange={setCurrentAns}
          onStartReflection={handleStartReflection}
          onSubmitAnswer={handleSubmitAnswer}
          onSaveEntry={saveEntry}
        />
      )}

      {screen === "draw" && (
        <DrawScreen
          canvas={canvas}
          accentColor={accentColor}
          onBack={() => setScreen("home")}
          onSave={saveDrawing}
        />
      )}

      {screen === "archive" && (
        <ArchiveScreen
          entries={entries}
          modes={MODES}
          accentColor={accentColor}
          onBack={() => setScreen("home")}
          onOpenEntry={(entry: Entry) => {
            setViewingEntry(entry);
            setScreen("view-entry");
          }}
        />
      )}

      {screen === "view-entry" && (
        <EntryDetailScreen
          entry={viewingEntry}
          modes={MODES}
          onBack={() => setScreen("archive")}
        />
      )}

      {screen === "settings" && (
        <SettingsScreen
          userName={userName}
          accentColor={accentColor}
          pinEnabled={localStorage.getItem("diary-pin-hash") !== "SKIPPED"}
          themeKey={themeKey}
          onChangeTheme={setThemeKey}
          onBack={() => setScreen("home")}
          onSaveName={handleSaveSettings}
          onResetPin={handleResetPinAndProfile}
        />
      )}
    </div>
  );
}