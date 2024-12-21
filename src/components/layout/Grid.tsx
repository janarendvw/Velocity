import { useAtom } from "jotai";
import { AnimatePresence } from "motion/react";
import React, { useEffect, useRef } from "react";
import { connectionsAtom } from "../../state/atoms/connections_atom";
import { ServiceAtom, servicesAtom } from "../../state/atoms/services_atom";
import { systemAtom } from "../../state/atoms/system_atom";
import { VolumesAtom, volumesAtom } from "../../state/atoms/volumes_atom";
import Service from "../service/Service";
import Volume from "../volume/Volume";
import Connection from "./Connection";
import TempConnection from "./TempConnection";

function Grid() {
  const [system, setSystem] = useAtom(systemAtom);
  const [services, setservices] = useAtom(servicesAtom);
  const [volumes, setvolumes] = useAtom(volumesAtom);
  const [connections] = useAtom(connectionsAtom);
  const gridRef = useRef<HTMLDivElement>(null);

  const handleGridClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.ctrlKey) {
      const rect = e.currentTarget.getBoundingClientRect();
      const newservice: ServiceAtom = {
        id: Date.now() + "service",
        name: "REEE",
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        image: "nginx/nginx:latest",
      };
      setservices((prevservices) => {
        const updatedservices = [...prevservices, newservice];
        setSystem((prevSystem) => ({
          ...prevSystem,
          services: updatedservices,
        }));
        return updatedservices;
      });
    }
    if (e.shiftKey) {
      const rect = e.currentTarget.getBoundingClientRect();
      const newvolume: VolumesAtom = {
        id: Date.now() + "volume",
        name: "Volume",
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      setvolumes((prevvolumes) => {
        const updatedvolumes = [...prevvolumes, newvolume];
        setSystem((prevSystem) => ({
          ...prevSystem,
          volumes: updatedvolumes,
        }));
        return updatedvolumes;
      });
    }
  };

  const handleGridContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  useEffect(() => {}, [system.services]);

  return (
    <>
      <div
        onClick={handleGridClick}
        onContextMenu={handleGridContextMenu}
        ref={gridRef}
        className="relative w-full h-full border border-white/20 bg-gradient-to-br bg-gray-900 overflow-hidden rounded" 
      >
        <div
          className="w-full h-full rounded-2xl absolute left-0 top-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,245,0.1) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        />

        <AnimatePresence>
          {services.map((service) => (
            <Service key={service.id} service={service} />
          ))}
          {volumes.map((volume) => (
            <Volume key={volume.id} volume={volume} />
          ))}
        </AnimatePresence>

        <div className="text-white/40 absolute bottom-4 left-4">
          <span className="bg-blue-500/20 text-blue-500 px-1 rounded">
            SERVICE
          </span>{" "}
          = CTRL + CLICK <br />{" "}
          <span className="bg-amber-500/20 text-amber-500 px-1 rounded">
            VOLUME
          </span>{" "}
          = SHIFT + CLICK
        </div>
      </div>

      <svg className="absolute w-full h-full pointer-events-none">
        <AnimatePresence>
          {connections.map((connection) => (
            <Connection
              key={connection.connectionID}
              source={connection.source}
              target={connection.target}
            />
          ))}{" "}
          <TempConnection />
        </AnimatePresence>
      </svg>
    </>
  );
}

export default Grid;
