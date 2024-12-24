import { useAtom } from "jotai";
import {
  Activity,
  Backpack,
  Container,
  EthernetPort,
  GripHorizontal,
  Rocket,
  RotateCcw,
  Server,
  TableProperties,
  Tag,
  Waypoints,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NodeType, updateNodePropertyAtom } from "../../../atoms/nodes_atom";
import { viewAtom } from "../../../atoms/view_atom";

type ServiceProps = {
  node: NodeType;
};

function Service({ node }: ServiceProps) {
  const [view] = useAtom(viewAtom);
  const [, updateNodeProperty] = useAtom(updateNodePropertyAtom);
  return (
    <div className="flex flex-col rounded-xl overflow-hidden h-full w-full">
      <div className="flex-1 bg-blue-500/70 p-1 flex items-center justify-center">
        <GripHorizontal size={16} />
      </div>
      <div className="flex-1 px-6 pt-4 pb-3 grid grid-cols-[min-content_1fr] items-center gap-y-3 gap-x-2">
        <Container size={16} />
        <input
          type="text"
          onMouseDown={(e) => e.stopPropagation()}
          className="capitalize text-sm font-mono font-semibold w-full bg-transparent rounded rounded-r"
          value={node.name}
          onChange={(e) =>
            updateNodeProperty({
              id: node.id,
              key: "name",
              value: e.target.value,
            })
          }
        />
      </div>
      <div className="w-full h-[1px] bg-white/10" />
      <AnimatePresence mode="popLayout">
        {view.view === "expanded" && (
          <motion.div
            initial={{
              y: "-100%",
              opacity: 0,
            }}
            animate={{
              y: 0,
              opacity: 1,
            }}
            exit={{
              y: "-100%",
              opacity: 0,
            }}
            className="flex-1 px-6 pb-4 pt-2 grid grid-cols-[min-content_1fr] items-center gap-y-3 gap-x-2"
          >
            {node.child?.["container_name"] && (
              <>
                <Tag size={16} className="stroke-purple-500" />
                <code className="text-sm rounded text-purple-500 flex items-center gap-1">
                  {node.child["container_name"]}
                </code>
              </>
            )}
            <TableProperties size={16} className="stroke-emerald-300" />
            <input
              type="text"
              onMouseDown={(e) => e.stopPropagation()}
              className="text-sm text-emerald-300 font-mono flex items-center bg-transparent rounded w-full"
              value={node.child?.image}
              onChange={(e) =>
                updateNodeProperty({
                  id: node.id,
                  key: "image",
                  value: e.target.value,
                })
              }
            />
            {node.child?.restart && (
              <>
                <RotateCcw size={16} className="stroke-green-500" />
                <code className="text-sm rounded text-green-500 flex items-center gap-1">
                  {node.child.restart}
                </code>
              </>
            )}
            {node.child?.expose && (
              <>
                <EthernetPort size={16} className="stroke-lime-500" />
                <code className="text-sm rounded text-lime-500 flex items-center gap-1">
                  {node.child.expose.join(", ")}
                </code>
              </>
            )}
            {/* {
            node.child?.depends_on && (
              <>
                <Handshake size={16} className="stroke-red-500" />
                <code className="text-sm rounded text-red-500 flex items-center gap-1">
                  {node.child.depends_on}
                </code>
              </>
            )
          } */}
            {node.child?.healthcheck && (
              <>
                <Activity size={16} className="stroke-rose-500" />
                <code className="text-sm rounded text-rose-500 flex items-center gap-1">
                  Healthcheck active
                </code>
              </>
            )}
            {node.child?.deploy && (
              <>
                <Rocket size={16} className="stroke-orange-500" />
                <code className="text-sm rounded text-orange-500 flex items-center gap-1">
                  {node.child.deploy}
                </code>
              </>
            )}
            {node.child?.environment && (
              <>
                <Backpack size={16} className="stroke-fuchsia-500" />
                <code className="text-sm rounded text-fuchsia-500 flex items-center gap-1">
                  {node.child.environment.map((env, index) => (
                    <span key={index} className="flex items-center gap-1">
                      {Object.keys(env)}: {Object.values(env)}
                    </span>
                  ))}
                </code>
              </>
            )}
            {node.child?.volumes && (
              <>
                <Server size={16} className="stroke-amber-500" />
                <pre className="text-sm rounded text-amber-500 flex items-center gap-1 text-ellipsis line-clamp-1">
                  {node.child.volumes}
                </pre>
              </>
            )}
            {node.child?.networks && (
              <>
                <Waypoints size={16} className="stroke-pink-600" />
                <code className="text-sm rounded text-pink-600 flex items-center gap-1">
                  {node.child.networks}
                </code>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Service;
