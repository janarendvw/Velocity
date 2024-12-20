import { useSetAtom } from "jotai";
import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { connectionsAtom } from "../../state/atoms/connections_atom";
import { volumesAtom, VolumesAtom } from "../../state/atoms/volumes_atom";
import Connector from "../Connector";

type VolumeProps = {
  volume: VolumesAtom;
};

function Volume({ volume }: VolumeProps) {
  const setVolumes = useSetAtom(volumesAtom);
  const setConnections = useSetAtom(connectionsAtom);
  const [connectorPosition, setConnectorPosition] = useState({
    x: 0,
    y: 0,
  });
  const volumeRef = useRef<HTMLDivElement>(null);
  const [volumePosition, setvolumePosition] = useState({
    x: volume.x,
    y: volume.y,
  });

  const handleRightClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setVolumes((prevvolumes) => {
      const updatedvolumes = prevvolumes.filter((s) => s.id !== volume.id);
      return updatedvolumes;
    });
    setConnections((prevConnections) => {
      const updatedConnections = prevConnections.filter(
        (c) => c.source.item.id !== volume.id && c.target.item.id !== volume.id
      );
      return updatedConnections;
    });
  };

  useLayoutEffect(() => {
    if (volumeRef.current) {
      volumeRef.current.style.left = `${
        volume.x - volumeRef.current.offsetWidth / 2
      }px`;
      volumeRef.current.style.top = `${
        volume.y - volumeRef.current.offsetHeight / 2
      }px`;

      setConnectorPosition({
        x: volumeRef.current.clientLeft + volumeRef.current.offsetWidth / 2,
        y: volumeRef.current.clientTop - 20,
      });
    }
  }, [volume.x, volume.y]);

  return (
    <motion.div
      drag
      dragMomentum={false}
      ref={volumeRef}
      initial={{ scale: 0, opacity: 0, filter: "blur(30px)" }}
      animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, filter: "blur(30px)", scale: 0.5 }}
      onContextMenu={handleRightClick}
      style={{
        position: "absolute",
      }}
      className="absolute bg-gradient-to-b from-lime-500 to-amber-600 bg-200% bg-center p-[1px] rounded-xl w-fit z-10"
    >
      <Connector position={connectorPosition} item={volume} />

      <motion.div className="cursor-grab">
        <div className="w-full h-12 bg-amber-500 rounded-t-xl grid grid-cols-1 p-2 gap-0.5">
          {Array(1)
            .fill(0)
            .map(() => (
              <div className="w-full h-full bg-gradient-to-br from-amber-500 to-amber-700 bg-center bg-200% border-[3px] border-amber-400 rounded-sm" />
            ))}
        </div>
        <div className="px-3 pb-3 pt-3 flex flex-col gap-4 text-white bg-gray-950 rounded-b-xl relative">
          <div className="font-semibold">{volume.name}</div>
          <span className="text-sm rounded cursor-text font-mono bg-gray-900 px-1.5 py-0.5 border border-white/10 w-fit">
            {volume.id}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Volume;
