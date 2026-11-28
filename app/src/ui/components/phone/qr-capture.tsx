"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { CameraVideo, CameraVideoOff, Image as ImageIcon, Keyboard } from "react-bootstrap-icons";
import type QrScanner from "qr-scanner";

type Status = "idle" | "starting" | "scanning" | "processing";
type ScanError = "secureContext" | "cameraDenied" | "cameraMissing" | "cameraBusy" | "cameraFailed" | "imageFailed" | "imageTooLarge";

function release(scanner: QrScanner | null, video: HTMLVideoElement | null) {
  scanner?.destroy();
  if (typeof MediaStream !== "undefined" && video?.srcObject instanceof MediaStream) video.srcObject.getTracks().forEach(track => track.stop());
  if (video) video.srcObject = null;
  video?.remove();
}

export function QrCapture({ onDecoded, onBegin, onManual }: { onDecoded: (value: string) => void; onBegin: () => void; onManual: () => void }) {
  const t = useTranslations("home.qr");
  const host = useRef<HTMLDivElement>(null), generation = useRef(0);
  const capture = useRef<{ scanner: QrScanner | null; video: HTMLVideoElement | null }>({ scanner: null, video: null });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<ScanError | null>(null);
  const cancelPending = useCallback(() => { generation.current++; }, []);
  const stop = useCallback(() => {
    cancelPending();
    const session = capture.current;
    release(session.scanner, session.video); session.scanner = null; session.video = null;
    setStatus("idle");
  }, [cancelPending]);
  useEffect(() => {
    const session = capture.current;
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", hide);
    return () => { cancelPending(); release(session.scanner, session.video); session.scanner = null; session.video = null; document.removeEventListener("visibilitychange", hide); };
  }, [cancelPending, stop]);

  const start = async () => {
    stop(); onBegin(); setError(null);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) { setError("secureContext"); return; }
    const attempt = ++generation.current, container = host.current;
    if (!container) return;
    // A separate element owns each attempt, including a late permission response.
    const element = document.createElement("video");
    element.muted = true; element.playsInline = true; element.setAttribute("aria-label", t("cameraPreview"));
    capture.current.video = element; container.appendChild(element);
    setStatus("starting");
    let instance: QrScanner | null = null;
    try {
      const { default: Scanner } = await import("qr-scanner");
      if (attempt !== generation.current) return;
      instance = new Scanner(element, result => {
        if (attempt !== generation.current) return;
        stop(); onDecoded(result.data);
      }, { preferredCamera: "environment", maxScansPerSecond: 5, returnDetailedScanResult: true });
      capture.current.scanner = instance;
      await instance.start();
      if (attempt !== generation.current) { release(instance, element); return; }
      setStatus("scanning");
    } catch (cause) {
      release(instance, element);
      if (attempt !== generation.current) return;
      capture.current.scanner = null; capture.current.video = null; setStatus("idle");
      const name = cause instanceof Error ? cause.name : "";
      setError(name === "NotAllowedError" || name === "SecurityError" ? "cameraDenied"
        : name === "NotFoundError" || name === "OverconstrainedError" ? "cameraMissing"
        : name === "NotReadableError" ? "cameraBusy" : "cameraFailed");
    }
  };
  const readImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]; event.currentTarget.value = "";
    if (!file) return;
    stop(); onBegin(); setError(null);
    if (file.size > 10 * 1024 * 1024) { setError("imageTooLarge"); return; }
    const attempt = ++generation.current;
    setStatus("processing");
    try {
      const { default: Scanner } = await import("qr-scanner");
      if (attempt !== generation.current) return;
      const result = await Scanner.scanImage(file, { returnDetailedScanResult: true });
      if (attempt !== generation.current) return;
      setStatus("idle"); onDecoded(result.data);
    } catch {
      if (attempt !== generation.current) return;
      setStatus("idle"); setError("imageFailed");
    }
  };
  const busy = status === "starting" || status === "processing";
  return <section aria-label={t("scanner")} className="phone-qr-capture">
    <div className="phone-qr-camera" data-camera-status={status}>
      <div ref={host} className="phone-qr-video" />
      {status !== "scanning" && <span className="phone-qr-camera-caption"><CameraVideo aria-hidden="true" />{t(`status.${status}`)}</span>}
    </div>
    <p role="status" className="phone-qr-hint">{t(status === "scanning" ? "aim" : "cameraHint")}</p>
    <div className="phone-qr-actions">
      <button type="button" className="phone-qr-button" disabled={status === "processing"} onClick={status === "scanning" || status === "starting" ? stop : start} data-qr-camera>
        {status === "scanning" || status === "starting" ? <CameraVideoOff aria-hidden="true" /> : <CameraVideo aria-hidden="true" />}
        {t(status === "scanning" || status === "starting" ? "stopCamera" : "startCamera")}
      </button>
      <label className="phone-qr-upload"><ImageIcon aria-hidden="true" />{t("fromImage")}
        <input type="file" accept="image/*" aria-label={t("fromImage")} disabled={busy} onChange={readImage} data-qr-image />
      </label>
      <button type="button" className="phone-qr-button phone-qr-secondary" onClick={onManual} data-qr-manual-open><Keyboard aria-hidden="true" />{t("manualEntry")}</button>
    </div>
    {error && <p role="alert" className="phone-qr-error">{t(`errors.${error}`)}</p>}
  </section>;
}
