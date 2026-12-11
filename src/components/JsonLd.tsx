/**
 * Renders one JSON-LD block. Kept in a component so every page emits its
 * structured data the same way and a single place owns the escaping.
 */
export default function JsonLd({ data }: { data: unknown | unknown[] }) {
  const blocks = Array.isArray(data) ? data : [data];
  return (
    <>
      {blocks.map((block, index) => (
        <script
          key={index}
          type="application/ld+json"
          // The payload is built from typed objects, and `<` is escaped so a
          // product name can never close the script element.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
