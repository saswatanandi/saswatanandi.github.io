import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parse, YAMLParseError } from 'yaml';
import type { Loader } from 'astro/loaders';

type Item = Record<string, unknown>;

interface Options {
  path: string;
  id?: (item: Item, index: number) => string;
  prepare?: (items: Item[], root: URL) => Item[] | Promise<Item[]>;
}

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function defaultId(item: Item, index: number): string {
  for (const key of ['id', 'slug', 'name', 'title']) {
    const v = item[key];
    if (typeof v === 'string' && v.trim()) return slugify(v);
  }
  return String(index + 1);
}

export function listIds(items: Item[], idFn: Options['id'] = defaultId): string[] {
  const seen = new Map<string, number>();
  return items.map((item, index) => {
    const id = idFn(item, index);
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    return n > 0 ? `${id}-${n + 1}` : id;
  });
}

export function yamlLoader(opts: Options): Loader {
  return {
    name: 'yaml-data-loader',
    load: async ({ config, store, parseData, logger, watcher }) => {
      const url = new URL(opts.path, config.root);
      const filePath = fileURLToPath(url);

      const sync = async () => {
        const text = await readFile(filePath, 'utf-8');
        let data: unknown;
        try {
          data = parse(text);
        } catch (err) {
          const detail = err instanceof YAMLParseError ? err.message : String(err);
          throw new Error(`\n✖ ${opts.path} is not valid YAML:\n  ${detail}\n`);
        }

        if (data == null) data = [];
        if (!Array.isArray(data)) {
          throw new Error(`\n✖ ${opts.path} must be a YAML list (each item starts with "- ").\n`);
        }
        for (const [index, raw] of data.entries()) {
          if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
            throw new Error(`\n✖ ${opts.path}: item #${index + 1} must be a mapping of "key: value" fields.\n`);
          }
        }
        const ids = listIds(data as Item[], opts.id);
        const items = opts.prepare ? await opts.prepare(data as Item[], config.root) : (data as Item[]);
        const entries = [];
        for (const [index, item] of items.entries()) {
          const id = ids[index]!;
          entries.push({ id, data: await parseData({ id, data: item, filePath }), filePath: opts.path });
        }
        store.clear();
        for (const e of entries) store.set(e);
      };

      await sync();
      watcher?.add(filePath);
      watcher?.on('change', async (changed) => {
        if (changed === filePath) {
          logger.info(`Reloading ${opts.path}`);
          try {
            await sync();
          } catch (err) {
            logger.error(String(err));
          }
        }
      });
    },
  };
}
