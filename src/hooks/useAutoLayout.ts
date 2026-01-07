import { useAtom } from "jotai";
import { useCallback } from "react";
import { edgesAtom } from "../atoms/edges_atom";
import { nodesAtom, NodeType } from "../atoms/nodes_atom";
import { viewAtom } from "../atoms/view_atom";

type Position = { x: number; y: number };

export const useAutoLayout = () => {
  const [nodes, setNodes] = useAtom(nodesAtom);
  const [edges] = useAtom(edgesAtom);
  const [view] = useAtom(viewAtom);

  // Get node dimensions
  const getNodeSize = (node: NodeType) => ({
    width: node.width || 280,
    height: node.height || 120,
  });

  // Check if two nodes overlap
  const nodesOverlap = (
    pos1: Position,
    size1: { width: number; height: number },
    pos2: Position,
    size2: { width: number; height: number },
    padding: number = 40
  ) => {
    return !(
      pos1.x + size1.width + padding < pos2.x ||
      pos2.x + size2.width + padding < pos1.x ||
      pos1.y + size1.height + padding < pos2.y ||
      pos2.y + size2.height + padding < pos1.y
    );
  };

  // Force-directed layout with proper collision detection
  const autoLayout = useCallback(() => {
    if (nodes.length === 0) return;

    const width = view.gridWidth || 1400;
    const height = view.gridHeight || 900;
    const padding = 60;
    const nodeSpacing = 80; // Minimum space between nodes

    // Separate services and volumes
    const serviceNodes = nodes.filter((n) => n.type === "service");
    const volumeNodes = nodes.filter((n) => n.type === "volume");

    // Initialize positions
    const positions: Map<string, Position> = new Map();
    const sizes: Map<string, { width: number; height: number }> = new Map();

    // Store sizes
    nodes.forEach((node) => {
      sizes.set(node.name, getNodeSize(node));
    });

    // Start with a spread-out circular layout for services
    const serviceCount = serviceNodes.length;
    const centerX = width / 2;
    const centerY = height / 2.5;
    const radius = Math.min(width, height) * 0.4;

    serviceNodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / serviceCount - Math.PI / 2;
      const size = sizes.get(node.name)!;
      positions.set(node.name, {
        x: centerX + radius * Math.cos(angle) - size.width / 2,
        y: centerY + radius * Math.sin(angle) - size.height / 2,
      });
    });

    // Place volumes at the bottom with proper spacing
    const volumeStartY = height - 200;
    const volumeHorizontalSpacing = 60;

    // Calculate total width needed for volumes
    let totalVolumeWidth = 0;
    volumeNodes.forEach((node) => {
      totalVolumeWidth += sizes.get(node.name)!.width + volumeHorizontalSpacing;
    });
    totalVolumeWidth -= volumeHorizontalSpacing;

    // Start position to center volumes
    let volumeX = Math.max(padding, (width - totalVolumeWidth) / 2);

    volumeNodes.forEach((node) => {
      const size = sizes.get(node.name)!;
      positions.set(node.name, {
        x: volumeX,
        y: volumeStartY,
      });
      volumeX += size.width + volumeHorizontalSpacing;
    });

    // Build adjacency
    const adjacency: Map<string, Set<string>> = new Map();
    nodes.forEach((n) => adjacency.set(n.name, new Set()));
    edges.forEach((e) => {
      if (positions.has(e.source) && positions.has(e.target)) {
        adjacency.get(e.source)?.add(e.target);
        adjacency.get(e.target)?.add(e.source);
      }
    });

    // Force simulation - only for service nodes
    const iterations = 100;

    for (let iter = 0; iter < iterations; iter++) {
      const forces: Map<string, { fx: number; fy: number }> = new Map();
      serviceNodes.forEach((n) => forces.set(n.name, { fx: 0, fy: 0 }));

      const temp = 1 - iter / iterations;

      // Repulsion between all service nodes
      for (let i = 0; i < serviceNodes.length; i++) {
        for (let j = i + 1; j < serviceNodes.length; j++) {
          const nodeA = serviceNodes[i];
          const nodeB = serviceNodes[j];
          const posA = positions.get(nodeA.name)!;
          const posB = positions.get(nodeB.name)!;
          const sizeA = sizes.get(nodeA.name)!;
          const sizeB = sizes.get(nodeB.name)!;

          const centerAx = posA.x + sizeA.width / 2;
          const centerAy = posA.y + sizeA.height / 2;
          const centerBx = posB.x + sizeB.width / 2;
          const centerBy = posB.y + sizeB.height / 2;

          const dx = centerBx - centerAx;
          const dy = centerBy - centerAy;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;

          // Minimum distance to avoid overlap
          const minDist = (sizeA.width + sizeB.width) / 2 + nodeSpacing;

          if (dist < minDist) {
            const force = ((minDist - dist) / dist) * 0.5;
            const fx = dx * force;
            const fy = dy * force;

            forces.get(nodeA.name)!.fx -= fx;
            forces.get(nodeA.name)!.fy -= fy;
            forces.get(nodeB.name)!.fx += fx;
            forces.get(nodeB.name)!.fy += fy;
          }
        }
      }

      // Attraction for connected nodes (but not too close)
      edges.forEach((edge) => {
        if (edge.type === "volume") return;
        const posA = positions.get(edge.source);
        const posB = positions.get(edge.target);
        if (!posA || !posB) return;

        const sizeA = sizes.get(edge.source);
        const sizeB = sizes.get(edge.target);
        if (!sizeA || !sizeB) return;

        const centerAx = posA.x + sizeA.width / 2;
        const centerAy = posA.y + sizeA.height / 2;
        const centerBx = posB.x + sizeB.width / 2;
        const centerBy = posB.y + sizeB.height / 2;

        const dx = centerBx - centerAx;
        const dy = centerBy - centerAy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        const idealDist = 350;
        if (dist > idealDist) {
          const force = (dist - idealDist) * 0.001;
          const fx = dx * force;
          const fy = dy * force;

          if (forces.has(edge.source)) {
            forces.get(edge.source)!.fx += fx;
            forces.get(edge.source)!.fy += fy;
          }
          if (forces.has(edge.target)) {
            forces.get(edge.target)!.fx -= fx;
            forces.get(edge.target)!.fy -= fy;
          }
        }
      });

      // Apply forces
      serviceNodes.forEach((node) => {
        const pos = positions.get(node.name)!;
        const size = sizes.get(node.name)!;
        const force = forces.get(node.name)!;

        pos.x += force.fx * temp;
        pos.y += force.fy * temp;

        // Keep within bounds
        pos.x = Math.max(padding, Math.min(width - size.width - padding, pos.x));
        pos.y = Math.max(padding, Math.min(height - size.height - padding - 250, pos.y));
      });
    }

    // Apply positions
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        const pos = positions.get(node.name);
        if (!pos) return node;
        return { ...node, x: Math.round(pos.x), y: Math.round(pos.y) };
      })
    );
  }, [nodes, edges, view.gridWidth, view.gridHeight, setNodes]);

  // Hierarchical layout
  const hierarchicalLayout = useCallback(() => {
    if (nodes.length === 0) return;

    const width = view.gridWidth || 1400;
    const height = view.gridHeight || 900;
    const padding = 60;
    const horizontalSpacing = 100;
    const verticalSpacing = 180;

    const serviceNodes = nodes.filter((n) => n.type === "service");
    const volumeNodes = nodes.filter((n) => n.type === "volume");

    const sizes: Map<string, { width: number; height: number }> = new Map();
    nodes.forEach((node) => sizes.set(node.name, getNodeSize(node)));

    // Build dependency graph
    const dependsOn: Map<string, Set<string>> = new Map();
    serviceNodes.forEach((n) => dependsOn.set(n.name, new Set()));

    edges.forEach((e) => {
      if (e.type !== "volume" && dependsOn.has(e.source)) {
        dependsOn.get(e.source)?.add(e.target);
      }
    });

    // Calculate levels using BFS from root nodes
    const levels: Map<string, number> = new Map();
    const inDegree: Map<string, number> = new Map();

    serviceNodes.forEach((n) => inDegree.set(n.name, 0));
    edges.forEach((e) => {
      if (e.type !== "volume" && inDegree.has(e.target)) {
        inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
      }
    });

    // Find root nodes (nodes with no incoming edges in our edge set)
    const roots = serviceNodes.filter((n) => (inDegree.get(n.name) || 0) === 0);

    // BFS to assign levels
    const queue: { name: string; level: number }[] = roots.map((n) => ({
      name: n.name,
      level: 0,
    }));
    const visited = new Set<string>();

    while (queue.length > 0) {
      const { name, level } = queue.shift()!;
      if (visited.has(name)) continue;
      visited.add(name);
      levels.set(name, level);

      const deps = dependsOn.get(name) || new Set();
      deps.forEach((dep) => {
        if (!visited.has(dep)) {
          queue.push({ name: dep, level: level + 1 });
        }
      });
    }

    // Handle disconnected nodes
    serviceNodes.forEach((n) => {
      if (!levels.has(n.name)) {
        levels.set(n.name, 0);
      }
    });

    // Group by level
    const levelGroups: Map<number, NodeType[]> = new Map();
    serviceNodes.forEach((n) => {
      const level = levels.get(n.name) || 0;
      if (!levelGroups.has(level)) levelGroups.set(level, []);
      levelGroups.get(level)!.push(n);
    });

    const maxLevel = Math.max(...Array.from(levels.values()), 0);
    const positions: Map<string, Position> = new Map();

    // Position each level
    levelGroups.forEach((nodesInLevel, level) => {
      const y = padding + level * verticalSpacing;

      // Calculate total width needed for this level
      let totalWidth = 0;
      nodesInLevel.forEach((node) => {
        totalWidth += sizes.get(node.name)!.width + horizontalSpacing;
      });
      totalWidth -= horizontalSpacing;

      // Center the level
      let startX = Math.max(padding, (width - totalWidth) / 2);

      nodesInLevel.forEach((node) => {
        const size = sizes.get(node.name)!;
        positions.set(node.name, { x: startX, y });
        startX += size.width + horizontalSpacing;
      });
    });

    // Position volumes at the bottom
    const volumeY = padding + (maxLevel + 1) * verticalSpacing + 50;
    let totalVolumeWidth = 0;
    volumeNodes.forEach((node) => {
      totalVolumeWidth += sizes.get(node.name)!.width + horizontalSpacing;
    });
    totalVolumeWidth -= horizontalSpacing;

    let volumeStartX = Math.max(padding, (width - totalVolumeWidth) / 2);
    volumeNodes.forEach((node) => {
      const size = sizes.get(node.name)!;
      positions.set(node.name, { x: volumeStartX, y: volumeY });
      volumeStartX += size.width + horizontalSpacing;
    });

    // Apply positions
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        const pos = positions.get(node.name);
        if (!pos) return node;
        return { ...node, x: Math.round(pos.x), y: Math.round(pos.y) };
      })
    );
  }, [nodes, edges, view.gridWidth, view.gridHeight, setNodes]);

  return { autoLayout, hierarchicalLayout };
};
