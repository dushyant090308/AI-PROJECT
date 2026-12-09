import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Mic,
  MicOff,
  Pencil,
  Plus,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HAZARD_META } from '../data/i18n';
import { useVoiceCommands } from '../hooks/useSpeech';
import type { HazardId } from '../types';
import { validateChecklistLabel } from '../utils/validators';
import { HazardIcon } from '../components/BrandShield';
import { BackToPrepareButton } from '../components/BackToPrepareButton';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

const HAZARDS: HazardId[] = [
  'flood',
  'earthquake',
  'fire',
  'landslide',
  'cyclone',
  'others',
];

export const ChecklistPage: React.FC = () => {
  const {
    selectedHazard,
    setSelectedHazard,
    checklistItems,
    toggleChecklistItem,
    addChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
    language,
    t,
    demoListState,
    readAloud,
    announce,
  } = useApp();

  const [newLabel, setNewLabel] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const hazardItems = useMemo(
    () =>
      checklistItems
        .filter((item) => item.hazard === selectedHazard)
        .sort((a, b) => a.sort_order - b.sort_order),
    [checklistItems, selectedHazard]
  );

  const doneCount = hazardItems.filter((item) => item.completed).length;

  const findMatchingItem = (transcriptLower: string) => {
    const cleanWords = transcriptLower
      .replace(/\b(mark|complete|done|undo|uncheck|tick|पूरी|पूरा|हटाएं)\b/g, '')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    if (cleanWords.length === 0) return null;

    return (
      hazardItems.find((item) => {
        const text = `${item.label} ${item.labelHi ?? ''}`.toLowerCase();
        return cleanWords.some((w) => text.includes(w));
      }) ??
      checklistItems.find((item) => {
        const text = `${item.label} ${item.labelHi ?? ''}`.toLowerCase();
        return cleanWords.some((w) => text.includes(w));
      }) ??
      null
    );
  };

  const handleReadNext = () => {
    const nextPending = hazardItems.find((i) => !i.completed) ?? hazardItems[0];
    if (!nextPending) return;
    const text =
      language === 'hi' && nextPending.labelHi
        ? nextPending.labelHi
        : nextPending.label;
    readAloud.speakText(text);
    setVoiceFeedback(text);
  };

  const handleMarkNextDone = () => {
    const nextPending = hazardItems.find((i) => !i.completed);
    if (nextPending) {
      toggleChecklistItem(nextPending.id);
    }
  };

  const voice = useVoiceCommands(language, (transcript) => {
    const lower = transcript.toLowerCase();
    if (lower.includes('read next') || lower.includes('अगला पढ़ें')) {
      handleReadNext();
      return;
    }

    const match = findMatchingItem(lower);
    if (!match) {
      setVoiceFeedback(transcript);
      return;
    }

    const wantsUndo =
      lower.includes('undo') ||
      lower.includes('uncheck') ||
      lower.includes('हटाएं');
    const wantsDone =
      lower.includes('done') ||
      lower.includes('complete') ||
      lower.includes('tick') ||
      lower.includes('पूरी') ||
      lower.includes('पूरा');

    if (wantsUndo && match.completed) {
      toggleChecklistItem(match.id);
    } else if (wantsDone && !match.completed) {
      toggleChecklistItem(match.id);
    } else if (!wantsUndo && !wantsDone) {
      toggleChecklistItem(match.id);
    }

    const displayLabel =
      language === 'hi' && match.labelHi ? match.labelHi : match.label;
    setVoiceFeedback(`${transcript} → ${displayLabel}`);
    announce(displayLabel);
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateChecklistLabel(newLabel);
    if (err === 'empty') {
      setFormError(t.checklist.validationEmpty);
      return;
    }
    if (err === 'length') {
      setFormError(t.checklist.validationLength);
      return;
    }
    addChecklistItem(selectedHazard, newLabel);
    setNewLabel('');
    setFormError(null);
  };

  const handleSaveEdit = (id: string) => {
    const err = validateChecklistLabel(editingText);
    if (err === 'empty') {
      setEditError(t.checklist.validationEmpty);
      return;
    }
    if (err === 'length') {
      setEditError(t.checklist.validationLength);
      return;
    }
    updateChecklistItem(id, editingText);
    setEditingId(null);
    setEditError(null);
  };

  return (
    <div>
      {/* Centered Header & Side-by-Side Checklist Workspace */}
      <section className="chapter !pt-14">
        <BackToPrepareButton />
        <div className="w-full max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col items-center text-center gap-3">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold title">
              {t.checklist.heading}
            </h1>
            <p className="chapter-lead text-center">{t.checklist.subheading}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:justify-center gap-2">
            {HAZARDS.map((hazardId) => {
              const active = selectedHazard === hazardId;
              return (
                <button
                  key={hazardId}
                  type="button"
                  onClick={() => setSelectedHazard(hazardId)}
                  aria-pressed={active}
                  className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-3 sm:px-4 rounded-xl border text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
                      : 'bg-[var(--navy)]/90 text-[var(--text)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
                  }`}
                >
                  <HazardIcon hazard={hazardId} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{HAZARD_META[hazardId][language]}</span>
                </button>
              );
            })}
          </div>

          {/* Side-by-Side 2-Column Content */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left Column: Progress, Voice Assistance & Add Custom Item */}
            <div className="md:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 px-5 py-4 text-center">
                <p className="font-mono text-sm font-bold text-[var(--text)] tabular-nums">
                  {t.checklist.progressOf(doneCount, hazardItems.length)}
                </p>
                <div className="mt-2.5 h-2.5 rounded-full bg-[var(--night)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--amber)]"
                    style={{
                      width: `${
                        hazardItems.length === 0
                          ? 0
                          : Math.round((doneCount / hazardItems.length) * 100)
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Voice Assistance + Large Tap Fallbacks */}
              <section
                aria-labelledby="checklist-voice-heading"
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-5 space-y-3"
              >
                <div className="space-y-1">
                  <h2
                    id="checklist-voice-heading"
                    className="text-base font-bold text-[var(--text)]"
                  >
                    {t.checklist.voiceTitle}
                  </h2>
                  <p className="text-xs text-[var(--text-readable-muted)]">
                    {voice.isSupported
                      ? t.checklist.voiceExamples
                      : t.checklist.voiceUnsupported}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {voice.isSupported && (
                    <button
                      type="button"
                      onClick={voice.startListening}
                      aria-pressed={voice.isListening}
                      className={`inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full text-sm font-bold whitespace-nowrap shrink-0 ${
                        voice.isListening
                          ? 'bg-[var(--rose)] text-[var(--on-accent)]'
                          : 'bg-[var(--amber)] text-[var(--on-accent)]'
                      }`}
                    >
                      {voice.isListening ? (
                        <MicOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Mic className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>
                        {voice.isListening
                          ? t.checklist.voiceListening
                          : t.checklist.voiceStart}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleMarkNextDone}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-sm font-semibold text-[var(--text)] whitespace-nowrap shrink-0"
                  >
                    <Check className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
                    <span>{t.checklist.markNextDone}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReadNext}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-sm font-semibold text-[var(--text)] whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
                    <span>{t.checklist.readNextItem}</span>
                  </button>
                </div>

                {(voice.lastHeard || voiceFeedback) && (
                  <p
                    aria-live="polite"
                    className="text-xs font-semibold text-[var(--status-ok-text)]"
                  >
                    {t.checklist.voiceHeard}: {voiceFeedback || voice.lastHeard}
                  </p>
                )}
              </section>

              {/* Add Custom Item Form */}
              <form
                onSubmit={handleAddSubmit}
                noValidate
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-5 space-y-3"
              >
                <label htmlFor="new-checklist-item" className="sr-only">
                  {t.checklist.addPlaceholder}
                </label>
                <input
                  id="new-checklist-item"
                  type="text"
                  value={newLabel}
                  onChange={(e) => {
                    setNewLabel(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={t.checklist.addPlaceholder}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] placeholder:text-[var(--text-muted)]"
                />
                <button type="submit" className="button w-full text-sm whitespace-nowrap">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.checklist.addButton}</span>
                </button>
                {formError && (
                  <p role="alert" className="text-xs font-semibold text-[var(--status-red-text)]">
                    {formError}
                  </p>
                )}
              </form>
            </div>

            {/* Right Column: Active Hazard Checklist Items */}
            <div className="md:col-span-7 space-y-4">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-5 space-y-4">
                <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">
                  {HAZARD_META[selectedHazard][language]}
                </h2>

                {demoListState === 'loading' && <LoadingState />}
                {demoListState === 'error' && <ErrorState />}
                {(demoListState === 'empty' ||
                  (demoListState === 'normal' && hazardItems.length === 0)) && (
                  <EmptyState body={t.checklist.resetFilterEmpty} />
                )}

                {demoListState === 'normal' && hazardItems.length > 0 && (
                  <ul className="space-y-3">
                    {hazardItems.map((item) => {
                      const displayLabel =
                        language === 'hi' && item.labelHi ? item.labelHi : item.label;
                      const isEditing = editingId === item.id;

                      return (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4"
                        >
                          {isEditing ? (
                            <div className="space-y-2">
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={editingText}
                                  onChange={(e) => setEditingText(e.target.value)}
                                  aria-label={t.global.edit}
                                  className="flex-1 min-h-[48px] px-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] text-[var(--text)]"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEdit(item.id)}
                                    className="button text-sm"
                                  >
                                    {t.global.save}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingId(null);
                                      setEditError(null);
                                    }}
                                    className="min-h-[48px] px-4 rounded-full border border-[var(--border-hairline)] text-sm font-semibold text-[var(--text)]"
                                  >
                                    {t.global.cancel}
                                  </button>
                                </div>
                              </div>
                              {editError && (
                                <p role="alert" className="text-xs font-semibold text-[var(--status-red-text)]">
                                  {editError}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => toggleChecklistItem(item.id)}
                                aria-pressed={item.completed}
                                className="flex items-start gap-3 text-left flex-1 min-h-[48px] py-1"
                              >
                                {item.completed ? (
                                  <CheckCircle2
                                    className="w-6 h-6 shrink-0 text-[var(--status-ok-text)] mt-0.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="w-6 h-6 shrink-0 text-[var(--amber)] mt-0.5"
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="space-y-1">
                                  <p
                                    className={`font-medium leading-snug ${
                                      item.completed
                                        ? 'line-through text-[var(--text-readable-muted)]'
                                        : 'text-[var(--text)]'
                                    }`}
                                  >
                                    {displayLabel}
                                  </p>
                                  <p
                                    className={`text-xs font-semibold ${
                                      item.completed
                                        ? 'text-[var(--status-ok-text)]'
                                        : 'text-[var(--amber)]'
                                    }`}
                                  >
                                    {item.completed
                                      ? t.checklist.doneLabel
                                      : t.checklist.notDoneLabel}
                                  </p>
                                </div>
                              </button>

                              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(item.id);
                                    setEditingText(item.label);
                                    setEditError(null);
                                  }}
                                  aria-label={`${t.global.edit}: ${displayLabel}`}
                                  className="min-h-[48px] min-w-[48px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--deep-blue)] inline-flex items-center justify-center text-[var(--text)]"
                                >
                                  <Pencil className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteChecklistItem(item.id)}
                                  aria-label={`${t.global.delete}: ${displayLabel}`}
                                  className="min-h-[48px] min-w-[48px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--status-red-bg)] inline-flex items-center justify-center text-[var(--status-red-text)]"
                                >
                                  {item.is_custom ? (
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  ) : (
                                    <X className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
