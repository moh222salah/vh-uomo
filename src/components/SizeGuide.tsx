'use client';

import { useRef } from 'react';

export default function SizeGuide({
  title,
  note,
  close,
  head,
  rows,
}: {
  title: string;
  note: string;
  close: string;
  head: string[];
  rows: string[][];
}) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  return (
    <>
      <button type="button" className="pdp-link" onClick={() => dialog.current?.showModal()}>
        {title}
      </button>
      <dialog ref={dialog} className="pdp-sheet" aria-label={title}>
        <h2 className="text-2xl">{title}</h2>
        <table>
          <thead>
            <tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs leading-relaxed text-ink/60">{note}</p>
        <button type="button" className="btn btn-ghost mt-6" onClick={() => dialog.current?.close()}>
          {close}
        </button>
      </dialog>
    </>
  );
}
