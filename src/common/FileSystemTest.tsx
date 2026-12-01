import { useState } from "react";

import {
  isFileSystemSupported,
  selectDirectory,
  getSubDirectory,
  readTextFile,
  writeTextFile,
  fileExists,
  directoryExists,
  listFiles,
  listDirectories,
  removeFile,
  removeDirectory,
  hasPermission,
} from "../storage/fileSystem";

export default function FileSystemTest() {
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  function log(message: string) {
    setOutput((previous) => [...previous, message]);
  }

  async function runTest() {
    setOutput([]);
    setRunning(true);

    try {
      log(`Filesystem supported: ${isFileSystemSupported()}`);

      const root = await selectDirectory();

      if (!root) {
        log("Directory selection canceled.");
        return;
      }

      log(`Selected directory: ${root.name}`);

      log(`Read/write permission: ${await hasPermission(root)}`);

      // Use a unique test directory to avoid overwriting
      // anything that already exists.

      const directoryName = `thought-lattice-test-${crypto.randomUUID()}`;

      const directory = await getSubDirectory(root, directoryName, true);

      log(`Created directory: ${directory.name}`);

      const filename = "test.md";

      const content = "# Filesystem Test\n\nHello from Thought Lattice!";

      await writeTextFile(directory, filename, content);

      log(`Created file: ${filename}`);

      const restored = await readTextFile(directory, filename);

      log(`Read file: ${JSON.stringify(restored)}`);

      log(`Round trip successful: ${restored === content}`);

      log(`File exists: ${await fileExists(directory, filename)}`);

      log(`Directory exists: ${await directoryExists(root, directoryName)}`);

      log(`Files: ${JSON.stringify(await listFiles(directory))}`);

      log(`Directories: ${JSON.stringify(await listDirectories(root))}`);

      // Test overwriting an existing file.

      await writeTextFile(directory, filename, "Updated content");

      log(`Updated file: ${await readTextFile(directory, filename)}`);

      await removeFile(directory, filename);

      log("Removed test file.");

      log(
        `File exists after deletion: ${await fileExists(directory, filename)}`,
      );

      await removeDirectory(root, directoryName);

      log("Removed test directory.");

      log(
        `Directory exists after deletion: ${await directoryExists(
          root,
          directoryName,
        )}`,
      );
    } catch (error) {
      log(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setRunning(false);
    }
  }

  return (
    <section style={{ padding: "24px" }}>
      <h2>Filesystem Test</h2>

      <button type="button" disabled={running} onClick={runTest}>
        {running ? "Running..." : "Run Filesystem Test"}
      </button>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}
      >
        {output.join("\n")}
      </pre>
    </section>
  );
}
