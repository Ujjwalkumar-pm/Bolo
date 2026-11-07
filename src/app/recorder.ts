// Records one spoken answer. Stops by itself after the patient goes quiet,
// so nobody has to hold a button or find a "stop" control.

const SILENCE_MS = 1700;
const MAX_MS = 45000;
const NO_SPEECH_MS = 9000;

export class Recorder {
  private stopFn: (() => void) | null = null;

  stop() {
    this.stopFn?.();
  }

  async record(onLevel?: (level: number) => void): Promise<Blob> {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find(
      (m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m),
    );
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: BlobPart[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);

    return new Promise<Blob>((resolve) => {
      let heard = false;
      let quietSince = performance.now();
      const startedAt = performance.now();
      let raf = 0;

      const finish = () => {
        cancelAnimationFrame(raf);
        onLevel?.(0);
        if (rec.state !== "inactive") rec.stop();
      };
      this.stopFn = finish;

      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
        resolve(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
      };

      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        const rms = Math.sqrt(sum / buf.length);
        onLevel?.(Math.min(1, rms * 12));
        const now = performance.now();
        if (rms > 0.02) {
          heard = true;
          quietSince = now;
        }
        const elapsed = now - startedAt;
        if ((heard && now - quietSince > SILENCE_MS) || elapsed > MAX_MS || (!heard && elapsed > NO_SPEECH_MS)) {
          finish();
          return;
        }
        raf = requestAnimationFrame(tick);
      };

      rec.start(250);
      raf = requestAnimationFrame(tick);
    });
  }
}
