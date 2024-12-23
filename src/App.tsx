import { useEffect, useState } from "react";
import Grid from "./components/layout/Grid";
import SelectionBar from "./components/layout/SelectionBar";
import YamlEditor from "./components/layout/YamlEditor";
import { useGenerateYaml } from "./hooks/useGenerateYaml";
import { useParseYaml } from "./hooks/useParseYaml";

function App() {
  const generatedYaml = useGenerateYaml();
  const parseYaml = useParseYaml();
  const [yaml, setYaml] = useState(generatedYaml);

  useEffect(() => {
    setYaml(generatedYaml);
  }, [generatedYaml]);

  return (
    <div className="w-screen h-screen bg-zinc-950 flex gap-4 p-4">
      <div className="w-1/3 bg-gradient-to-br from-lime-500 to-emerald-500 rounded-lg p-[1px]">
        <div className="w-full h-full bg-zinc-950 rounded-lg text-white overflow-hidden">
          <SelectionBar />
        </div>
      </div>
      <Grid />
      <div className="w-1/3 bg-gradient-to-br from-purple-500 to-rose-500 rounded-lg p-[1px]">
        <div className="w-full h-full bg-zinc-950 rounded-lg text-white overflow-hidden">
          <YamlEditor value={yaml} onChange={(value) => setYaml(value ?? "")} />
        </div>
      </div>
    </div>
  );
}

export default App;
