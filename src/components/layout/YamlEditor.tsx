import Editor, { Monaco } from "@monaco-editor/react";
type YamlEditorProps = {
  value: string | undefined;
  //onchange is an useState function
  onChange: (value: string | undefined) => void;
};

function YamlEditor({ value, onChange }: YamlEditorProps) {
  const defineTransparentTheme = (monaco: Monaco) => {
    monaco.editor.defineTheme("transparentTheme", {
      base: "vs-dark", // Je kunt ook 'vs' of 'hc-black' gebruiken als basis
      inherit: true,
      rules: [],
      colors: {
        "editor.background": "#00000000", // Transparante achtergrond
        "editor.foreground": "#ffffff", // Aanpassen van tekstkleur indien nodig
      },
    });
  };

  return (
    <Editor
      height="100%"
      width="100%"
      value={value}
      onChange={(value) => onChange(value)}
      defaultLanguage="yaml"
      beforeMount={defineTransparentTheme}
      theme="transparentTheme"
      options={{
        minimap: { enabled: false },
        lineNumbers: "off",
        padding: { top: 16 },
        fontSize: 14,
        wordWrap: "on",
        scrollBeyondLastLine: false,
      }}
    />
  );
}

export default YamlEditor;
