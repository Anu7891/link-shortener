import { useMemo, useState } from "react";
import type { Link } from "../lib/api";
import { displayUrl, formatCount, fullDate, hostOf, timeAgo } from "../lib/format";
import { CopyIcon, ExternalIcon, LinkIcon, QrIcon, SearchIcon, TrashIcon } from "./Icons";
import { useCopy } from "../hooks/useCopy";

interface Props {
  links: Link[];
  loadingStats: boolean;
  highlight: string | null;
  onShowQr: (link: Link) => void;
  onRemove: (code: string) => void;
}

function Favicon({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  const host = hostOf(url);
  if (failed || !host) {
    return (
      <span className="favicon favicon--fallback" aria-hidden="true">
        <LinkIcon size={14} />
      </span>
    );
  }
  return (
    <img
      className="favicon"
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
      alt=""
      width={20}
      height={20}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function LinksTable({ links, loadingStats, highlight, onShowQr, onRemove }: Props) {
  const [query, setQuery] = useState("");
  const copy = useCopy();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return links;
    return links.filter((l) => l.code.toLowerCase().includes(q) || l.url.toLowerCase().includes(q));
  }, [links, query]);

  const totalClicks = links.reduce((sum, l) => sum + (l.clicks || 0), 0);

  return (
    <section className="panel links" aria-labelledby="links-title">
      <div className="links__head">
        <div>
          <h2 id="links-title" className="links__title">
            Your links
          </h2>
          <p className="links__meta">
            {links.length === 0
              ? "Stored in this browser"
              : `${links.length} ${links.length === 1 ? "link" : "links"}, ${formatCount(totalClicks)} ${totalClicks === 1 ? "click" : "clicks"} in total`}
          </p>
        </div>
        {links.length > 0 && (
          <label className="search">
            <SearchIcon />
            <span className="sr-only">Search links</span>
            <input type="search" inputMode="search" enterKeyHint="search" placeholder="Search links" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        )}
      </div>

      {links.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No links yet</p>
          <p className="empty__text">Links you create appear here with their click counts. They're saved in this browser, so nobody else sees your list.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No matches</p>
          <p className="empty__text">Nothing matches “{query}”. Try part of the short code or the destination.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Link</th>
                <th scope="col" className="num">
                  Clicks
                </th>
                <th scope="col">
                  Created
                </th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.code} className={l.code === highlight ? "is-new" : undefined}>
                  <td>
                    <div className="cell-link">
                      <Favicon url={l.url} />
                      <div className="cell-link__text">
                        <a className="cell-link__short" href={l.shortUrl} target="_blank" rel="noopener noreferrer">
                          /{l.code}
                        </a>
                        <span className="cell-link__dest" title={l.url}>
                          {displayUrl(l.url)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="num">
                    {loadingStats && l.clicks === undefined ? <span className="skeleton" /> : formatCount(l.clicks ?? 0)}
                    {l.lastClickedAt && <span className="num__sub hide-sm">last {timeAgo(l.lastClickedAt)}</span>}
                  </td>
                  <td className="muted cell-created" title={fullDate(l.createdAt)}>
                    {timeAgo(l.createdAt)}
                  </td>
                  <td className="cell-actions">
                    <div className="row-actions">
                      <button type="button" className="icon-btn" onClick={() => copy(l.shortUrl)} aria-label={`Copy /${l.code}`} title="Copy">
                        <CopyIcon />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => onShowQr(l)} aria-label={`QR code for /${l.code}`} title="QR code">
                        <QrIcon />
                      </button>
                      <a className="icon-btn" href={l.shortUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open /${l.code}`} title="Open">
                        <ExternalIcon />
                      </a>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => onRemove(l.code)}
                        aria-label={`Remove /${l.code} from this list`}
                        title="Remove from list"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
