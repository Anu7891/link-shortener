import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import type { Link } from "../lib/api";
import { displayUrl } from "../lib/format";
import { CopyIcon, DownloadIcon } from "./Icons";
import { useCopy } from "../hooks/useCopy";

export function QrDialog({ link, onClose }: { link: Link | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState<string>("");
  const copy = useCopy();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (link) {
      QRCode.toDataURL(link.shortUrl, { width: 560, margin: 2, errorCorrectionLevel: "M", color: { dark: "#0E1116", light: "#FFFFFF" } })
        .then(setSrc)
        .catch(() => setSrc(""));
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [link]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // click on backdrop
      }}
      aria-labelledby="qr-title"
    >
      {link && (
        <div className="dialog__body">
          <h2 id="qr-title" className="dialog__title">
            QR code
          </h2>
          <p className="dialog__sub">{displayUrl(link.shortUrl)}</p>
          <div className="qr">{src ? <img src={src} alt={`QR code for ${link.shortUrl}`} width={280} height={280} /> : null}</div>
          <div className="dialog__actions">
            <a className="btn btn--primary" href={src} download={`snip-${link.code}.png`}>
              <DownloadIcon /> Download PNG
            </a>
            <button type="button" className="btn btn--secondary" onClick={() => copy(link.shortUrl)}>
              <CopyIcon /> Copy link
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
