export type NodeDetailLevel = "expanded" | "compact" | "structural";
export type EdgeRouting = "vertical" | "floating";

export interface GraphViewSettings {
  nodeDetailLevel: NodeDetailLevel;
  edgeRouting: EdgeRouting;
}

export const defaultGraphViewSettings: GraphViewSettings = {
  nodeDetailLevel: "expanded",
  edgeRouting: "vertical",
};
