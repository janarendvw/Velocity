import { useAtomValue } from "jotai";
import yaml from "js-yaml";
import { nodesAtom, NodeType } from "../atoms/nodes_atom";

export const useGenerateYaml = () => {
  const nodes = useAtomValue(nodesAtom); // Alleen lezen, geen setter nodig
  const services = nodes.filter((node) => node.type === "service") as NodeType[];
  const volumes = nodes.filter((node) => node.type === "volume") as NodeType[];

  // Maak een object met servicenaam als sleutel
  const servicesObject = services.reduce(
    (
      acc: { [key: string]: any},
      service
    ) => {
      acc[service.name] = {
        image: service.child?.image,
        ports: service.ports,
        "container_name": service.child?.["container_name"],
        "depends_on": service.child?.["depends_on"],
        restart: service.child?.restart,
        expose: service.child?.expose,
        healthcheck: service.child?.healthcheck,
        deploy: service.child?.deploy,
        environment: service.child?.environment,
        volumes: service.child?.volumes,
        networks: service.child?.networks,
      };
      return acc;
    },
    {}
  );

  const volumesObject = volumes.reduce(
    (
      acc: {
        [key: string]: {
          mountPath: string | undefined;
          driver: string | undefined;
        };
      },
      volume
    ) => {
      acc[volume.name] = {
        mountPath: volume.child?.mountPath,
        driver: volume.child?.driver,
      };
      return acc;
    },
    {}
  );

  // Genereer YAML
  let yamlString = yaml.dump(
    {
      services: servicesObject,
      volumes: volumesObject,
    },
    { indent: 2 }
  );

  return yamlString;
};
