"use client";
import React, { useEffect, useRef, useState } from "react";

export default function LiveVoiceEchoApp() {
  const [running, setRunning] = useState(false);
  const [delayTime, setDelayTime] = useState(0.3);
  const [feedback, setFeedback] = useState(0.4);
  const [error, setError] = useState("");

  const audioCtxRef = useRef(null);
  const delayRef = useRef(null);
  const feedbackRef = useRef(null);
  const srcRef = useRef(null);
  const streamRef = useRef(null);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ac = new AudioCtx();
      audioCtxRef.current = ac;

      const src = ac.createMediaStreamSource(stream);
      const delay = ac.createDelay(2.0);
      const fb = ac.createGain();

      delay.delayTime.value = delayTime;
      fb.gain.value = feedback;

      // feedback loop
      delay.connect(fb);
      fb.connect(delay);

      // dry + wet mix
      src.connect(ac.destination); // dry
      src.connect(delay);
      delay.connect(ac.destination); // wet

      srcRef.current = src;
      delayRef.current = delay;
      feedbackRef.current = fb;

      setRunning(true);
    } catch (e) {
      setError("Mic permission denied or not available.");
      console.error(e);
    }
  };

  const stop = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setRunning(false);
  };

  // update params live
  useEffect(() => {
    if (delayRef.current) delayRef.current.delayTime.value = delayTime;
    if (feedbackRef.current) feedbackRef.current.gain.value = feedback;
  }, [delayTime, feedback]);

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", color: "#fff", background: "#111", minHeight: "100vh" }}>
      <h1>🎙️ Live Voice Echo Made by Arsal</h1>
      {!running ? (
        <button onClick={start} style={{ padding: "10px 20px", margin: "10px" }}>
          Start Microphone
        </button>
      ) : (
        <button onClick={stop} style={{ padding: "10px 20px", margin: "10px", background: "red" }}>
          Stop
        </button>
      )}

      {error && <p style={{ color: "tomato" }}>{error}</p>}

      {running && (
        <div style={{ marginTop: 20 }}>
          <label>
            Delay Time: {delayTime.toFixed(2)}s
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.01"
              value={delayTime}
              onChange={(e) => setDelayTime(parseFloat(e.target.value))}
            />
          </label>
          <br />
          <label>
            Feedback: {(feedback * 100).toFixed(0)}%
            <input
              type="range"
              min="0"
              max="0.9"
              step="0.01"
              value={feedback}
              onChange={(e) => setFeedback(parseFloat(e.target.value))}
            />
          </label>
        </div>
      )}
    </div>
  );
}
