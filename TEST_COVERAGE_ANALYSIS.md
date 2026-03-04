# Test Coverage Analysis — Velocity

## Current State: Zero Test Coverage

The Velocity codebase currently has **no test files, no test framework configured, and no testing dependencies installed**. There is no CI/CD pipeline to enforce test runs either. This means the entire application (~2,166 lines across 29 source files) is completely untested.

## Recommended Test Framework Setup

Since this is a Vite + React + TypeScript project, the natural choice is:

| Tool | Purpose |
|---|---|
| **Vitest** | Test runner (native Vite integration, same config) |
| **@testing-library/react** | Component testing |
| **jsdom** | DOM environment for unit tests |

## Priority Areas for Test Coverage

Ranked from highest to lowest impact:

### 1. YAML Parsing Logic — `src/hooks/useParseYaml.ts` (Critical)

This is the core input pathway of the application. It takes raw YAML strings and converts them into the internal node/edge graph representation. Bugs here corrupt the entire application state.

**What to test:**
- Parsing a valid `docker-compose.yml` with services, volumes, and networks
- Handling `#edge:` and `#volume:` comment syntax (including description and color metadata after `|` separators)
- Updating existing nodes vs. creating new ones (position preservation)
- Edge cases: empty volumes (`null` values), missing fields, malformed YAML
- Volume nodes created from `#volume:` comments when not declared in the `volumes:` section

**Example risk:** The comment-parsing regex `^#(edge|volume):.*$` and the `split("|")` logic for description/color extraction are fragile and untested. A single extra space or unexpected character could silently break edge metadata.

### 2. YAML Generation Logic — `src/hooks/useGenerateYaml.ts` (Critical)

This is the core output pathway — it serializes the graph back to YAML. If this breaks, users lose their work.

**What to test:**
- Round-trip fidelity: `parse(generate(state)) === state`
- Correct separation of bind-mount volumes (with `mountPath`/`driver`) vs. named volumes (`null` config)
- Edge comment generation with the `#edge:`/`#volume:` prefix, description, and color fields
- `isVolumeEdge` detection logic (checking both source and target node types)
- Handling of services with all optional fields vs. minimal services

**Example risk:** The edge comment generation (lines 95-109) has a subtle bug — when `description` is empty but `color` is set, it produces `#edge: a -> b |  | #ff0000` (note the extra space). The parser may not handle this correctly on re-import.

### 3. Node Atom State Management — `src/atoms/nodes_atom.tsx` (High)

These are write atoms that mutate the core application state. They are pure logic (no rendering) and easy to unit-test.

**What to test:**
- `createNodeAtom`: generates unique IDs, correct naming (`service-N` / `volume-N`)
- `deleteNodeAtom`: removes the correct node by ID
- `updateNodePositionAtom`: updates x/y for the right node, leaves others unchanged
- `updateNodeSizeAtom`: updates width/height correctly
- `updateNodePropertyAtom`: correctly routes `image`/`mountPath`/`driver` to `node.data` vs. `name`/`ports` to the node root

**Example risk:** `createNodeAtom` uses `currentNodes.length + 1` for naming, which can produce duplicate names if nodes have been deleted. Also, the ID generation (`Date.now() + Math.random()`) is non-deterministic and harder to test without mocking.

### 4. Auto-Layout Algorithms — `src/hooks/useAutoLayout.ts` (Medium-High)

This file contains 339 lines of graph layout algorithms (force-directed and hierarchical). Layout bugs cause nodes to overlap or fly off-screen.

**What to test:**
- `nodesOverlap`: basic collision detection with padding
- Force-directed layout: nodes end up within grid bounds, no overlaps for simple cases
- Hierarchical layout: correct level assignment via BFS, root detection (zero in-degree), disconnected nodes handled
- Edge cases: single node, no edges, all nodes on one level, circular dependencies

**Example risk:** The hierarchical layout's BFS uses `queue.shift()` (O(n) per operation). The algorithm doesn't handle cycles — a circular dependency could cause nodes to be placed at unexpected levels.

### 5. Edge State & Temp Edge — `src/atoms/edges_atom.tsx` (Medium)

Simple but foundational — edges define the connections in the graph.

**What to test:**
- Edge creation and deletion
- `tempEdgeAtom` lifecycle (creating, completing, and canceling a temporary edge)

### 6. Component Behavior (Medium)

These require `@testing-library/react` and are more integration-level:

- **`Grid.tsx`**: Ctrl+click creates a new node at the correct position, pan/zoom state updates
- **`Node.tsx`**: drag updates position, selection toggles, delete key removes node, edge highlight logic
- **`Edge.tsx`**: SVG path calculations, click selection, edge deletion
- **`YamlEditor.tsx`**: Monaco editor onChange triggers YAML re-parse
- **`Service.tsx`**: Property editing (image, ports, container_name) updates the correct atom

### 7. Utility Functions (Lower)

- **`useLocalStorage.ts`**: Read/write to localStorage, handles JSON parse errors, handles `Function` value setter
- **`arrangeNodes.tsx`**: Row-based arrangement logic

## Suggested Implementation Order

1. **Set up Vitest** with `jsdom` environment and `@testing-library/react`
2. **Write round-trip tests** for YAML parse/generate (highest ROI — pure logic, catches data loss)
3. **Write atom unit tests** for node/edge CRUD operations
4. **Write layout algorithm tests** (collision detection, bounds checking, level assignment)
5. **Write component tests** for key interactions (node drag, edge creation, YAML editor sync)

## Bugs/Risks Found During Analysis

| File | Line(s) | Issue |
|---|---|---|
| `useGenerateYaml.ts` | 101-106 | Edge comment with empty description but set color produces malformed output |
| `nodes_atom.tsx` | 152 | `createNodeAtom` naming uses `length + 1`, can duplicate names after deletions |
| `useAutoLayout.ts` | 260 | `queue.shift()` in BFS is O(n); no cycle detection for circular dependencies |
| `useParseYaml.ts` | 29 | Regex for comment extraction doesn't handle inline comments or trailing whitespace |
| `useParseYaml.ts` | 183-200 | `setNodes` merge logic is complex and could silently drop nodes on name collisions |
