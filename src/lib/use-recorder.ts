import {
  type AudioPlayer,
  RecordingPresets,
  createAudioPlayer,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { useCallback, useEffect, useRef, useState } from "react";
import { resetAudioModeAfterRecording, stopSpeaking } from "./audio";

/**
 * Grabadora offline de voz usando Expo Audio SDK 58.
 * Restaura siempre `allowsRecording: false` al detener para que Android vuelva
 * a reproducir por el altavoz principal (y no el auricular de llamadas).
 */
export function useRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder, 250);
  const [uri, setUri] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedDurationSec, setSavedDurationSec] = useState(0);
  const playerRef = useRef<AudioPlayer | null>(null);
  const subRef = useRef<{ remove: () => void } | null>(null);
  const recordingRef = useRef(false);

  const releasePlayer = useCallback(() => {
    if (subRef.current) {
      try {
        subRef.current.remove();
      } catch {
        /* noop */
      }
      subRef.current = null;
    }
    if (playerRef.current) {
      try {
        playerRef.current.pause();
        playerRef.current.remove();
      } catch {
        /* noop */
      }
      playerRef.current = null;
    }
    setPlaying(false);
  }, []);

  const restorePlaybackMode = useCallback(async () => {
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
        interruptionMode: "mixWithOthers",
      });
    } catch {
      /* noop */
    }
    resetAudioModeAfterRecording();
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    setError(null);
    releasePlayer();
    stopSpeaking();
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError("denied");
        return false;
      }
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      recordingRef.current = true;
      return true;
    } catch {
      recordingRef.current = false;
      setError("unavailable");
      await restorePlaybackMode();
      return false;
    }
  }, [recorder, releasePlayer, restorePlaybackMode]);

  const stop = useCallback(async (): Promise<string | null> => {
    if (!recordingRef.current && !state.isRecording) return uri;
    const approxSec = Math.max(0, Math.round((state.durationMillis || 0) / 1000));
    recordingRef.current = false;
    try {
      await recorder.stop();
      const recordedUri = recorder.uri ?? null;
      if (recordedUri) setUri(recordedUri);
      setSavedDurationSec((prev) => Math.max(approxSec, prev));
      await restorePlaybackMode();
      return recordedUri;
    } catch {
      setError("stop-failed");
      await restorePlaybackMode();
      return null;
    }
  }, [recorder, state.isRecording, state.durationMillis, uri, restorePlaybackMode]);

  const playRecording = useCallback(async () => {
    if (!uri) return;
    if (playing) {
      releasePlayer();
      return;
    }
    stopSpeaking();
    releasePlayer();
    try {
      await restorePlaybackMode();
      const player = createAudioPlayer(uri);
      playerRef.current = player;
      setPlaying(true);
      subRef.current = player.addListener("playbackStatusUpdate", (status) => {
        if (status.didJustFinish) {
          releasePlayer();
        }
      });
      player.play();
    } catch {
      releasePlayer();
      setError("playback-failed");
    }
  }, [uri, playing, releasePlayer, restorePlaybackMode]);

  const reset = useCallback(() => {
    releasePlayer();
    setUri(null);
    setSavedDurationSec(0);
    setError(null);
  }, [releasePlayer]);

  useEffect(() => {
    return () => {
      releasePlayer();
      if (recordingRef.current) {
        recordingRef.current = false;
        recorder.stop().catch(() => {});
        setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: false,
          interruptionMode: "mixWithOthers",
        }).catch(() => {});
        resetAudioModeAfterRecording();
      }
    };
  }, [recorder, releasePlayer]);

  return {
    recording: state.isRecording,
    durationSec: state.isRecording ? Math.round((state.durationMillis || 0) / 1000) : savedDurationSec,
    uri,
    playing,
    error,
    start,
    stop,
    playRecording,
    stopPlayback: releasePlayer,
    reset,
  };
}
