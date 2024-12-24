import Editor, { Monaco } from "@monaco-editor/react";
import { useAtom } from "jotai";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useState } from "react";
import { nodesAtom } from "../../atoms/nodes_atom";
import { useGenerateYaml } from "../../hooks/useGenerateYaml";
import { useParseYaml } from "../../hooks/useParseYaml";

type YamlEditorProps = {};

function YamlEditor({}: YamlEditorProps) {
  const generatedYaml = useGenerateYaml();
  const parseYaml = useParseYaml();
  const [yaml, setYaml] = useState(generatedYaml);
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [isEditing, setIsEditing] = useState(false);

  useLayoutEffect(() => {
    setYaml(generatedYaml);
    console.log("I ran");
  }, [generatedYaml]);

  useEffect(() => {
    setIsEditing(true);
    const timer = setTimeout(() => {
      try {
        const parsedYaml = parseYaml.parseYaml(yaml);
        const newNodes = [...parsedYaml.services, ...parsedYaml.volumes].map(
          (node) => ({
            ...node,
            id: node.id ?? "",
            name: node.name ?? "",
            x: node.x ?? 0,
            y: node.y ?? 0,
            type: node.type ?? "service",
            ports: node.ports ?? [],
            child: node.child ?? {
              image: "",
              "container_name": "",
              "depends_on": [],
              restartPolicy: "",
              mountPath: "",
              driver: "",
            },
          })
        );
        setNodes(newNodes);
      } catch (e) {
        console.error(e);
      }
      setIsEditing(false);
    }, 2000); // 2 seconden delay

    return () => clearTimeout(timer); // Wis de timer bij een nieuwe wijziging
  }, [yaml]);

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
    <>
      <Editor
        height="100%"
        width="100%"
        value={yaml}
        onChange={(value) => setYaml(value ?? "")}
        defaultLanguage="yaml"
        beforeMount={defineTransparentTheme}
        theme="transparentTheme"
        options={{
          minimap: { enabled: false },
          lineNumbers: "off",
          padding: { top: 16 },
          fontSize: 14,
          wordWrap: "off",
          scrollBeyondLastLine: false,
        }}
      />
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full bg-amber-400 absolute bottom-0 text-amber-950 font-bold left-0 p-3"
          >Editing . . .</motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default YamlEditor;
