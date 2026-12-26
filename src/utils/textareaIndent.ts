import { KeyboardEvent } from 'react';

/**
 * Supports Tab (indent 2 spaces), Shift+Tab (outdent current line), and
 * preserving leading indentation when pressing Enter inside a textarea.
 */
export function handleIndentKeyDown(
  e: KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (nextValue: string) => void
) {
  const el = e.currentTarget;
  const start = el.selectionStart;
  const end = el.selectionEnd;

  if (e.key === 'Tab') {
    e.preventDefault();
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    if (e.shiftKey) {
      const lineRest = value.slice(lineStart);
      const removeCount = lineRest.startsWith('  ')
        ? 2
        : lineRest.startsWith('\t') || lineRest.startsWith(' ') || lineRest.startsWith('　')
          ? 1
          : 0;
      if (removeCount === 0) return;
      const next = value.slice(0, lineStart) + value.slice(lineStart + removeCount);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = Math.max(lineStart, start - removeCount);
        el.selectionEnd = Math.max(lineStart, end - removeCount);
      });
    } else {
      const indent = '  ';
      const next = value.slice(0, start) + indent + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + indent.length;
      });
    }
    return;
  }

  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const beforeCursorOnLine = value.slice(lineStart, start);
    const match = beforeCursorOnLine.match(/^([ \t　]+)/);
    if (match) {
      e.preventDefault();
      const insert = `\n${match[1]}`;
      const next = value.slice(0, start) + insert + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + insert.length;
      });
    }
  }
}
