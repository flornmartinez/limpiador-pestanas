import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("extension", "dist/extension", { recursive: true });
console.log("Extensión copiada a dist/extension");
