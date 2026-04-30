import Editor from '@monaco-editor/react';
import { useRef } from 'react';

const CodeEditor = ({ file, content, onChange, onMount }) => {
  const editorRef = useRef(null);

  const getLanguage = (fileName) => {
    if (!fileName) return 'javascript';
    const ext = fileName.split('.').pop().toLowerCase();
    const map = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'json': 'json',
      'html': 'html',
      'css': 'css',
      'md': 'markdown',
      'py': 'python',
      'go': 'go',
      'rust': 'rust',
      'c': 'c',
      'cpp': 'cpp',
      'java': 'java',
    };
    return map[ext] || 'plaintext';
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Custom theme for "Cursor" look
    monaco.editor.defineTheme('codenova-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#0d0d0d',
        'editor.lineHighlightBackground': '#141414',
        'editorLineNumber.foreground': '#222222',
        'editorLineNumber.activeForeground': '#6366f1',
        'editorCursor.foreground': '#6366f1',
        'editor.selectionBackground': '#6366f144',
        'editor.inactiveSelectionBackground': '#6366f122',
      }
    });
    monaco.editor.setTheme('codenova-dark');
    
    if (onMount) onMount(editor, monaco);
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[var(--background)]">
      <Editor
        height="100%"
        language={getLanguage(file?.name)}
        value={content}
        onChange={onChange}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 13.5,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
          fontLigatures: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 15, bottom: 15 },
          lineNumbersMinChars: 3,
          glyphMargin: false,
          folding: true,
          wordWrap: 'on',
          lineHeight: 1.6,
          letterSpacing: 0.5,
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          renderLineHighlight: 'all',
          contextmenu: true,
          selectionHighlight: true,
          multiCursorModifier: 'alt',
        }}
      />
    </div>
  );
};

export default CodeEditor;
