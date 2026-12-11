import { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import readmeContent from '../README.md?raw';

marked.setOptions({
  gfm: true,
  breaks: false,
});

export default function App() {
  const renderedHtml = useMemo(() => {
    const rawHtml = marked.parse(readmeContent, { async: false });
    const sanitized = DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ['align', 'width', 'target', 'rel'],
    });

    const doc = new DOMParser().parseFromString(sanitized, 'text/html');
    doc.querySelectorAll('a[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    });

    return doc.body.innerHTML;
  }, []);

  return (
    <div className="min-h-screen bg-[#0d1117] px-4 py-8 text-[#e6edf3]">
      <main className="mx-auto max-w-[960px] overflow-hidden rounded-md border border-[#30363d] bg-[#0d1117]">
        <header className="flex items-center justify-between border-b border-[#30363d] bg-[#161b22] px-4 py-2.5 text-xs text-[#8b949e]">
          <div className="flex items-center gap-2 font-mono">
            <span className="font-semibold text-[#e6edf3]">Ayusi04</span>
            <span>/</span>
            <span>README.md</span>
          </div>
          <a
            href="https://github.com/Ayusi04/Ayusi04"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8b949e] transition-colors hover:text-[#e6edf3]"
          >
            View on GitHub
          </a>
        </header>
        <article
          className="markdown-body p-6 sm:p-8"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </main>
    </div>
  );
}
