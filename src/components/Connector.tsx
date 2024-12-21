// Connector.tsx

import { useAtom } from "jotai";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useHandleConnectorClick } from "../hooks/useHandleConnectorClick";
import { useUpdateConnectionPositions } from "../hooks/useUpdateConnectionPositions";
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

  // ✅ Roep de custom hook HIER aan, bovenaan de component
  const updateConnectionPositions = useUpdateConnectionPositions();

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

  // ✅ Nu roepen we de geretourneerde functie "updateConnectionPositions"
  //    vanuit de effect aan. De hook zelf staat buiten de effect.
  useEffect(() => {
    // Wacht een frame tot de DOM is geüpdatet
    const rAF = requestAnimationFrame(() => {
      if (!connectorRef.current) return;
      const rect = connectorRef.current.getBoundingClientRect();
      updateConnectionPositions(connectorId.current, {
        x: rect.left,
        y: rect.top,
      });
    });

    return () => cancelAnimationFrame(rAF);
  }, [connectorRef.current]);

  return (
    <div
      onMouseDown={handleClick}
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
