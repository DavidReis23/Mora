"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type RecordingStatus =
  | "idle"
  | "requesting"
  | "recording"
  | "stopping"
  | "ready";

type AudioPreview = {
  blob: Blob;
  url: string;
};

const MAX_DURATION = 120;

export function useVoiceRecorder() {
  const [status, setStatus] = useState<RecordingStatus>("idle");

  const [duration, setDuration] = useState(0);

  const [preview, setPreview] = useState<AudioPreview | null>(null);

  const [error, setError] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generationRef = useRef(0);

  const release = useCallback(() => {
    generationRef.current++;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const recorder = recorderRef.current;

    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;

      if (recorder.state !== "inactive") {
        recorder.stop();
      }

      recorderRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());

    streamRef.current = null;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return release;
  }, [release]);

  function cancel() {
    release();

    setStatus("idle");
    setDuration(0);
    setPreview(null);
    setError("");
  }

  function stop() {
    const recorder = recorderRef.current;

    if (!recorder || recorder.state !== "recording") {
      return;
    }

    setStatus("stopping");

    recorder.stop();
  }

  async function start() {
    if (status !== "idle") return;

    release();

    setError("");
    setPreview(null);
    setDuration(0);

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Seu navegador não oferece suporte à gravação de áudio.");

      return;
    }

    const generation = generationRef.current;

    setStatus("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      if (generation !== generationRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);

      recorderRef.current = recorder;

      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onerror = () => {
        release();

        setStatus("idle");
        setError("Não foi possível gravar o áudio.");
      };

      recorder.onstop = () => {
        if (generation !== generationRef.current) {
          return;
        }

        const blob = new Blob(chunks, {
          type: recorder.mimeType || chunks[0]?.type,
        });

        release();

        if (!blob.size) {
          setStatus("idle");
          setError("Nenhum áudio foi gravado.");
          return;
        }

        const url = URL.createObjectURL(blob);

        previewUrlRef.current = url;

        setPreview({ blob, url });
        setStatus("ready");
      };

      recorder.start();

      setStatus("recording");

      const startedAt = Date.now();

      timerRef.current = setInterval(() => {
        const seconds = Math.floor((Date.now() - startedAt) / 1000);

        setDuration(Math.min(seconds, MAX_DURATION));

        if (seconds >= MAX_DURATION && recorder.state === "recording") {
          setStatus("stopping");
          recorder.stop();
        }
      }, 250);
    } catch (error) {
      if (generation !== generationRef.current) {
        return;
      }

      release();

      setStatus("idle");

      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setError("Permita o acesso ao microfone para gravar áudio.");
      } else {
        setError("Não foi possível acessar seu microfone.");
      }
    }
  }

  return {
    status,
    duration,
    preview,
    error,
    start,
    stop,
    cancel,
  };
}

export function formatRecordingTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(
    2,
    "0",
  )}`;
}
