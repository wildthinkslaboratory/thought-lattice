// Functions for reading and writing to files
/** Included functions:
 *
 * isFileSystemSupported -
 * selectDirectory
 * getDirectory
 * readTextFile
 * writeTextFile
 * isNotFoundError
 * fileExists
 * directoryExists
 * listFiles
 * listDirectories
 * removeFile
 * removeDirectory
 * hasPermission
 * requestPermission
 * fingerprintFile
 *
 */
import type { FileFingerprint } from "../models/FileSnapshot";
export type AccessMode = "read" | "readwrite";

// checks out the directory picker function and makes sure it's there
export function isFileSystemSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.showDirectoryPicker === "function"
  );
}

export async function selectDirectory(
  mode: AccessMode = "readwrite",
): Promise<FileSystemDirectoryHandle | null> {
  if (!isFileSystemSupported()) {
    throw new Error("This browser does not support local directory access.");
  }

  try {
    return await window.showDirectoryPicker({ mode });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return null;
    }

    throw error;
  }
}

export async function getSubDirectory(
  parent: FileSystemDirectoryHandle,
  name: string,
  create: boolean = false,
): Promise<FileSystemDirectoryHandle> {
  return parent.getDirectoryHandle(name, { create });
}

export async function readTextFile(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<string> {
  const handle = await directory.getFileHandle(name);

  const file = await handle.getFile();

  return file.text();
}

export async function writeTextFile(
  directory: FileSystemDirectoryHandle,
  name: string,
  content: string,
): Promise<void> {
  const handle = await directory.getFileHandle(name, { create: true });

  const writable = await handle.createWritable();

  try {
    await writable.write(content);
    await writable.close();
  } catch (error) {
    try {
      await writable.abort();
    } catch {
      // Preserve the original write error.
    }

    throw error;
  }
}

function isNotFoundError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "NotFoundError";
}

export async function fileExists(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<boolean> {
  try {
    await directory.getFileHandle(name);
    return true;
  } catch (error) {
    if (isNotFoundError(error)) {
      return false;
    }

    throw error;
  }
}

export async function directoryExists(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<boolean> {
  try {
    await directory.getDirectoryHandle(name);
    return true;
  } catch (error) {
    if (isNotFoundError(error)) {
      return false;
    }

    throw error;
  }
}

export async function listFiles(
  directory: FileSystemDirectoryHandle,
): Promise<string[]> {
  const files: string[] = [];

  for await (const [name, handle] of directory.entries()) {
    if (handle.kind === "file") {
      files.push(name);
    }
  }

  return files.sort();
}

export async function listDirectories(
  directory: FileSystemDirectoryHandle,
): Promise<string[]> {
  const directories: string[] = [];

  for await (const [name, handle] of directory.entries()) {
    if (handle.kind === "directory") {
      directories.push(name);
    }
  }

  return directories.sort();
}

export async function removeFile(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<void> {
  // Verify that the entry is actually a file.
  await directory.getFileHandle(name);

  await directory.removeEntry(name);
}

export async function removeDirectory(
  directory: FileSystemDirectoryHandle,
  name: string,
): Promise<void> {
  // Verify that the entry is actually a directory.
  await directory.getDirectoryHandle(name);

  await directory.removeEntry(name, {
    recursive: false,
  });
}

export async function hasPermission(
  handle: FileSystemHandle,
  mode: AccessMode = "readwrite",
): Promise<boolean> {
  const permission = await handle.queryPermission({
    mode,
  });

  return permission === "granted";
}

export async function requestPermission(
  handle: FileSystemHandle,
  mode: AccessMode = "readwrite",
): Promise<boolean> {
  if (await hasPermission(handle, mode)) {
    return true;
  }

  const permission = await handle.requestPermission({
    mode,
  });

  return permission === "granted";
}

// a file finger print is the size of the file together
// with a hash of it's contents. This is a way to build a smaller
// finger print that can be used to see if two versions of the file
// are different.
export async function fingerprintFile(
  directory: FileSystemDirectoryHandle,
  filename: string,
): Promise<FileFingerprint> {
  const handle = await directory.getFileHandle(filename);
  const file = await handle.getFile();

  const buffer = await file.arrayBuffer();

  const digest = await crypto.subtle.digest("SHA-256", buffer);

  const hash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return {
    size: file.size,
    hash,
  };
}
