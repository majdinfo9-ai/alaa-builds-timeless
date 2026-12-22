// Photo pipeline. Drop an image in public/images/<folder> and it is published:
// this plugin finds it, skips exact duplicates, grades it gently per category and
// writes AVIF and WebP at several widths. Results are cached in node_modules/.cache.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { extname, join, resolve } from "node:path";
import type { Plugin } from "vite";

const FOLDERS = ["construction", "concrete", "wood"] as const;
type Kind = (typeof FOLDERS)[number];
type Format = "avif" | "webp";
type Note = { id: string; alt: string; home?: boolean };
type Photo = {
  id: string;
  kind: Kind;
  key: string;
  w: number;
  h: number;
  c: string;
  ws: number[];
  alt: string;
  raw?: string;
};
type Source = Photo & { file: string };

const EXTENSIONS = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"]);
const PREFIX = "virtual:photos/";
const URL_BASE = "assets/img/";
const PIPELINE = "2"; // bump to invalidate the cache after changing grades or quality
const FALLBACK_ALT: Record<Kind, string> = {
  construction: "من مواقع المقاولات العامة لآلاء البناء",
  concrete: "من أعمال الخرسانة لآلاء البناء",
  wood: "من أعمال الخشبيات والديكور لآلاء البناء",
};

type Sharp = typeof import("sharp");
let sharpModule: Promise<Sharp | null> | undefined;
const loadSharp = () =>
  (sharpModule ??= import("sharp").then(
    (m) => m.default,
    () => {
      console.warn("[photos] sharp is not available: publishing the original files.");
      return null;
    },
  ));

async function pool<T, R>(items: T[], size: number, job: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await job(items[i]);
      }
    }),
  );
  return out;
}

export function photos(): Plugin {
  const root = process.cwd();
  const images = resolve(root, "public/images");
  const notesFile = resolve(root, "src/content/photo-notes.json");
  const cache = resolve(root, "node_modules/.cache/photos");
  let scan: Promise<Source[]> | undefined;

  const readNotes = () => JSON.parse(readFileSync(notesFile, "utf8")) as Note[];

  async function inspect(kind: Kind, name: string, notes: Map<string, Note>): Promise<Source> {
    const file = join(images, kind, name);
    const id = `${kind}/${name}`;
    const body = readFileSync(file);
    const key = createHash("md5").update(PIPELINE).update(kind).update(body).digest("hex");
    const base = { id, kind, key: key.slice(0, 12), alt: notes.get(id)?.alt ?? "", file };
    const metaFile = join(cache, `${base.key}.json`);
    if (existsSync(metaFile)) return { ...base, ...JSON.parse(readFileSync(metaFile, "utf8")) };
    const sharp = await loadSharp();
    const raw = `/images/${kind}/${encodeURIComponent(name)}`;
    if (!sharp) return { ...base, w: 3, h: 4, c: "#B9B7B2", ws: [], raw };
    const { data, info } = await sharp(body)
      .rotate()
      .resize(8, 8, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const sum = [0, 0, 0];
    for (let i = 0; i < data.length; i++) sum[i % info.channels] += data[i];
    const c = `#${sum
      .map((v) =>
        Math.round(v / 64)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
    const m = await sharp(body).metadata();
    const turned = (m.orientation ?? 1) > 4;
    const w = (turned ? m.height : m.width) ?? 3;
    const h = (turned ? m.width : m.height) ?? 4;
    const top = Math.min(w, 1440);
    const ws = [...new Set([320, 560, 960, top].filter((x) => x <= top))].sort((a, b) => a - b);
    // Two nearly equal widths are not worth two files.
    const widths = ws.filter((x, i) => i === ws.length - 1 || ws[i + 1] / x > 1.2);
    const meta = { w, h, c, ws: widths };
    mkdirSync(cache, { recursive: true });
    writeFileSync(metaFile, JSON.stringify(meta));
    return { ...base, ...meta };
  }

  async function findAll(): Promise<Source[]> {
    const notes = readNotes();
    const byId = new Map(notes.map((n) => [n.id, n]));
    const rank = new Map(notes.map((n, i) => [n.id, i]));
    const files = FOLDERS.flatMap((kind) => {
      const dir = join(images, kind);
      if (!existsSync(dir)) return [];
      return readdirSync(dir, { withFileTypes: true })
        .filter((f) => f.isFile() && EXTENSIONS.has(extname(f.name).toLowerCase()))
        .map((f) => ({ kind, name: f.name }));
    });
    const found = await pool(files, 8, (f) => inspect(f.kind, f.name, byId));
    // Photos with a note lead, in the order of the notes; the rest follow by file name.
    found.sort(
      (a, b) =>
        (rank.get(a.id) ?? 1e6) - (rank.get(b.id) ?? 1e6) ||
        a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: "base" }),
    );
    const seen = new Set<string>();
    const counts: Record<string, number> = {};
    return found
      .filter((p) => !seen.has(p.key) && seen.add(p.key))
      .map((p) => {
        counts[p.kind] = (counts[p.kind] ?? 0) + 1;
        return p.alt ? p : { ...p, alt: `${FALLBACK_ALT[p.kind]} (${counts[p.kind]})` };
      });
  }

  const all = () => (scan ??= findAll());

  async function encode(p: Source, width: number, format: Format): Promise<Buffer> {
    const cached = join(cache, `${p.key}-${width}.${format}`);
    if (existsSync(cached)) return readFileSync(cached);
    const sharp = await loadSharp();
    if (!sharp) throw new Error("sharp is not available");
    let image = sharp(p.file).rotate().resize({ width, withoutEnlargement: true });
    image =
      p.kind === "wood"
        ? image.linear(1.05, -6).modulate({ saturation: 1.02 })
        : p.kind === "concrete"
          ? image.linear(1.1, -12).modulate({ saturation: 0.84, brightness: 0.98 })
          : image.linear(1.05, -6).modulate({ saturation: 0.86 });
    const out =
      format === "avif"
        ? await image.avif({ quality: 50, effort: 3 }).toBuffer()
        : await image.webp({ quality: 70, effort: 4 }).toBuffer();
    writeFileSync(cached, out);
    return out;
  }

  const publicShape = ({ file: _file, ...p }: Source): Photo => p;

  return {
    name: "alaa-photos",
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : undefined;
    },
    async load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return undefined;
      const which = id.slice(PREFIX.length + 1);
      const list = await all();
      const home = new Set(
        readNotes()
          .filter((n) => n.home)
          .map((n) => n.id),
      );
      const picked = list.filter((p) => (which === "home" ? home.has(p.id) : p.kind === which));
      return `export default ${JSON.stringify(picked.map(publicShape))};`;
    },
    async generateBundle() {
      if (this.environment.name !== "client" || !(await loadSharp())) return;
      const jobs = (await all()).flatMap((p) =>
        p.ws.flatMap((w) => (["avif", "webp"] as const).map((f) => ({ p, w, f }))),
      );
      const started = Date.now();
      await pool(jobs, Math.max(2, cpus().length - 2), async ({ p, w, f }) => {
        const source = await encode(p, w, f);
        this.emitFile({ type: "asset", fileName: `${URL_BASE}${p.key}-${w}.${f}`, source });
      });
      console.info(
        `[photos] ${jobs.length} files in ${Math.round((Date.now() - started) / 1000)}s`,
      );
    },
    configureServer(server) {
      server.watcher.add([images, notesFile]);
      server.watcher.on("all", (_event, file) => {
        const path = resolve(file);
        if (!path.startsWith(images) && path !== notesFile) return;
        scan = undefined;
        for (const environment of Object.values(server.environments)) {
          for (const mod of environment.moduleGraph.idToModuleMap.values()) {
            if (mod.id?.startsWith(`\0${PREFIX}`)) environment.moduleGraph.invalidateModule(mod);
          }
        }
        server.ws.send({ type: "full-reload" });
      });
      server.middlewares.use((req, res, next) => {
        const match = /\/assets\/img\/([0-9a-f]{12})-(\d+)\.(avif|webp)$/.exec(req.url ?? "");
        if (!match) return next();
        all()
          .then((list) => list.find((p) => p.key === match[1] && p.ws.includes(Number(match[2]))))
          .then((p) => (p ? encode(p, Number(match[2]), match[3] as Format) : null))
          .then((body) => {
            if (!body) return next();
            res.setHeader("Content-Type", `image/${match[3]}`);
            res.setHeader("Cache-Control", "no-cache");
            res.end(body);
          })
          .catch(next);
      });
    },
  };
}
