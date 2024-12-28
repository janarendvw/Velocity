import { useAtom } from "jotai";
import {
  Activity,
  Backpack,
  ChevronsLeftRightEllipsis,
  Container,
  EthernetPort,
  Network,
  Rocket,
  RotateCcw,
  Server,
  TableProperties,
  Tag,
  Waypoints,
} from "lucide-react";
import React from "react";
import { NodeType, updateNodePropertyAtom } from "../../../atoms/nodes_atom";
import { viewAtom } from "../../../atoms/view_atom";

type ServiceProps = {
  node: NodeType;
};

function Service({ node }: ServiceProps) {
  const [view] = useAtom(viewAtom);
  const [, updateNodeProperty] = useAtom(updateNodePropertyAtom);
  return (
    <div className="flex flex-col pt-1 rounded-xl overflow-hidden h-full w-full">
      <div className="flex-1 px-6 pb-4 pt-2 grid grid-cols-[min-content_1fr] items-center gap-y-3 gap-x-2">
        <Container size={16} />
        <h1 className="rounded flex items-center gap-1 select-none">
          {node.name}
        </h1>
      </div>
      {view.view === "expanded" && (
        <>
          <div className="w-full h-[1px] bg-white/10" />
          <div className="flex-1 px-6 pb-4 pt-4 grid grid-cols-[min-content_1fr] items-center gap-y-3 gap-x-2">
            {node.data?.["container_name"] && (
              <>
                <Tag size={14} className="stroke-purple-500" />
                <code className="text-xs rounded text-purple-500 flex items-center gap-1">
                  {node.data["container_name"]}
                </code>
              </>
            )}
            <TableProperties size={14} className="stroke-emerald-300" />
            <input
              type="text"
              onMouseDown={(e) => e.stopPropagation()}
              className="text-xs text-emerald-300 font-mono flex items-center bg-transparent rounded w-full"
              value={node.data?.image}
              onChange={(e) =>
                updateNodeProperty({
                  id: node.id,
                  key: "image",
                  value: e.target.value,
                })
              }
            />
            {node.data?.restart && (
              <>
                <RotateCcw size={14} className="stroke-green-500" />
                <code className="text-xs rounded text-green-500 flex items-center gap-1">
                  {node.data.restart}
                </code>
              </>
            )}
            {node.data?.expose && (
              <>
                <EthernetPort size={14} className="stroke-lime-500" />
                <code className="text-xs rounded text-lime-500 flex items-center gap-1">
                  {node.data.expose.join(", ")}
                </code>
              </>
            )}
            {/* {
            node.child?.depends_on && (
              <>
                <Handshake size={14} className="stroke-red-500" />
                <code className="text-xs rounded text-red-500 flex items-center gap-1">
                  {node.child.depends_on}
                </code>
              </>
            )
          } */}
            {node.data?.healthcheck && (
              <>
                <Activity size={14} className="stroke-rose-500" />
                <code className="text-xs rounded text-rose-500 flex items-center gap-1">
                  Healthcheck active
                </code>
              </>
            )}
            {node.data?.deploy && (
              <>
                <Rocket size={14} className="stroke-orange-500" />
                <code className="text-xs rounded text-orange-500 flex items-center gap-1">
                  {node.data.deploy}
                </code>
              </>
            )}
            {node.data?.environment && (
              <>
                <Backpack size={14} className="stroke-fuchsia-500" />
                <code className="text-xs rounded text-fuchsia-500 flex items-center gap-1">
                  {node.data.environment.map((env, index) => (
                    <span key={index} className="flex items-center gap-1">
                      {Object.keys(env)}: {Object.values(env)}
                    </span>
                  ))}
                </code>
              </>
            )}
            {node.data?.volumes && (
              <>
                <Server size={14} className="stroke-amber-500" />
                <pre className="text-xs rounded text-amber-500 flex items-center gap-1 text-ellipsis line-clamp-1">
                  {node.data.volumes}
                </pre>
              </>
            )}
            {node.data?.networks && (
              <>
                <Waypoints size={14} className="stroke-pink-600" />
                <code className="text-xs rounded text-pink-600 flex items-center gap-1">
                  {node.data.networks}
                </code>
              </>
            )}
            <Network size={14} className="stroke-lime-400" />
            <code className="text-xs rounded text-lime-400 flex items-center gap-1">
              {node.ports?.length ?? 0}{" "}
              {node.ports?.length === 1 ? "port" : "ports"}
            </code>
            {node.ports?.map((port, index) => (
              <React.Fragment key={node.id + index}>
                <ChevronsLeftRightEllipsis
                  size={14}
                  className="stroke-lime-400"
                />
                <code className="text-xs rounded text-lime-400">{port}</code>
              </React.Fragment>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Service;
