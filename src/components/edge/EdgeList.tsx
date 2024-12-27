import { useAtom } from "jotai";
import { edgesAtom } from "../../atoms/edges_atom";

type Props = {};

function EdgeList({}: Props) {
  const [edges] = useAtom(edgesAtom);
  return (
    <div>
      {edges.map((edge) => (
        <div key={edge.id} className="flex flex-col gap-1">
          {edge.id} - {edge.source} - {edge.target}
        </div>
      ))}
    </div>
  );
}

export default EdgeList;
