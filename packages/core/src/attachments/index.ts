import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { randomUUID } from "node:crypto";
import type { ContentBlock } from "../llm/types.js";

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
const MAX_BYTES = 10 * 1024 * 1024;

export interface Attachment {
  id: string;
  name: string;
  mime: string;
  kind: "text" | "image";
  path: string;
}

/** Saves an uploaded file under workspace/uploads. Images are kept as bytes for the model. */
export async function saveAttachment(
  workspace: string,
  input: { name: string; mime: string; dataBase64: string },
): Promise<Attachment> {
  const bytes = Buffer.from(input.dataBase64, "base64");
  if (bytes.length === 0 || bytes.length > MAX_BYTES) throw new Error("attachment must be 1 byte to 10 MB");
  const id = randomUUID();
  const name = basename(input.name) || "file";
  const dir = join(workspace, "uploads");
  await mkdir(dir, { recursive: true });
  const path = join(dir, `${id}${extname(name)}`);
  await writeFile(path, bytes);
  return {
    id,
    name,
    mime: input.mime,
    kind: IMAGE_TYPES.has(input.mime) ? "image" : "text",
    path,
  };
}

/** Turns stored attachments into content blocks for the next user message. */
export async function attachmentBlocks(attachments: Attachment[]): Promise<ContentBlock[]> {
  const blocks: ContentBlock[] = [];
  for (const a of attachments) {
    if (a.kind === "image") {
      const data = (await readFile(a.path)).toString("base64");
      blocks.push({ type: "text", text: `[image attached: ${a.name} saved at ${a.path}]` });
      blocks.push({ type: "image", source: { type: "base64", media_type: a.mime, data } });
    } else {
      const text = (await readFile(a.path, "utf8")).slice(0, 200_000);
      blocks.push({ type: "text", text: `[file: ${a.name} at ${a.path}]\n${text}` });
    }
  }
  return blocks;
}
