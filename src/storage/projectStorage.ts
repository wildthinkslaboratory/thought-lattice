import type { Project } from "../models/Project";
import type { Node, NodeId } from "../models/Node";
import type { Position } from "../models/Position";
import { createProjectMetadata } from "../models/factories";
import { createGraph } from "../graph/operations";
import { getNewNodePosition } from "../layout/placement";
import { serializeNode, deserializeNode } from "./nodeSerializer";
import { serializeGraph, deserializeGraph } from "./graphSerializer";
import { serializeLayout, deserializeLayout } from "./layoutSerializer";

import {
  serializeProjectMetadata,
  deserializeProjectMetadata,
} from "./projectSerializer";

import {
  getDirectory,
  readTextFile,
  writeTextFile,
  fileExists,
  directoryExists,
  listFiles,
  listDirectories,
  removeFile,
} from "./fileSystem";

import type { FileSnapshot, FileFingerprint } from "../models/FileSnapshot";
import { fingerprintFile } from "./fileSystem";

// project files and directories
const PROJECT_FILE = "project.json";
const GRAPH_FILE = "graph.json";
const NODES_DIRECTORY = "nodes";
const ATTACHMENTS_DIRECTORY = "attachments";
const APP_DIRECTORY = ".thought-lattice";
const LAYOUT_FILE = "layout.json";

function getNodeFilename(nodeId: NodeId): string {
  if (!/^[a-zA-Z0-9_-]+$/.test(nodeId)) {
    throw new Error(`Invalid node ID for filename: ${nodeId}`);
  }
  return `${nodeId}.md`;
}

export async function isProjectDirectory(
  directory: FileSystemDirectoryHandle,
): Promise<boolean> {
  return fileExists(directory, PROJECT_FILE);
}

async function isEmptyDirectory(
  directory: FileSystemDirectoryHandle,
): Promise<boolean> {
  const files = await listFiles(directory);
  const directories = await listDirectories(directory);

  return files.length === 0 && directories.length === 0;
}

export async function createProject(
  directory: FileSystemDirectoryHandle,
  name: string,
  description: string = "",
): Promise<Project> {
  if (!(await isEmptyDirectory(directory))) {
    throw new Error("A new project requires an empty directory.");
  }

  const project: Project = {
    metadata: createProjectMetadata(name, description),
    graph: createGraph(),
    positions: new Map<NodeId, Position>(),
  };

  await writeProject(directory, project);
  return project;
}

export async function saveProject(
  directory: FileSystemDirectoryHandle,
  project: Project,
): Promise<Project> {
  if (!(await isProjectDirectory(directory))) {
    throw new Error("The selected directory is not a project directory.");
  }

  const existingMetadata = deserializeProjectMetadata(
    await readTextFile(directory, PROJECT_FILE),
  );

  if (existingMetadata.id !== project.metadata.id) {
    throw new Error("The directory belongs to a different project.");
  }

  const updatedProject: Project = {
    ...project,
    metadata: {
      ...project.metadata,
      updatedAt: new Date().toISOString(),
    },
  };

  await writeProject(directory, updatedProject);

  return updatedProject;
}

async function writeProject(
  directory: FileSystemDirectoryHandle,
  project: Project,
): Promise<void> {
  // Serialize everything before modifying the filesystem.
  const projectText = serializeProjectMetadata(project.metadata);
  const graphText = serializeGraph(project.graph);
  const layoutText = serializeLayout(project.positions);
  const nodeFiles = new Map<string, string>();

  for (const node of project.graph.nodes.values()) {
    nodeFiles.set(getNodeFilename(node.id), serializeNode(node));
  }

  // Create or retrieve the project directories.
  const nodesDirectory = await getDirectory(directory, NODES_DIRECTORY, true);
  const appDirectory = await getDirectory(directory, APP_DIRECTORY, true);
  await getDirectory(directory, ATTACHMENTS_DIRECTORY, true);

  // Write all current node files.
  for (const [filename, content] of nodeFiles) {
    await writeTextFile(nodesDirectory, filename, content);
  }

  // Write graph and layout information.
  await writeTextFile(directory, GRAPH_FILE, graphText);
  await writeTextFile(appDirectory, LAYOUT_FILE, layoutText);

  // Remove obsolete node files.
  const existingFiles = await listFiles(nodesDirectory);
  for (const filename of existingFiles) {
    if (!filename.endsWith(".md") || nodeFiles.has(filename)) {
      continue;
    }

    // Only delete files that can be identified as nodes.
    const text = await readTextFile(nodesDirectory, filename);
    let node: Node;

    try {
      node = deserializeNode(text);
    } catch {
      // Preserve unrecognized Markdown files.
      continue;
    }

    if (getNodeFilename(node.id) !== filename) {
      continue;
    }

    await removeFile(nodesDirectory, filename);
  }

  // Write project metadata last.
  await writeTextFile(directory, PROJECT_FILE, projectText);
}

export async function loadProject(
  directory: FileSystemDirectoryHandle,
): Promise<Project> {
  if (!(await isProjectDirectory(directory))) {
    throw new Error("The selected directory is not a project directory.");
  }

  // Load project metadata.
  const metadata = deserializeProjectMetadata(
    await readTextFile(directory, PROJECT_FILE),
  );

  // Load individual nodes.
  const nodesDirectory = await getDirectory(directory, NODES_DIRECTORY);
  const filenames = await listFiles(nodesDirectory);
  const nodes: Node[] = [];
  for (const filename of filenames) {
    if (!filename.endsWith(".md")) {
      continue;
    }

    const text = await readTextFile(nodesDirectory, filename);
    try {
      const node = deserializeNode(text);

      if (getNodeFilename(node.id) !== filename) {
        throw new Error("Filename does not match node ID");
      }

      nodes.push(node);
    } catch (error) {
      throw new Error(`Failed to load node file "${filename}"`, {
        cause: error,
      });
    }
  }

  // Load edges and reconstruct the graph.

  const graph = deserializeGraph(
    await readTextFile(directory, GRAPH_FILE),
    nodes,
  );

  // Load layout information, if available.

  let positions = new Map<NodeId, Position>();

  if (await directoryExists(directory, APP_DIRECTORY)) {
    const appDirectory = await getDirectory(directory, APP_DIRECTORY);

    if (await fileExists(appDirectory, LAYOUT_FILE)) {
      positions = deserializeLayout(
        await readTextFile(appDirectory, LAYOUT_FILE),
      );
    }
  }

  // Remove positions belonging to nonexistent nodes.
  for (const nodeId of positions.keys()) {
    if (!graph.nodes.has(nodeId)) {
      positions.delete(nodeId);
    }
  }

  // Assign positions to nodes missing from the layout.
  for (const nodeId of graph.nodes.keys()) {
    if (!positions.has(nodeId)) {
      positions.set(nodeId, getNewNodePosition(positions));
    }
  }

  return {
    metadata,
    graph,
    positions,
  };
}

export async function captureProjectSnapshot(
  directory: FileSystemDirectoryHandle,
): Promise<FileSnapshot> {
  const snapshot = new Map<string, FileFingerprint>();

  async function captureFile(
    parent: FileSystemDirectoryHandle,
    filename: string,
    relativePath: string,
  ): Promise<void> {
    if (await fileExists(parent, filename)) {
      snapshot.set(relativePath, await fingerprintFile(parent, filename));
    }
  }

  await captureFile(directory, PROJECT_FILE, PROJECT_FILE);

  await captureFile(directory, GRAPH_FILE, GRAPH_FILE);

  if (await directoryExists(directory, NODES_DIRECTORY)) {
    const nodesDirectory = await getDirectory(directory, NODES_DIRECTORY);

    const filenames = await listFiles(nodesDirectory);

    for (const filename of filenames) {
      if (!filename.endsWith(".md")) {
        continue;
      }

      await captureFile(
        nodesDirectory,
        filename,
        `${NODES_DIRECTORY}/${filename}`,
      );
    }
  }

  if (await directoryExists(directory, APP_DIRECTORY)) {
    const appDirectory = await getDirectory(directory, APP_DIRECTORY);

    await captureFile(
      appDirectory,
      LAYOUT_FILE,
      `${APP_DIRECTORY}/${LAYOUT_FILE}`,
    );
  }

  return snapshot;
}
