import { useAtom } from "jotai";
import { connectionsAtom } from "../../state/atoms/connections_atom";

type Props = {};

function ConnectionList({}: Props) {
  const [connectionArray] = useAtom(connectionsAtom);
  return (
    <div>
      {connectionArray.map((connection) => {
        return (
          <div className="text-white mb-4" key={connection.connectionID}>
            <div>
              {connection.source.item.id} - {connection.target.item.id}
            </div>

            <div className="text-sm text-white/50">
              {connection.source.connector.id} -{" "}
              {connection.target.connector.id}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ConnectionList;
