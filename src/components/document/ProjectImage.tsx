import { useEffect, useState } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { getAttachmentUrl } from "../../storage/projectAttachments";

interface ProjectImageProps extends ComponentPropsWithoutRef<"img"> {
  projectDirectory: FileSystemDirectoryHandle | null;
}

export default function ProjectImage({
  projectDirectory,
  src,
  ...props
}: ProjectImageProps) {
  const [localUrl, setLocalUrl] = useState<string>();

  const isLocal = src?.startsWith("attachments/");

  useEffect(() => {
    setLocalUrl(undefined);

    if (!src || !isLocal) {
      return;
    }

    let cancelled = false;
    let objectUrl: string | undefined;

    async function loadImage(filename: string) {
      try {
        objectUrl = await getAttachmentUrl(projectDirectory, filename);

        if (cancelled) {
          if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
          }
        } else {
          setLocalUrl(objectUrl);
        }
      } catch (error) {
        console.error("Error loading attachment:", error);
      }
    }

    void loadImage(src.slice("attachments/".length));

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [projectDirectory, src, isLocal]);

  return <img {...props} src={isLocal ? localUrl : src} />;
}
