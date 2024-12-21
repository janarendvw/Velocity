// useUpdateConnectionPositions.ts

import { useAtom } from "jotai";
import { useCallback } from "react";
import { ConnectorPosition } from "../components/service/Service";
import { connectionsAtom } from "../state/atoms/connections_atom";

/**
 * Deze hook geeft een functie terug waarmee je
 * de positie van de connecties kunt bijwerken.
 */
export function useUpdateConnectionPositions() {
  const [connections, setConnections] = useAtom(connectionsAtom);

  const updatePositions = useCallback(
    (connectorId: string, position: ConnectorPosition) => {
      const connectionsToUpdate = connections.filter(
        (connection) =>
          connection.source.connector.id === connectorId ||
          connection.target.connector.id === connectorId
      );

      const updatedConnections = connectionsToUpdate.map((connection) => {
        if (connection.source.connector.id === connectorId) {
          return {
            ...connection,
            source: {
              ...connection.source,
              connector: {
                ...connection.source.connector,
                x: position.x,
                y: position.y,
              },
            },
          };
        }

        return {
          ...connection,
          target: {
            ...connection.target,
            connector: {
              ...connection.target.connector,
              x: position.x,
              y: position.y,
            },
          },
        };
      });
    },
    [connections, setConnections]
  );

  return updatePositions;
}
