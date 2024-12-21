import { useAtom } from "jotai";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { tempConnectionAtom } from "../../state/atoms/temp_connection_atom";

function TempConnection() {
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [sourceX, setSourceX] = useState(0);
  const [sourceY, setSourceY] = useState(0);

  const [tempConnection] = useAtom(tempConnectionAtom);

  const mouseMove = (e: MouseEvent) => {
    setMouseX(e.x);
    setMouseY(e.clientY);
  };

  useEffect(() => {
    if (tempConnection) {
      setSourceX(tempConnection.connector.x);
      setSourceY(tempConnection.connector.y);
    }
  }, [tempConnection]);

  useEffect(() => {
    window.addEventListener("mousemove", mouseMove);

    return () => {
      window.removeEventListener("mousemove", mouseMove);
    };
  }, []);

  const pathD = `M ${sourceX} ${sourceY} L ${mouseX} ${mouseY}`;

  if (!tempConnection) return null;
  return (
    <motion.path
      style={{ willChange: "stroke-dashoffset" }}
      d={pathD}
      fill="none"
      stroke="#FFFFFF50"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      strokeDasharray={5}
    />
  );
}

export default TempConnection;
