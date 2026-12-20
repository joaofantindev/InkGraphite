import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, placeholder, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { syntaxHighlighting, HighlightStyle, indentOnInput, bracketMatching } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';

const inkTheme = EditorView.theme(
  {
    '&': {
      color: '#d8dcdf',
      backgroundColor: '#111315',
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
      caretColor: '#8fc7a8',
      padding: '0 24px',
    },
    '.cm-line': {
      padding: '0 2px',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#8fc7a8',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
      backgroundColor: '#2e4a3d !important',
    },
    '.cm-gutters': {
      backgroundColor: '#111315',
      color: '#4f585f',
      border: 'none',
      paddingRight: '8px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: '#7f8a92',
    },
    '.cm-activeLine': {
      backgroundColor: '#181c1f',
    },
    '.cm-foldPlaceholder': {
      backgroundColor: '#23282d',
      border: 'none',
      color: '#8a949c',
    },
    '.cm-tooltip': {
      backgroundColor: '#1d2125',
      border: '1px solid #2a2f34',
      color: '#d8dcdf',
    },
    '.cm-panels': {
      backgroundColor: '#171a1d',
      color: '#d8dcdf',
    },
    '.cm-searchMatch': {
      backgroundColor: '#5a4a1f',
      outline: '1px solid #7a6530',
    },
    '.cm-searchMatch.cm-searchMatch-selected': {
      backgroundColor: '#6b5a2a',
    },
    '.cm-selectionMatch': {
      backgroundColor: '#2a3a33',
    },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: tags.heading1, color: '#eef1f3', fontWeight: '700', fontSize: '1.35em' },
  { tag: tags.heading2, color: '#eef1f3', fontWeight: '700', fontSize: '1.2em' },
  { tag: tags.heading3, color: '#eef1f3', fontWeight: '700', fontSize: '1.08em' },
  { tag: tags.heading4, color: '#eef1f3', fontWeight: '600' },
  { tag: tags.heading5, color: '#eef1f3', fontWeight: '600' },
  { tag: tags.heading6, color: '#d8dcdf', fontWeight: '600' },
  { tag: tags.strong, color: '#eef1f3', fontWeight: '700' },
  { tag: tags.emphasis, fontStyle: 'italic', color: '#d8dcdf' },
  { tag: tags.strikethrough, textDecoration: 'line-through', color: '#8a949c' },
  { tag: tags.link, color: '#8fc7a8', textDecoration: 'underline' },
  { tag: tags.url, color: '#7fb59a' },
  { tag: [tags.atom, tags.bool, tags.number], color: '#d6b26a' },
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword], color: '#9fbad0' },
  { tag: [tags.string, tags.inserted], color: '#a8c99b' },
  { tag: [tags.comment, tags.meta], color: '#6f7a82', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.labelName], color: '#c7d3dd' },
  { tag: [tags.typeName, tags.className], color: '#d8c28a' },
  { tag: tags.processingInstruction, color: '#8a949c' },
  { tag: tags.monospace, color: '#c9d6cf' },
  { tag: tags.quote, color: '#9aa5ad', fontStyle: 'italic' },
]);

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholderText?: string;
}

export function MarkdownEditor({ value, onChange, placeholderText }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  const editableCompartment = useRef(new Compartment());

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
        syntaxHighlighting(highlight),
        inkTheme,
        EditorView.lineWrapping,
        placeholder(placeholderText || 'Start writing...'),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap, ...searchKeymap]),
        editableCompartment.current.of(EditorView.editable.of(true)),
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
