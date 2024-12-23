import { useAtom } from "jotai";
import jsyaml from "js-yaml";
import { nodesAtom } from "../atoms/nodes_atom";

export const useParseYaml = () => {
  const [nodes] = useAtom(nodesAtom);
  const parseYaml = (yamlString: string) => {
    const parsedYaml = jsyaml.load(yamlString) as {
      services: { [key: string]: { image: string | undefined; ports?: any } };
      volumes: {
        [key: string]: {
          mountPath: string | undefined;
          driver: string | undefined;
        };
      };
    };
    const services = Object.entries(parsedYaml.services).map(
      ([name, service]) => {
        const node = nodes.find((node) => node.name === name);
        return {
          ...node,
          child: {
            image: service.image,
            ports: service.ports,
          },
        };
      }
    );
    const volumes = Object.entries(parsedYaml.volumes).map(([name, volume]) => {
      const node = nodes.find((node) => node.name === name);
      return {
        ...node,
        child: {
          mountPath: volume.mountPath,
          driver: volume.driver,
        },
      };
    });
    return { services, volumes };
  };
  return { parseYaml };
};
