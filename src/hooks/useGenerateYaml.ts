import { useAtomValue } from "jotai";
import yaml from "js-yaml";
import { nodesAtom } from "../atoms/nodes_atom";

export const useGenerateYaml = () => {
  const nodes = useAtomValue(nodesAtom); // Alleen lezen, geen setter nodig
  const services = nodes.filter((node) => node.type === "service");
  const volumes = nodes.filter((node) => node.type === "volume");

  // Maak een object met servicenaam als sleutel
  const servicesObject = services.reduce(
    (
      acc: { [key: string]: { image: string | undefined; ports?: any } },
      service
    ) => {
      acc[service.name] = {
        image: service.child?.image,
        ports: service.ports,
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
