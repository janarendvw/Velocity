import { useAtom } from "jotai";
import { useMemo, useRef, useCallback } from "react";
import { useHandleConnectorClick } from "../hooks/useHandleConnectorClick";
import { connectionsAtom } from "../state/atoms/connections_atom";
import { ServiceAtom } from "../state/atoms/services_atom";
import { VolumesAtom } from "../state/atoms/volumes_atom";

type ConnectorProps = {
  item: ServiceAtom | VolumesAtom;
  position: { x: number; y: number };
};

function Connector({ item, position }: ConnectorProps) {
  const connectorRef = useRef<HTMLDivElement>(null);
  const connectorId = useRef<string>(
    `connector-${Date.now()}-${Math.random()}`
  );
  const { handleConnectorClick } = useHandleConnectorClick();

  const [connections] = useAtom(connectionsAtom);
  const hasConnections = useMemo(() => {
    return connections.some(
      (connection) =>
        connection.source.connector.id === connectorId.current ||
        connection.target.connector.id === connectorId.current
    );
  }, [connections]);

  const handleClick = useCallback((): void => {
    if (!connectorRef.current) return;
    const connectorRect = connectorRef.current.getBoundingClientRect();
    handleConnectorClick(
      {
        id: connectorId.current,
        x: connectorRect.left + connectorRect.width / 2 || 0,
        y: connectorRect.top + connectorRect.height / 2 || 0,
      },
      item
    );
  }, [handleConnectorClick, item]);

  return (
    <div
      onClick={handleClick}
      ref={connectorRef}
      style={{ left: position.x, top: position.y }}
      className={`absolute border-2 w-3 h-3 ${
        !hasConnections
          ? "border-blue-500"
          : "bg-emerald-300 border-emerald-300/40"
      } rounded cursor-pointer`}
    />
  );
}

export default Connector;
