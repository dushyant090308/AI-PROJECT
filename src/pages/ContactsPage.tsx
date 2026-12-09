import React, { useEffect, useMemo, useState } from 'react';
import {
  Lock,
  Pencil,
  PhoneCall,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ContactItem } from '../types';
import { validateContact, validateIndianPhone } from '../utils/validators';
import { BackToPrepareButton } from '../components/BackToPrepareButton';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

export const ContactsPage: React.FC = () => {
  const {
    contacts,
    addPersonalContact,
    updatePersonalContact,
    deletePersonalContact,
    sosGestures,
    setSosGestures,
    openSos,
    language,
    t,
    demoListState,
  } = useApp();

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [labelInput, setLabelInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const officialContacts = useMemo(() => {
    const list = contacts.filter((c) => c.is_official);
    return list.sort((a, b) => {
      if (a.phone === '112') return -1;
      if (b.phone === '112') return 1;
      return 0;
    });
  }, [contacts]);

  const personalContacts = useMemo(
    () => contacts.filter((c) => !c.is_official),
    [contacts]
  );

  const closeModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    setLabelInput('');
    setPhoneInput('');
    setFormError(null);
  };

  const openAddModal = () => {
    setEditingId(null);
    setLabelInput('');
    setPhoneInput('');
    setFormError(null);
    setIsFormModalOpen(true);
  };

  useEffect(() => {
    if (!isFormModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFormModalOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateContact(labelInput, phoneInput);
    if (err) {
      const key = err.code as 'validationLabel' | 'validationPhone';
      setFormError(t.contacts[key]);
      return;
    }

    const { normalized } = validateIndianPhone(phoneInput);
    if (editingId) {
      updatePersonalContact(editingId, labelInput, normalized);
      setEditingId(null);
      setLabelInput('');
      setPhoneInput('');
      setFormError(null);
    } else {
      addPersonalContact(labelInput, normalized);
      setLabelInput('');
      setPhoneInput('');
      setFormError(null);
    }
  };

  const startEdit = (item: ContactItem) => {
    setEditingId(item.id);
    setLabelInput(item.label);
    setPhoneInput(item.phone);
    setFormError(null);
    setIsFormModalOpen(true);
  };

  return (
    <div>
      {/* Emergency Contacts Workspace (Top Add Button, SOS Settings & Official Numbers) */}
      <section className="chapter !pt-14">
        <BackToPrepareButton />
        <div className="w-full max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold title">
                {t.contacts.heading}
              </h1>
              <p className="chapter-lead">{t.contacts.subheading}</p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="button text-sm whitespace-nowrap shrink-0 self-start sm:self-end"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>
                {t.contacts.addHeading}
                {personalContacts.length > 0 ? ` (${personalContacts.length})` : ''}
              </span>
            </button>
          </div>

          <section
            aria-labelledby="sos-gestures-heading"
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldAlert
                  className="w-5 h-5 text-[var(--rose)] shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="sos-gestures-heading"
                  className="text-base font-bold text-[var(--text)]"
                >
                  {t.contacts.sosSettingsTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => openSos('Contacts page SOS')}
                className="button text-sm whitespace-nowrap shrink-0"
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>{t.contacts.openSosNow}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sosGestures.hold2s}
                  onChange={(e) =>
                    setSosGestures({ ...sosGestures, hold2s: e.target.checked })
                  }
                  className="w-5 h-5 accent-[var(--amber)]"
                />
                <span className="text-sm text-[var(--text)]">
                  {t.contacts.sosHoldLabel}
                </span>
              </label>

              <label className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sosGestures.tripleS}
                  onChange={(e) =>
                    setSosGestures({
                      ...sosGestures,
                      tripleS: e.target.checked,
                    })
                  }
                  className="w-5 h-5 accent-[var(--amber)]"
                />
                <span className="text-sm text-[var(--text)]">
                  {t.contacts.sosTripleSLabel}
                </span>
              </label>

              <label className="flex items-center gap-3 min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sosGestures.shake}
                  onChange={(e) =>
                    setSosGestures({ ...sosGestures, shake: e.target.checked })
                  }
                  className="w-5 h-5 accent-[var(--amber)]"
                />
                <span className="text-sm text-[var(--text)]">
                  {t.contacts.sosShakeLabel}
                </span>
              </label>
            </div>
          </section>

          <section aria-labelledby="official-contacts-heading" className="space-y-3">
            <div>
              <h2
                id="official-contacts-heading"
                className="font-display text-2xl font-bold text-[var(--text)]"
              >
                {t.contacts.officialHeading}
              </h2>
              <p className="text-sm text-[var(--text-readable-muted)]">
                {t.contacts.officialSubheading}
              </p>
            </div>

            {demoListState === 'loading' && <LoadingState />}
            {demoListState === 'error' && <ErrorState />}
            {demoListState === 'empty' && <EmptyState />}

            {demoListState === 'normal' && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {officialContacts.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--text-readable-muted)]">
                        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.contacts.readOnlyTag}</span>
                      </div>
                      <h3 className="font-bold text-base text-[var(--text)] break-words">
                        {language === 'hi' && c.labelHi ? c.labelHi : c.label}
                      </h3>
                      <p className="font-mono text-sm font-semibold text-[var(--amber)] tabular-nums">
                        {c.phone}
                      </p>
                      <p className="text-xs text-[var(--text-readable-muted)]">
                        {c.source} · {c.reviewed_on}
                      </p>
                    </div>

                    <a
                      href={`tel:${c.phone}`}
                      className={`inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full text-[var(--on-accent)] text-sm font-extrabold whitespace-nowrap shrink-0 ${
                        c.phone === '112'
                          ? 'bg-[var(--rose)] hover:bg-[var(--status-red-hover)]'
                          : 'bg-[var(--amber)] hover:bg-[var(--accent-teal-hover)]'
                      }`}
                    >
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      <span>{t.contacts.callNow}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>

      {/* Accessible Add / Manage Personal Emergency Contacts Modal */}
      {isFormModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] p-5 sm:p-6 shadow-2xl space-y-5 text-[var(--text)]"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
              <h2
                id="contact-modal-title"
                className="font-display text-xl font-bold text-[var(--text)]"
              >
                {editingId ? t.global.edit : t.contacts.addHeading}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label={t.global.close}
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg hover:bg-[var(--deep-blue)] text-[var(--text-secondary)]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-label-input"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {t.contacts.labelField}
                </label>
                <input
                  id="contact-label-input"
                  type="text"
                  autoFocus
                  value={labelInput}
                  onChange={(e) => {
                    setLabelInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={t.contacts.labelPlaceholder}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-phone-input"
                  className="block text-xs font-semibold text-[var(--text-secondary)]"
                >
                  {t.contacts.phoneField}
                </label>
                <input
                  id="contact-phone-input"
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder={t.contacts.phonePlaceholder}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] font-mono tabular-nums"
                />
              </div>

              {formError && (
                <p role="alert" className="text-sm font-semibold text-[var(--status-red-text)]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-1">
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setLabelInput('');
                      setPhoneInput('');
                      setFormError(null);
                    }}
                    className="min-h-[48px] px-5 rounded-full border border-[var(--border-hairline)] text-sm font-semibold text-[var(--text)] hover:bg-[var(--deep-blue)]"
                  >
                    {t.global.cancel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[48px] px-5 rounded-full border border-[var(--border-hairline)] text-sm font-semibold text-[var(--text)] hover:bg-[var(--deep-blue)]"
                >
                  {t.global.close}
                </button>
                <button type="submit" className="button text-sm">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{editingId ? t.global.save : t.global.add}</span>
                </button>
              </div>
            </form>

            {personalContacts.length > 0 && (
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-readable-muted)]">
                  {t.contacts.personalHeading}
                </h3>
                <ul className="space-y-2">
                  {personalContacts.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[var(--text)] truncate">
                          {c.label}
                        </p>
                        <p className="font-mono text-xs text-[var(--text-readable-muted)] tabular-nums">
                          {c.phone}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={`tel:${c.phone}`}
                          aria-label={`${t.contacts.callNow}: ${c.label}`}
                          className="min-h-[40px] min-w-[40px] px-3 rounded-lg bg-[var(--amber)] text-[var(--on-accent)] inline-flex items-center justify-center text-xs font-bold"
                        >
                          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => startEdit(c)}
                          aria-label={`${t.global.edit}: ${c.label}`}
                          className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--deep-blue)] inline-flex items-center justify-center text-[var(--text)]"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePersonalContact(c.id)}
                          aria-label={`${t.global.delete}: ${c.label}`}
                          className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--status-red-bg)] inline-flex items-center justify-center text-[var(--status-red-text)]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
