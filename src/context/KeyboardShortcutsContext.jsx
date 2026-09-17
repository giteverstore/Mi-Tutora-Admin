import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import GlobalSearch from '../components/common/GlobalSearch';
import ShortcutsHelpDialog from '../components/common/ShortcutsHelpDialog';
import { NAV_SHORTCUT_PATHS } from '../utils/keyboardShortcuts';

const KeyboardShortcutsContext = createContext(null);

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Registers the dashboard's global keyboard shortcuts (Ctrl+K, /, Ctrl+Shift+<letter>, ?)
 * and hosts the Command Palette + Shortcuts Help dialogs so any descendant can trigger them
 * via useKeyboardShortcuts() without prop drilling.
 */
export function KeyboardShortcutsProvider({ children }) {
  const navigate = useNavigate();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);

  const openCommandPalette = useCallback(() => setCommandPaletteOpen(true), []);
  const closeCommandPalette = useCallback(() => setCommandPaletteOpen(false), []);
  const openShortcutsHelp = useCallback(() => setShortcutsHelpOpen(true), []);
  const closeShortcutsHelp = useCallback(() => setShortcutsHelpOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const mod = event.ctrlKey || event.metaKey;

      if (mod && event.shiftKey) {
        const path = NAV_SHORTCUT_PATHS[event.key.toLowerCase()];
        if (path) {
          event.preventDefault();
          setCommandPaletteOpen(false);
          setShortcutsHelpOpen(false);
          navigate(path);
        }
        return;
      }

      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if (isTypingTarget(event.target)) return;

      if (event.key === '/') {
        event.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }

      if (event.key === '?') {
        event.preventDefault();
        setShortcutsHelpOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <KeyboardShortcutsContext.Provider
      value={{ openCommandPalette, closeCommandPalette, openShortcutsHelp, closeShortcutsHelp }}
    >
      {children}
      <GlobalSearch open={commandPaletteOpen} onClose={closeCommandPalette} />
      <ShortcutsHelpDialog open={shortcutsHelpOpen} onClose={closeShortcutsHelp} />
    </KeyboardShortcutsContext.Provider>
  );
}

export function useKeyboardShortcuts() {
  const context = useContext(KeyboardShortcutsContext);
  if (!context) {
    throw new Error('useKeyboardShortcuts must be used within a KeyboardShortcutsProvider');
  }
  return context;
}
