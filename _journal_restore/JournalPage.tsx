import type { JournalBlock } from './pagination';

interface JournalPageProps {
  blocks: JournalBlock[];
}

export default function JournalPage({ blocks }: JournalPageProps) {
  return (
    <div className="journal-page__content">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const HeadingTag = `h${block.level}` as 'h1' | 'h2' | 'h3';
          return (
            <HeadingTag className="journal-page__heading" key={index}>
              {block.text}
            </HeadingTag>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p className="journal-page__paragraph" key={index}>
              {block.text}
            </p>
          );
        }

        if (block.type === 'image') {
          if (!block.url) return null;
          return (
            <figure className="journal-page__image" key={index}>
              <img src={block.url} alt={block.alt} loading="lazy" decoding="async" />
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          );
        }

        if (block.type === 'list') {
          return (
            <ul className="journal-page__list" key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }

        return (
          <pre className="journal-page__code" key={index}>
            <code data-language={block.language}>{block.code}</code>
          </pre>
        );
      })}
    </div>
  );
}
