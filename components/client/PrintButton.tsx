"use client";

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()} 
      className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors print:hidden"
    >
      🖨️ Télécharger en PDF
    </button>
  );
}