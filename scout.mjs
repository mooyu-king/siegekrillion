// Original 32px scout. Eyes, headset, jaw and status light animate independently.
export function scout(mood,label){
 return `<div class="scout ${mood}"><svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#4778ae" d="M4 31v-4h4v-2h16v2h4v4z"/><path fill="#21416d" d="M10 25h12v7H10z"/>
 <g class="helmet">
 <path fill="#061022" d="M4 10h2V6h3V3h4V1h9v2h3v4h3v5h2v10h-4v3h-4v3H11v-2H7v-4H2v-9h2z"/>
 <path fill="#5089b8" d="M6 12V7h3V5h3V3h10v2h2v3h2v4z"/>
 <path fill="#a7eaff" d="M7 10V7h3V5h4V3h6v2h-5v2h-4v3z"/>
 <path fill="#234476" d="M18 3h4v2h2v3h2v4H14V9h4z"/>
 <path fill="#ff9937" d="M8 13h18v7H8z"/><path fill="#ffcf5c" d="M8 13h17v4H8z"/>
 <path fill="#fff5ce" d="M9 13h4v1h-3v2H9z"/>
 <g class="blink" fill="#241739"><path class="normal" d="M12 15h2v4h-2zM21 15h2v4h-2z"/><path class="happy" d="M11 18v-2h1v-1h2v1h1v2h-1v-1h-2v1zM20 18v-2h1v-1h2v1h1v2h-1v-1h-2v1z"/><path class="worry" d="M11 16h2v-1h2v2h-2v1h-2zM20 15h2v1h2v2h-2v-1h-2z"/></g>
 <path fill="#457aa2" d="M9 21h6v-1h5v1h5v2h-3v2h-9v-2H9z"/><path fill="#122749" d="M14 22h7v2h-7z"/>
 <path fill="#96c8df" d="M3 13h4v9H3zM27 14h2v7h-2zM3 5h1v9H3zM5 21h2v3h5v2H5z"/><path fill="#069bb8" d="M4 15h2v5H4zM10 23h4v3h-4z"/>
 <path class="led" fill="#6affdb" d="M2 3h3v3H2z"/></g></svg><span role="status">${label}</span></div>`
}
