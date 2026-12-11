import type { Project } from "../models/Project";
import type { Node, NodeId } from "../models/Node";
import type { Position } from "../models/Position";
import type { Tag } from "../models/Tag";
import { createProjectMetadata } from "../models/factories";
import { createGraph } from "../graph/operations";
import { getNewNodePosition } from "../layout/placement";
import { serializeNode, deserializeNode } from "./nodeSerializer";
import { serializeGraph, deserializeGraph } from "./graphSerializer";
import { serializeLayout, deserializeLayout } from "./layoutSerializer";
import { defaultGraphViewSettings } from "../models/GraphViewSettings";
import {
  deserializeGraphViewSettings,
  serializeGraphViewSettings,
} from "./settingsSerializer";

import {
  serializeProjectMetadata,
  deserializeProjectMetadata,
} from "./projectSerializer";

import {
  getSubDirectory,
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
import type { ProjectSession } from "../models/ProjectSession";
import { compareSnapshots } from "./snapshot";
import { ProjectConflictError } from "./ProjectConflictError";
import type { ProjectChanges } from "../models/ProjectChanges";

import { compareProjects, hasProjectChanges } from "./projectChanges";
import { deserializeTags, serializeTags } from "./tagsSerializer";

// project files and directories
const PROJECT_FILE = "project.json";
const GRAPH_FILE = "graph.json";
const NODES_DIRECTORY = "nodes";
const ATTACHMENTS_DIRECTORY = "attachments";
const APP_DIRECTORY = ".thought-lattice";
const LAYOUT_FILE = "layout.json";
const SETTINGS_FILE = "graphViewSettings.json";
const TAGS_FILE = "tags.json";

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
): Promise<ProjectSession> {
  if (!(await isEmptyDirectory(directory))) {
    throw new Error("A new project requires an empty directory.");
  }

  const project: Project = {
    metadata: createProjectMetadata(name, description),
    graph: createGraph(),
    positions: new Map<NodeId, Position>(),
    graphViewSettings: { ...defaultGraphViewSettings },
    tags: [],
  };

  await writeProject(directory, project);

  const snapshot = await captureProjectSnapshot(directory);

  return {
    project,
    savedProject: project,
    directory,
    snapshot,
  };
}

export async function saveProject(
  session: ProjectSession,
): Promise<ProjectSession> {
  const { directory, project, savedProject, snapshot } = session;

  // Detect external modifications.
  const currentSnapshot = await captureProjectSnapshot(directory);
  const externalChanges = compareSnapshots(snapshot, currentSnapshot);

  if (externalChanges.length > 0) {
    throw new ProjectConflictError(externalChanges);
  }

  // Verify project identity.
  if (!(await isProjectDirectory(directory))) {
    throw new Error("The selected directory is not a project directory.");
  }

  const existingMetadata = deserializeProjectMetadata(
    await readTextFile(directory, PROJECT_FILE),
  );

  if (existingMetadata.id !== project.metadata.id) {
    throw new Error("The directory belongs to a different project.");
  }

  // Determine what changed inside the application.
  const changes = compareProjects(savedProject, project);

  // Nothing to save.
  if (!hasProjectChanges(changes)) {
    return session;
  }

  const updatedProject: Project = {
    ...project,
    metadata: {
      ...project.metadata,
      updatedAt: new Date().toISOString(),
    },
  };

  // Write only changed files.
  await writeProjectChanges(directory, updatedProject, changes, snapshot);

  const updatedSnapshot = await captureProjectSnapshot(directory);

  return {
    directory,
    project: updatedProject,
    savedProject: updatedProject,
    snapshot: updatedSnapshot,
  };
}

async function writeProject(
  directory: FileSystemDirectoryHandle,
  project: Project,
): Promise<void> {
  // Serialize everything before modifying the filesystem.
  const projectText = serializeProjectMetadata(project.metadata);
  const graphText = serializeGraph(project.graph);
  const layoutText = serializeLayout(project.positions);
  const graphViewSettingsText = serializeGraphViewSettings(
    project.graphViewSettings,
  );
  const tagsText = serializeTags(project.tags);
  const nodeFiles = new Map<string, string>();

  for (const node of project.graph.nodes.values()) {
    nodeFiles.set(getNodeFilename(node.id), serializeNode(node));
  }

  // Create or retrieve the project directories.
  const nodesDirectory = await getSubDirectory(
    directory,
    NODES_DIRECTORY,
    true,
  );
  const appDirectory = await getSubDirectory(directory, APP_DIRECTORY, true);
  await getSubDirectory(directory, ATTACHMENTS_DIRECTORY, true);

  // Write all current node files.
  for (const [filename, content] of nodeFiles) {
    await writeTextFile(nodesDirectory, filename, content);
  }

  // Write graph and layout information.
  await writeTextFile(directory, GRAPH_FILE, graphText);
  await writeTextFile(appDirectory, LAYOUT_FILE, layoutText);
  await writeTextFile(appDirectory, SETTINGS_FILE, graphViewSettingsText);
  await writeTextFile(directory, TAGS_FILE, tagsText);

  // Write project metadata last.
  await writeTextFile(directory, PROJECT_FILE, projectText);
}

async function readProject(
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
  const nodesDirectory = await getSubDirectory(directory, NODES_DIRECTORY);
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

  // Load tag information
  let tags: Tag[] = [];
  if (await fileExists(directory, TAGS_FILE)) {
    tags = deserializeTags(await readTextFile(directory, TAGS_FILE));
  }

  // Load layout information, if available.

  let positions = new Map<NodeId, Position>();
  let graphViewSettings = defaultGraphViewSettings;

  if (await directoryExists(directory, APP_DIRECTORY)) {
    const appDirectory = await getSubDirectory(directory, APP_DIRECTORY);

    if (await fileExists(appDirectory, LAYOUT_FILE)) {
      positions = deserializeLayout(
        await readTextFile(appDirectory, LAYOUT_FILE),
      );
    }

    if (await fileExists(appDirectory, SETTINGS_FILE)) {
      graphViewSettings = deserializeGraphViewSettings(
        await readTextFile(appDirectory, SETTINGS_FILE),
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
    graphViewSettings,
    tags,
  };
}

export async function loadProject(
  directory: FileSystemDirectoryHandle,
): Promise<ProjectSession> {
  const before = await captureProjectSnapshot(directory);

  const project = await readProject(directory);

  const after = await captureProjectSnapshot(directory);

  const changes = compareSnapshots(before, after);

  if (changes.length > 0) {
    throw new ProjectConflictError(changes);
  }

  return {
    project,
    savedProject: project,
    directory,
    snapshot: after,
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

  // add the project and graph files to the set of snapshots
  await captureFile(directory, PROJECT_FILE, PROJECT_FILE);
  await captureFile(directory, GRAPH_FILE, GRAPH_FILE);

  if (await directoryExists(directory, NODES_DIRECTORY)) {
    const nodesDirectory = await getSubDirectory(directory, NODES_DIRECTORY);
    const filenames = await listFiles(nodesDirectory);

    // add finger prints of the node files to the snapshot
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

  // finally we had a finger print of the app directory to the snapshot
  // this has the node positions of the graph
  if (await directoryExists(directory, APP_DIRECTORY)) {
    const appDirectory = await getSubDirectory(directory, APP_DIRECTORY);

    await captureFile(
      appDirectory,
      LAYOUT_FILE,
      `${APP_DIRECTORY}/${LAYOUT_FILE}`,
    );
  }

  return snapshot;
}

async function writeProjectChanges(
  directory: FileSystemDirectoryHandle,
  project: Project,
  changes: ProjectChanges,
  previousSnapshot: FileSnapshot,
): Promise<void> {
  // Serialize all changed data before writing anything.
  const nodeFiles = new Map<string, string>();
  const changedNodeIds = [...changes.addedNodes, ...changes.modifiedNodes];

  for (const id of changedNodeIds) {
    const node = project.graph.nodes.get(id);
    if (!node) {
      throw new Error(`Missing changed node: ${id}`);
    }
    nodeFiles.set(getNodeFilename(id), serializeNode(node));
  }

  const removedFiles = changes.removedNodes.map(getNodeFilename);
  const graphText = changes.graphChanged ? serializeGraph(project.graph) : null;
  const layoutPath = `${APP_DIRECTORY}/${LAYOUT_FILE}`;
  const layoutText =
    changes.layoutChanged || !previousSnapshot.has(layoutPath)
      ? serializeLayout(project.positions)
      : null;
  const projectText = serializeProjectMetadata(project.metadata);
  const graphVeiwSettingsText = changes.graphViewSettingsChanged
    ? serializeGraphViewSettings(project.graphViewSettings)
    : null;
  const tagsText = changes.tagsChanged ? serializeTags(project.tags) : null;

  // Retrieve the nodes directory.
  const nodesDirectory = await getSubDirectory(directory, NODES_DIRECTORY);

  // Write new and modified nodes.
  for (const [filename, content] of nodeFiles) {
    await writeTextFile(nodesDirectory, filename, content);
  }

  // Write graph information only if edges changed.
  if (graphText !== null) {
    await writeTextFile(directory, GRAPH_FILE, graphText);
  }

  // Write layout only if positions changed
  // or the layout file was previously missing.
  if (layoutText !== null) {
    const appDirectory = await getSubDirectory(directory, APP_DIRECTORY, true);
    await writeTextFile(appDirectory, LAYOUT_FILE, layoutText);
  }

  if (graphVeiwSettingsText !== null) {
    const appDirectory = await getSubDirectory(directory, APP_DIRECTORY, true);
    await writeTextFile(appDirectory, SETTINGS_FILE, graphVeiwSettingsText);
  }

  if (tagsText !== null) {
    await writeTextFile(directory, TAGS_FILE, tagsText);
  }

  // Remove explicitly deleted nodes.
  for (const filename of removedFiles) {
    const path = `${NODES_DIRECTORY}/${filename}`;
    if (!previousSnapshot.has(path)) {
      throw new Error(`Cannot delete untracked node file: ${path}`);
    }
    await removeFile(nodesDirectory, filename);
  }

  // Update project metadata last.
  await writeTextFile(directory, PROJECT_FILE, projectText);
}
