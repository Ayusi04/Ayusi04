import { useMemo, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import readmeContent from '../README.md?raw';

marked.setOptions({
  gfm: true,
  breaks: false,
});

const localAssetModules = import.meta.glob('../assets/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const assetUrlMap = Object.fromEntries(
  Object.entries(localAssetModules).map(([key, url]) => [
    key.replace('../assets/', './assets/'),
    url,
  ])
);

export default function App() {
  const [copied, setCopied] = useState(false);

  const renderedHtml = useMemo(() => {
    const rawHtml = marked.parse(readmeContent, { async: false });
    const sanitized = DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ['align', 'valign', 'width', 'colspan', 'target', 'rel'],
    });

    const doc = new DOMParser().parseFromString(sanitized, 'text/html');
    doc.querySelectorAll('img[src]').forEach((img) => {
      const src = img.getAttribute('src');
      if (src && assetUrlMap[src]) {
        img.setAttribute('src', assetUrlMap[src]);
      }
    });

    doc.querySelectorAll('a[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    });

    return doc.body.innerHTML;
  }, []);

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard.writeText(readmeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07050f] px-4 py-8 text-[#e6edf3]">
      <main className="mx-auto max-w-[960px] overflow-hidden rounded-lg border border-[#3b2667] bg-[#0d0a1a] shadow-2xl shadow-purple-950/30">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3b2667] bg-[#140e29] px-4 py-2.5 text-xs text-[#a78bfa]">
          <div className="flex items-center gap-2 font-mono">
            <span className="font-semibold text-[#f5f3ff]">Ayusi04</span>
            <span>/</span>
            <span>README.md</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyReadme}
              className="cursor-pointer rounded border border-[#5b38a6] bg-[#1e1440] px-2.5 py-1 font-mono text-[11px] text-[#ddd6fe] transition-colors hover:border-[#a78bfa] hover:text-white"
            >
              {copied ? 'Copied Markdown ✓' : 'Copy README.md'}
            </button>
            <a
              href="https://github.com/Ayusi04/Ayusi04"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#c4b5fd] transition-colors hover:text-white"
            >
              GitHub ↗
            </a>
          </div>
        </header>
        <article
          className="markdown-body p-6 sm:p-8"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </main>
    </div>
  );
}
