import type {
  ProfileContentBlock,
  ProfileAboutContent,
} from '../../lib/profileApi';

export type JournalBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'image'; url: string; alt: string; caption?: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; code: string };

export interface JournalPageData {
  blocks: JournalBlock[];
}

export const JOURNAL_PAGE_MAX_CHARACTERS = 900;
export const JOURNAL_PAGE_MAX_WORDS = 140;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function stringField(
  block: Record<string, unknown>,
  names: readonly string[],
): string | null {
  for (const name of names) {
    if (typeof block[name] === 'string' && block[name].trim().length > 0) {
      return block[name].trim();
    }
  }
  return null;
}

function genericText(block: ProfileContentBlock): string {
  const values = Object.entries(block)
    .filter(([key]) => key !== 'type')
    .flatMap(([, value]) => {
      if (typeof value === 'string') return [value];
      if (typeof value === 'number') return [String(value)];
      if (typeof value === 'boolean') return [String(value)];
      return [];
    });

  return values.join(' - ');
}

export function normalizeJournalBlock(block: ProfileContentBlock): JournalBlock {
  if (!isRecord(block)) {
    return { type: 'paragraph', text: '' };
  }

  if (block.type === 'heading') {
    const levelValue = block.level;
    const level: 1 | 2 | 3 =
      levelValue === 1 || levelValue === 2 || levelValue === 3
        ? levelValue
        : 2;
    return {
      type: 'heading',
      level,
      text: stringField(block, ['text', 'title', 'heading', 'content']) ?? genericText(block),
    };
  }

  if (block.type === 'paragraph') {
    return {
      type: 'paragraph',
      text: stringField(block, ['text', 'content', 'body', 'paragraph']) ?? genericText(block),
    };
  }

  if (block.type === 'image') {
    const url =
      stringField(block, ['url', 'src', 'imageUrl', 'image']) ?? '';
    const alt =
      stringField(block, ['alt', 'altText', 'caption']) ?? 'Expedition journal image';
    const caption = stringField(block, ['caption', 'description']);
    return caption
      ? { type: 'image', url, alt, caption }
      : { type: 'image', url, alt };
  }

  if (block.type === 'list') {
    const items = Array.isArray(block.items)
      ? block.items
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
      : stringField(block, ['text', 'content'])
        ? [stringField(block, ['text', 'content'])!]
        : [];
    return { type: 'list', items };
  }

  const language =
    stringField(block, ['language', 'lang']) ?? 'text';
  const code =
    stringField(block, ['code', 'content', 'source']) ?? genericText(block);
  return { type: 'code', language, code };
}

function characterCount(block: JournalBlock): number {
  if (block.type === 'heading' || block.type === 'paragraph') return block.text.length;
  if (block.type === 'image') return (block.url + block.alt + (block.caption ?? '')).length;
  if (block.type === 'list') return block.items.join(' ').length;
  return block.code.length + block.language.length;
}

function wordCount(block: JournalBlock): number {
  if (block.type === 'heading' || block.type === 'paragraph') {
    return block.text.split(/\s+/).filter(Boolean).length;
  }
  if (block.type === 'image') {
    return `${block.alt} ${block.caption ?? ''}`.split(/\s+/).filter(Boolean).length;
  }
  if (block.type === 'list') {
    return block.items.join(' ').split(/\s+/).filter(Boolean).length;
  }
  return block.code.split(/\s+/).filter(Boolean).length;
}

function pageTotals(blocks: JournalBlock[]) {
  return blocks.reduce(
    (totals, block) => ({
      characters: totals.characters + characterCount(block),
      words: totals.words + wordCount(block),
    }),
    { characters: 0, words: 0 },
  );
}

function fits(page: JournalBlock[], block: JournalBlock): boolean {
  const totals = pageTotals([...page, block]);
  return (
    totals.characters <= JOURNAL_PAGE_MAX_CHARACTERS
    && totals.words <= JOURNAL_PAGE_MAX_WORDS
  );
}

function splitText(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const chunks: string[] = [];
  let chunk: string[] = [];

  for (const word of words) {
    if (word.length > JOURNAL_PAGE_MAX_CHARACTERS) {
      if (chunk.length) {
        chunks.push(chunk.join(' '));
        chunk = [];
      }
      for (let start = 0; start < word.length; start += JOURNAL_PAGE_MAX_CHARACTERS) {
        chunks.push(word.slice(start, start + JOURNAL_PAGE_MAX_CHARACTERS));
      }
      continue;
    }

    const candidate = [...chunk, word].join(' ');
    if (
      candidate.length > JOURNAL_PAGE_MAX_CHARACTERS
      || candidate.split(/\s+/).length > JOURNAL_PAGE_MAX_WORDS
    ) {
      if (chunk.length) chunks.push(chunk.join(' '));
      chunk = [word];
    } else {
      chunk.push(word);
    }
  }

  if (chunk.length) chunks.push(chunk.join(' '));
  return chunks;
}

function splitCode(code: string): string[] {
  const lines = code.split(/\r?\n/);
  const chunks: string[] = [];
  let chunk = '';

  for (const line of lines) {
    if (line.length > JOURNAL_PAGE_MAX_CHARACTERS) {
      if (chunk) {
        chunks.push(chunk);
        chunk = '';
      }
      for (let start = 0; start < line.length; start += JOURNAL_PAGE_MAX_CHARACTERS) {
        chunks.push(line.slice(start, start + JOURNAL_PAGE_MAX_CHARACTERS));
      }
      continue;
    }

    const candidate = chunk ? `${chunk}\n${line}` : line;
    if (
      candidate.length > JOURNAL_PAGE_MAX_CHARACTERS
      || candidate.split(/\s+/).filter(Boolean).length > JOURNAL_PAGE_MAX_WORDS
    ) {
      if (chunk) chunks.push(chunk);
      chunk = line;
    } else {
      chunk = candidate;
    }
  }

  if (chunk) chunks.push(chunk);
  return chunks;
}

export function paginateAboutContent(
  aboutContent: ProfileAboutContent | null,
): JournalPageData[] {
  if (!aboutContent || aboutContent.blocks.length === 0) return [];

  const pages: JournalPageData[] = [];
  let current: JournalBlock[] = [];

  const commit = () => {
    if (current.length > 0) {
      pages.push({ blocks: current });
      current = [];
    }
  };

  const appendBlock = (block: JournalBlock) => {
    if (fits(current, block)) {
      current.push(block);
      return;
    }

    if (current.length > 0) commit();
    current.push(block);
  };

  for (const rawBlock of aboutContent.blocks) {
    const block = normalizeJournalBlock(rawBlock);

    if (block.type === 'paragraph' || block.type === 'heading') {
      const chunks = splitText(block.text);
      for (const chunk of chunks) {
        appendBlock({ ...block, text: chunk });
      }
    } else if (block.type === 'code') {
      const chunks = splitCode(block.code);
      if (chunks.length === 0) {
        appendBlock(block);
      } else {
        for (const chunk of chunks) {
          appendBlock({ ...block, code: chunk });
        }
      }
    } else if (block.type === 'list') {
      if (block.items.length === 0) continue;
      let listChunk: string[] = [];

      for (const item of block.items) {
        const itemChunks =
          item.length > JOURNAL_PAGE_MAX_CHARACTERS
            ? Array.from(
                { length: Math.ceil(item.length / JOURNAL_PAGE_MAX_CHARACTERS) },
                (_, index) =>
                  item.slice(
                    index * JOURNAL_PAGE_MAX_CHARACTERS,
                    (index + 1) * JOURNAL_PAGE_MAX_CHARACTERS,
                  ),
              )
            : [item];

        for (const itemChunk of itemChunks) {
          const candidate = { type: 'list' as const, items: [...listChunk, itemChunk] };
          if (fits(current, candidate) && characterCount(candidate) <= JOURNAL_PAGE_MAX_CHARACTERS) {
            listChunk.push(itemChunk);
          } else {
            if (listChunk.length) appendBlock({ type: 'list', items: listChunk });
            listChunk = [itemChunk];
          }
        }
      }

      if (listChunk.length) appendBlock({ type: 'list', items: listChunk });
    } else {
      appendBlock(block);
    }
  }

  commit();
  return pages;
}
