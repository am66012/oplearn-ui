import { useMemo, useRef } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { sql, SQLite } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView, keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { tags as t } from "@lezer/highlight";
import { cn } from "@/lib/utils";

// Token-driven syntax colors so every theme pack + dark mode just works.
const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword, t.moduleKeyword], color: "hsl(var(--primary))", fontWeight: "600" },
  { tag: [t.string, t.special(t.string)], color: "hsl(var(--success))" },
  { tag: [t.typeName, t.standard(t.name)], color: "hsl(var(--accent))" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "hsl(var(--warning))" },
  { tag: [t.comment, t.lineComment], color: "hsl(var(--muted-foreground))", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "hsl(var(--secondary))" },
  { tag: [t.definition(t.variableName), t.definition(t.function(t.variableName))], color: "hsl(var(--secondary))", fontWeight: "600" },
  { tag: [t.className, t.definition(t.className)], color: "hsl(var(--accent))", fontWeight: "600" },
  { tag: [t.self, t.standard(t.variableName)], color: "hsl(var(--accent))" },
  { tag: [t.operator, t.punctuation, t.bracket], color: "hsl(var(--muted-foreground))" },
]);

const baseTheme = EditorView.theme({
  "&": { color: "hsl(var(--foreground))" },
  ".cm-content": { padding: "10px 0", caretColor: "hsl(var(--primary))" },
  ".cm-line": { padding: "0 14px" },
});

export function CodeEditor({ value, onChange, readOnly = false, onRun, minHeight, maxHeight, lineNumbers = true, className, language = "python" }) {
  const runRef = useRef(onRun);
  runRef.current = onRun;
  const hasRun = Boolean(onRun);

  const extensions = useMemo(() => {
    const ext = [language === "sql" ? sql({ dialect: SQLite, upperCaseKeywords: true }) : python(), syntaxHighlighting(highlight), baseTheme, EditorView.lineWrapping];
    if (hasRun) {
      const fire = () => (runRef.current?.(), true);
      ext.push(
        Prec.highest(keymap.of([
          { key: "Mod-Enter", preventDefault: true, run: fire },
          { key: "Shift-Enter", preventDefault: true, run: fire },
        ]))
      );
    }
    return ext;
  }, [hasRun, language]);

  return (
    <div className={cn("cm-amj", className)}>
      <CodeMirror
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        editable={!readOnly}
        theme="none"
        extensions={extensions}
        minHeight={minHeight}
        maxHeight={maxHeight}
        basicSetup={{
          lineNumbers,
          foldGutter: false,
          highlightActiveLine: !readOnly,
          highlightActiveLineGutter: !readOnly,
          autocompletion: !readOnly,
          searchKeymap: false,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: !readOnly,
          tabSize: language === "sql" ? 2 : 4,
        }}
      />
    </div>
  );
}
