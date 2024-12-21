import { useAtom } from "jotai";
import ConnectionList from "./components/layout/ConnectionList";
import Grid from "./components/layout/Grid";
import ServiceList from "./components/service/ServiceList";
import { selectedItemAtom } from "./state/atoms/selected_item_atom";

function App() {
  const selectedItem = useAtom(selectedItemAtom);
  return (
    <div className="w-screen h-screen bg-slate-950 flex gap-1 overflow-hidden">
      <Grid />
      <div className="w-1/4 bg-gradient-to-br from-purple-500 to-rose-500 rounded p-[1px]">
        <div className="w-full h-full bg-slate-900 rounded">
          <div className="text-white/40 p-4">Selected Item:</div>
          <div className="text-white/40 p-4">
            {selectedItem[0] ? selectedItem[0].item.name : "None"}
          </div>
          <ServiceList />
          <ConnectionList />
        </div>
      </div>
    </div>
  );
}

export default App;
