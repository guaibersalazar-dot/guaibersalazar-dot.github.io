import standaloneHtml from '../generated/romer-kpis-autonomo.html?raw';

export const IS_STANDALONE_BUNDLE = false;

export function downloadStandaloneHtml(): void {
  const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'romer_kpis_operativos_autonomo.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
