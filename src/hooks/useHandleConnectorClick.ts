import { useAtom } from "jotai";
import {
  ConnectionAtom,
  connectionsAtom,
} from "../state/atoms/connections_atom";
import { ConnectorAtom } from "../state/atoms/connector_atom";
import { tempConnectionAtom } from "../state/atoms/temp_connection_atom";

export function useHandleConnectorClick() {
  const [tempConnection, setTempConnection] = useAtom(tempConnectionAtom);
  const [connections, setConnections] = useAtom(connectionsAtom);

  const handleConnectorClick = (connector: ConnectorAtom, item: any) => {
    if (!tempConnection) {
      // Eerste klik: sla de bron op
      setTempConnection({
        item,
        connector,
      });
    } else if (tempConnection.item.id === item.id) {
      // Klik op dezelfde connector: annuleer de tijdelijke verbinding
      setTempConnection(null);
    } else {
      const newConnection: ConnectionAtom = {
        connectionID: `${tempConnection.connector.id}-${connector.id}`,
        source: tempConnection,
        target: {
          item,
          connector,
        },
      };

      // Voeg de verbinding toe en reset de tijdelijke verbinding
      setConnections([...connections, newConnection]);
      setTempConnection(null);
    }
  };

  return { handleConnectorClick };
}
