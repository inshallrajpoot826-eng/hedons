import React from 'react';

// IMPORTANT: these are clearly marked placeholder measurements, not real HEDONS specs.
// Per the brief, we do not invent official measurements. Replace with actual garment
// measurements before launch.
const ROWS = [
  ['S', '36-38"', '28-30"'],
  ['M', '38-40"', '30-32"'],
  ['L', '40-42"', '32-34"'],
  ['XL', '42-44"', '34-36"'],
  ['XXL', '44-46"', '36-38"'],
];

const SizeGuide = () => (
  <div className="container-hedons py-16 max-w-2xl">
    <p className="care-tag text-stone mb-3">Help</p>
    <h1 className="font-display text-4xl mb-4">Size Guide</h1>
    <p className="care-tag !border-sale !text-sale !p-4 w-full !items-start mb-8">
      Placeholder measurements shown below — not yet confirmed HEDONS specifications.
      Replace with real garment measurements before this page goes live.
    </p>
    <table className="w-full text-sm border border-line/20">
      <thead>
        <tr className="bg-paper">
          <th className="p-3 border border-line/20 text-left">Size</th>
          <th className="p-3 border border-line/20 text-left">Chest</th>
          <th className="p-3 border border-line/20 text-left">Waist</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (
              <td key={i} className="p-3 border border-line/20">{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default SizeGuide;
