import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, placeholder, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { syntaxHighlighting, HighlightStyle, indentOnInput, bracketMatching } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { useTheme } from '../../lib/theme';

function buildTheme(isDark: boolean, glass: boolean) {
  const bg = glass ? 'transparent' : 'var(--editor-bg)';
  const gutterBg = glass ? 'transparent' : 'var(--editor-bg)';
  const text = 'var(--text)';
  const muted = 'var(--text-muted)';
  const faint = 'var(--text-faint)';
  const accent = 'var(--accent)';
  const selection = 'var(--selection)';
  const panelBg = 'var(--bg-elevated)';
  const border = 'var(--border)';
  const activeLine = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.03)';

  return EditorView.theme(
    {
      '&': {
        color: text,
        backgroundColor: bg,
        height: '100%',
        fontSize: '14px',
      },
      '.cm-scroller': {
        fontFamily: "'JetBrains Mono', 'Cascadia Code', Consolas, ui-monospace, monospace",
        lineHeight: '1.75',
        padding: '20px 0 40px',
        overflow: 'auto',
      },
      '.cm-content': {
        caretColor: accent,
        padding: '0 24px',
      },
      '.cm-line': { padding: '0 2px' },
      '&.cm-focused .cm-cursor': { borderLeftColor: accent },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
        backgroundColor: `${selection} !important`,
      },
      '.cm-gutters': {
        backgroundColor: gutterBg,
        color: faint,
        border: 'none',
        paddingRight: '8px',
      },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: muted },
      '.cm-activeLine': { backgroundColor: activeLine },
      '.cm-foldPlaceholder': { backgroundColor: 'var(--bg-hover)', border: 'none', color: muted },
      '.cm-tooltip': { backgroundColor: panelBg, border: `1px solid ${border}`, color: text },
      '.cm-panels': { backgroundColor: panelBg, color: text },
      '.cm-searchMatch': { backgroundColor: isDark ? '#5a4a1f' : '#f2e3a6', outline: isDark ? '1px solid #7a6530' : '1px solid #d8c56a' },
      '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: isDark ? '#6b5a2a' : '#ecd978' },
      '.cm-selectionMatch': { backgroundColor: isDark ? '#2a3a33' : '#dcefe6' },
    },
    { dark: isDark },
  );
}

function buildHighlight(isDark: boolean) {
  const heading = isDark ? '#eef1f3' : '#1f2a26';
  const text = isDark ? '#d8dcdf' : '#2a3631';
  const muted = isDark ? '#8a949c' : '#6e7b75';
  return HighlightStyle.define([
    { tag: tags.heading1, color: heading, fontWeight: '700', fontSize: '1.35em' },
    { tag: tags.heading2, color: heading, fontWeight: '700', fontSize: '1.2em' },
    { tag: tags.heading3, color: heading, fontWeight: '700', fontSize: '1.08em' },
    { tag: tags.heading4, color: heading, fontWeight: '600' },
    { tag: tags.heading5, color: heading, fontWeight: '600' },
    { tag: tags.heading6, color: text, fontWeight: '600' },
    { tag: tags.strong, color: heading, fontWeight: '700' },
    { tag: tags.emphasis, fontStyle: 'italic', color: text },
    { tag: tags.strikethrough, textDecoration: 'line-through', color: muted },
    { tag: tags.link, color: isDark ? '#8fc7a8' : '#3f7f65', textDecoration: 'underline' },
    { tag: tags.url, color: isDark ? '#7fb59a' : '#4f8f74' },
    { tag: [tags.atom, tags.bool, tags.number], color: isDark ? '#d6b26a' : '#a06a00' },
    { tag: [tags.keyword, tags.modifier, tags.operatorKeyword], color: isDark ? '#9fbad0' : '#5a7290' },
    { tag: [tags.string, tags.inserted], color: isDark ? '#a8c99b' : '#5f7f45' },
    { tag: [tags.comment, tags.meta], color: muted, fontStyle: 'italic' },
    { tag: [tags.function(tags.variableName), tags.labelName], color: isDark ? '#c7d3dd' : '#3f5566' },
    { tag: [tags.typeName, tags.className], color: isDark ? '#d8c28a' : '#8a6a1f' },
    { tag: tags.processingInstruction, color: muted },
    { tag: tags.monospace, color: isDark ? '#c9d6cf' : '#3f5a50' },
    { tag: tags.quote, color: muted, fontStyle: 'italic' },
  ]);
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholderText?: string;
}

export function MarkdownEditor({ value, onChange, placeholderText }: Props) {
  const { theme, glass } = useTheme();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  const themeCompartment = useRef(new Compartment());
  const highlightCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;
  valueRef.current = value;

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        highlightSelectionMatches(),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        highlightCompartment.current.of(syntaxHighlighting(buildHighlight(theme === 'dark'))),
        themeCompartment.current.of(buildTheme(theme === 'dark', glass)),
        EditorView.lineWrapping,
        placeholder(placeholderText || 'Start writing...'),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap, ...searchKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const next = update.state.doc.toString();
            if (next !== valueRef.current) {
              valueRef.current = next;
              onChangeRef.current(next);
            }
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // mount once per note key handled by parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reconfigure theme when appearance settings change
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        themeCompartment.current.reconfigure(buildTheme(theme === 'dark', glass)),
        highlightCompartment.current.reconfigure(syntaxHighlighting(buildHighlight(theme === 'dark'))),
      ],
    });
  }, [theme, glass]);

  // sync external value changes (e.g. switching notes)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (value !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return <div className="cm-editor-host" ref={hostRef} />;
}
