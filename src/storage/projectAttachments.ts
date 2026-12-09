export async function getAttachmentUrl(
  projectDirectory: FileSystemDirectoryHandle | null | undefined,
  filename: string,
): Promise<string | undefined> {
  if (!projectDirectory) {
    return undefined;
  }

  try {
    const attachmentsDirectory =
      await projectDirectory.getDirectoryHandle("attachments");

    const fileHandle = await attachmentsDirectory.getFileHandle(filename);
    const file = await fileHandle.getFile();
    return URL.createObjectURL(file);
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") {
      return undefined;
    }

    throw error;
  }
}
