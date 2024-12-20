import { motion } from "motion/react";
import { ConnectionAtom } from "../../state/atoms/connections_atom";

type ConnectionProps = {
  source: ConnectionAtom["source"];
  target: ConnectionAtom["target"];
};

function Connection({ source, target }: ConnectionProps) {
  const pathD = `M ${source.connector.x} ${source.connector.y} L ${target.connector.x} ${target.connector.y}`;

  return (
    <svg className="absolute left-0 top-0 w-full h-full pointer-events-none">
      <motion.path
        style={{ willChange: "stroke-dashoffset" }}
        d={pathD}
        fill="none"
        stroke={
          target.item.id.includes("volume") || source.item.id.includes("volume")
            ? "#FFAA55"
            : "#55FFAA"
        }
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        exit={{ pathLength: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      />
    </svg>
  );
}

export default Connection;
