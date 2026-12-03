import CodeMirror from "@uiw/react-codemirror";
import { markdown } from "@codemirror/lang-markdown";
import { EditorView } from "@codemirror/view";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBeginUndoGroup: () => void;
  onEndUndoGroup: () => void;
}

const extensions = [markdown(), EditorView.lineWrapping];

export default function MarkdownEditor({
  value,
  onChange,
  onBeginUndoGroup,
  onEndUndoGroup,
}: MarkdownEditorProps) {
  return (
    <CodeMirror
      height="100%"
      value={value}
      onChange={onChange}
      onFocus={onBeginUndoGroup}
      onBlur={onEndUndoGroup}
      extensions={extensions}
      minHeight="300px"
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: false,
        highlightActiveLineGutter: false,
      }}
    />
  );
}
