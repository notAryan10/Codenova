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
        'editor.background': '#1e1e1e',
        'editor.lineHighlightBackground': '#2d2d2d',
        'editorLineNumber.foreground': '#333333',
        'editorLineNumber.activeForeground': '#d4d4d4',
        'editorCursor.foreground': '#007acc',
        'editor.selectionBackground': '#264f78',
        'editor.inactiveSelectionBackground': '#3a3d41',
      }
    });
    monaco.editor.setTheme('codenova-dark');
    
    if (onMount) onMount(editor, monaco);
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[var(--surface)]">
      <Editor
        height="100%"
        language={getLanguage(file?.name)}
        value={content}
        onChange={onChange}
        onMount={handleEditorDidMount}
        options={{
          fontSize: 13,
          fontFamily: "'Fira Code', 'Cascadia Code', Consolas, monospace",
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
