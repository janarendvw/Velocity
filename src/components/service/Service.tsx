import { useAtom, useSetAtom } from "jotai";
import { motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { connectionsAtom } from "../../state/atoms/connections_atom";
import { selectedItemAtom } from "../../state/atoms/selected_item_atom";
import { ServiceAtom, servicesAtom } from "../../state/atoms/services_atom";
import Connector from "../Connector";
import Container from "./Container";

type ServiceProps = {
  service: ServiceAtom;
};

export type ConnectorPosition = {
  x: number;
  y: number;
};

function Service({ service }: ServiceProps) {
  const [connections, setConnections] = useAtom(connectionsAtom);
  const [isSelected, setIsSelected] = useState(false);
  const setServices = useSetAtom(servicesAtom);
  const [selectedItem, setSelectedItem] = useAtom(selectedItemAtom);
  const serviceRef = useRef<HTMLDivElement>(null);
  const [servicePosition, setservicePosition] = useState({
    x: service.x,
    y: service.y,
  });
  const [connectorPositions, setConnectorPositions] = useState<
    ConnectorPosition[]
  >([
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]);

  const handleRightClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setServices((prevServices) => {
      const updatedServices = prevServices.filter((s) => s.id !== service.id);
      return updatedServices;
    });

    setConnections((prevConnections) => {
      const updatedConnections = prevConnections.filter(
        (c) =>
          c.source.item.id !== service.id && c.target.item.id !== service.id
      );
      return updatedConnections;
    });
  };

  const handleLeftClick = () => {
    setSelectedItem({ item: service, type: "service" });
  };

  useLayoutEffect(() => {
    if (serviceRef.current) {
      serviceRef.current.style.left = `${
        service.x - serviceRef.current.offsetWidth / 2
      }px`;
      serviceRef.current.style.top = `${
        service.y - serviceRef.current.offsetHeight / 2
      }px`;
      setConnectorPositions([
        {
          x: serviceRef.current.clientLeft - 20,
          y: serviceRef.current.clientTop + serviceRef.current.offsetHeight / 2,
        },
        {
          x: serviceRef.current.clientLeft + serviceRef.current.offsetWidth / 2,
          y: serviceRef.current.clientTop - 20,
        },
        {
          x:
            serviceRef.current.clientLeft + serviceRef.current.offsetWidth + 10,
          y: serviceRef.current.clientTop + serviceRef.current.offsetHeight / 2,
        },
        {
          x: serviceRef.current.clientLeft + serviceRef.current.offsetWidth / 2,
          y:
            serviceRef.current.clientTop + serviceRef.current.offsetHeight + 10,
        },
      ]);
    }
  }, [service.x, service.y]);

  useEffect(() => {
    if (selectedItem?.item.id === service.id) {
      setIsSelected(true);
    }

    return () => {
      setIsSelected(false);
    };
  }, [selectedItem, selectedItem?.item.id, service.id]);

  useEffect(() => {
    if (!serviceRef.current) return;
    setConnectorPositions([
      {
        x: serviceRef.current.clientLeft - 20,
        y: serviceRef.current.clientTop + serviceRef.current.offsetHeight / 2,
      },
      {
        x: serviceRef.current.clientLeft + serviceRef.current.offsetWidth / 2,
        y: serviceRef.current.clientTop - 20,
      },
      {
        x: serviceRef.current.clientLeft + serviceRef.current.offsetWidth + 10,
        y: serviceRef.current.clientTop + serviceRef.current.offsetHeight / 2,
      },
      {
        x: serviceRef.current.clientLeft + serviceRef.current.offsetWidth / 2,
        y: serviceRef.current.clientTop + serviceRef.current.offsetHeight + 10,
      },
    ]);
  }, [servicePosition]);

  return (
    <motion.div
      drag
      onDrag={(e, info) => {
        setservicePosition(info.point);
      }}
      dragMomentum={false}
      ref={serviceRef}
      initial={{ scale: 0, opacity: 0, filter: "blur(30px)" }}
      animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: "blur(30px)", scale: 0.5 }}
      onClick={handleLeftClick}
      onContextMenu={handleRightClick}
      className={` outline-emerald-600 absolute ${
        isSelected ? "outline-dashed outline-2" : "p-0"
      } bg-200% bg-center rounded-xl z-10 w-fit`}
    >
      <Connector position={connectorPositions[0]} item={service} />
      <Connector position={connectorPositions[1]} item={service} />
      <Connector position={connectorPositions[2]} item={service} />
      <Connector position={connectorPositions[3]} item={service} />

      <motion.div className={`cursor-grab `}>
        <Container />
        <div className="px-3 pb-3 pt-3 flex flex-col gap-4 text-white bg-gray-950 rounded-b-xl relative">
          <div className="w-14 h-14 bg-gray-800 rounded-full border-blue-600 border-2 absolute top-0 right-3 -translate-y-1/2 flex items-center justify-center pointer-events-none">
            <img src="/nginx.png" alt="NginX" />
          </div>
          <div className="font-semibold">{service.name}</div>
          <span className="text-sm rounded cursor-text font-mono bg-gray-900 px-1.5 py-0.5 border border-white/10 w-fit">
            {service.image}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Service;
