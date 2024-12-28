import Grid from "./components/layout/Grid";
import YamlEditor from "./components/layout/YamlEditor";


function App() {
  return (
    <div className="w-screen h-screen bg-zinc-950 flex gap-2 p-4">
      {/* <div className="w-1/3 bg-gradient-to-br from-lime-500 to-emerald-500 rounded-lg p-[1px]">
        <div className="w-full h-full bg-zinc-950 rounded-lg text-white overflow-hidden">
          <SelectionBar />
        </div>
      </div> */}
      <Grid />
      <div className="w-1/3 bg-white/30 max-w-sm rounded-r-2xl p-[1px]">
        <div className="w-full relative h-full bg-zinc-900 rounded-r-2xl text-white overflow-hidden">
          <YamlEditor />
        </div>
      </div>
    </div>
  );
}

export default App;
