export type NodeDetailLevel = "expanded" | "compact" | "structural";

export interface GraphViewSettings {
  nodeDetailLevel: NodeDetailLevel;
}

export const defaultGraphViewSettings: GraphViewSettings = {
  nodeDetailLevel: "expanded",
};
