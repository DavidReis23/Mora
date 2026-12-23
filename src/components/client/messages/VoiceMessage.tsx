"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";
import { Mic, Pause, Play } from "lucide-react";

import { getInitials } from "@/lib/profile";

import MessageStatus, { type DeliveryStatus } from "./MessageStatus";

import styles from "./VoiceMessage.module.css";

type VoiceMessageProps = {
  src: string;
  time: string;
  name: string;
  avatarUrl?: string | null;
  status?: DeliveryStatus;
  sent?: boolean;
};

const speeds = [1, 1.5, 2] as const;

type Speed = (typeof speeds)[number];

const barCount = 40;

let activeAudio: HTMLAudioElement | null = null;

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function generateWaveform(buffer: AudioBuffer) {
  const samples = buffer.getChannelData(0);

  const peaks = Array.from({ length: barCount }, (_, index) => {
    const start = Math.floor((index * samples.length) / barCount);

    const end = Math.floor(((index + 1) * samples.length) / barCount);

    let peak = 0;

    for (let i = start; i < end; i++) {
      peak = Math.max(peak, Math.abs(samples[i]));
    }

    return peak;
  });

  const maximum = Math.max(...peaks, 0.01);

  return peaks.map((peak) => Math.max(4, Math.round((peak / maximum) * 32)));
}

export default function VoiceMessage({
  src,
  time,
  name,
  avatarUrl,
  status = "local",
  sent = true,
}: VoiceMessageProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const [speed, setSpeed] = useState<Speed>(1);

  const [waveform, setWaveform] = useState<number[]>([]);

  const [error, setError] = useState(false);

  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const showAvatar = Boolean(avatarUrl && avatarUrl !== failedAvatarUrl);

  const progress =
    duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    async function loadWaveform() {
      let context: AudioContext | null = null;

      try {
        const response = await fetch(src, {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = await response.arrayBuffer();

        if (!active) return;

        context = new AudioContext();

        const buffer = await context.decodeAudioData(data);

        if (!active) return;

        setWaveform(generateWaveform(buffer));

        if (Number.isFinite(buffer.duration)) {
          setDuration(buffer.duration);
        }
      } catch {
        // Mantém a reprodução disponível sem as ondas sonoras.
      } finally {
        if (context && context.state !== "closed") {
          await context.close().catch(() => {});
        }
      }
    }

    void loadWaveform();

    return () => {
      active = false;
      controller.abort();
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      if (!audio) return;

      audio.pause();

      if (activeAudio === audio) {
        activeAudio = null;
      }
    };
  }, [src]);

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    setError(false);

    if (activeAudio && activeAudio !== audio) {
      activeAudio.pause();
    }

    try {
      audio.playbackRate = speed;

      await audio.play();
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") {
        return;
      }

      setError(true);
    }
  }

  function handlePlay() {
    const audio = audioRef.current;

    if (!audio) return;

    if (activeAudio && activeAudio !== audio) {
      activeAudio.pause();
    }

    activeAudio = audio;

    setPlaying(true);
  }

  function handlePause() {
    setPlaying(false);

    if (activeAudio === audioRef.current) {
      activeAudio = null;
    }
  }

  function handleEnded() {
    const audio = audioRef.current;

    if (audio) {
      audio.currentTime = 0;
    }

    setCurrentTime(0);

    handlePause();
  }

  function handleDurationChange() {
    const audio = audioRef.current;

    if (audio && Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
    }
  }

  function changeSpeed() {
    const index = speeds.indexOf(speed);

    const nextSpeed = speeds[(index + 1) % speeds.length];

    setSpeed(nextSpeed);

    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  }

  function seek(value: number) {
    const audio = audioRef.current;

    if (!audio || duration <= 0) return;

    const nextTime = Math.max(0, Math.min(value, duration));

    try {
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
    } catch {
      // O navegador ainda pode estar carregando o áudio.
    }
  }

  function handleError() {
    handlePause();
    setError(true);
  }

  return (
    <div className={`${styles.player} ${sent ? styles.sent : styles.received}`}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onError={handleError}
        onLoadedMetadata={handleDurationChange}
        onDurationChange={handleDurationChange}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        hidden
      />

      <div className={styles.identity}>
        {playing ? (
          <button
            type="button"
            className={styles.speed}
            onClick={changeSpeed}
            aria-label={`Velocidade atual: ${speed} vezes. Alterar velocidade`}
            title="Alterar velocidade"
          >
            {speed.toFixed(1).replace(".", ",")}x
          </button>
        ) : (
          <div className={styles.avatar}>
            {showAvatar && avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={`Foto de ${name}`}
                fill
                sizes="48px"
                className={styles.avatarImage}
                unoptimized
                onError={() => setFailedAvatarUrl(avatarUrl)}
              />
            ) : (
              <span>{getInitials(name)}</span>
            )}

            <span className={styles.micBadge}>
              <Mic size={11} aria-hidden="true" />
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        className={styles.playButton}
        onClick={togglePlayback}
        aria-label={playing ? "Pausar áudio" : "Reproduzir áudio"}
        title={playing ? "Pausar áudio" : "Reproduzir áudio"}
      >
        {playing ? (
          <Pause size={22} fill="currentColor" aria-hidden="true" />
        ) : (
          <Play size={22} fill="currentColor" aria-hidden="true" />
        )}
      </button>

      <div className={styles.track}>
        {waveform.length > 0 ? (
          <div className={styles.waveform} aria-hidden="true">
            {waveform.map((height, index) => (
              <span
                key={index}
                className={`${styles.bar} ${
                  index / waveform.length < progress ? styles.played : ""
                }`}
                style={{ height: `${height}px` }}
              />
            ))}
          </div>
        ) : (
          <div className={styles.fallbackTrack} aria-hidden="true" />
        )}

        <span
          className={styles.progressIndicator}
          style={{ left: `${progress * 100}%` }}
          aria-hidden="true"
        />

        <input
          type="range"
          className={styles.seekInput}
          min={0}
          max={duration || 1}
          step={0.01}
          value={Math.min(currentTime, duration)}
          disabled={!duration}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label="Posição da reprodução do áudio"
          aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`}
        />
      </div>

      <div className={styles.metadata}>
        <span>{formatTime(currentTime > 0 ? currentTime : duration)}</span>

        <div className={styles.delivery}>
          <time>{time}</time>

          {sent && <MessageStatus status={status} />}
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          Não foi possível reproduzir o áudio.
        </p>
      )}
    </div>
  );
}
