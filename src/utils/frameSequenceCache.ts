/**
 * Number of rendered WebP frames currently present in public/frames/hero-pour/.
 * (Set to 36 to match frame_0001.webp .. frame_0036.webp; update to 72 if a full 72-frame render is exported.)
 */
export const FRAME_COUNT = 36;

export const getFramePath = (index: number): string =>
  `/frames/hero-pour/frame_${String(index + 1).padStart(4, "0")}.webp`;

export type DecodedFrame = ImageBitmap | HTMLImageElement;

interface CacheEntry {
  source: DecodedFrame;
  width: number;
  height: number;
  lastUsed: number;
}

/**
 * Bounded, direction-aware progressive WebP frame loader & decoder.
 * - Uses createImageBitmap() when available with HTMLImageElement.decode() fallback.
 * - Enforces a bounded decoded-frame LRU budget to cap raw RGBA pixel memory.
 * - Never evicts the currently displayed frame, Frame 0, or the final frame.
 */
export class FrameSequenceLoader {
  private cache = new Map<number, CacheEntry>();
  private inFlight = new Set<number>();
  private failed = new Set<number>();
  private queue: number[] = [];
  private disposed = false;
  private tick = 0;

  private activeFrameIndex = 0;
  private scrollDirection: 1 | -1 = 1;
  private maxCachedFrames: number;
  private maxConcurrency: number;
  private activeRequests = 0;

  private onFrameDecoded: (index: number) => void;
  private onErrorCallback?: (failedCount: number) => void;

  constructor(options: {
    isMobile: boolean;
    onFrameDecoded: (index: number) => void;
    onError?: (failedCount: number) => void;
  }) {
    this.maxCachedFrames = options.isMobile ? 14 : 36;
    this.maxConcurrency = options.isMobile ? 4 : 6;
    this.onFrameDecoded = options.onFrameDecoded;
    this.onErrorCallback = options.onError;
  }

  public setActiveFrame(index: number) {
    const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
    if (clamped !== this.activeFrameIndex) {
      this.scrollDirection = clamped >= this.activeFrameIndex ? 1 : -1;
      this.activeFrameIndex = clamped;
    }

    const existing = this.cache.get(clamped);
    if (existing) {
      existing.lastUsed = ++this.tick;
    } else {
      this.prioritize(clamped);
    }

    // Direction-aware prefetch window (next 5 frames in scroll direction + 2 behind)
    for (let step = 1; step <= 5; step++) {
      const ahead = clamped + step * this.scrollDirection;
      if (ahead >= 0 && ahead < FRAME_COUNT && !this.cache.has(ahead)) {
        this.enqueue(ahead, true);
      }
    }
    this.pumpQueue();
  }

  public startProgressivePreload() {
    // Phase A: Instant first frame
    this.prioritize(0);
    // Phase B: Final frame + initial critical buffer + stride anchors for fast jumps
    this.enqueue(FRAME_COUNT - 1, true);
    for (let i = 1; i < Math.min(10, FRAME_COUNT); i++) {
      this.enqueue(i, true);
    }
    for (let i = 0; i < FRAME_COUNT; i += 4) {
      this.enqueue(i, false);
    }
    // Phase C: Complete remaining sequence progressively
    for (let i = 0; i < FRAME_COUNT; i++) {
      this.enqueue(i, false);
    }
    this.pumpQueue();
  }

  public getExactFrame(index: number): CacheEntry | null {
    const entry = this.cache.get(index);
    if (entry) {
      entry.lastUsed = ++this.tick;
      return entry;
    }
    return null;
  }

  public getNearestFrame(index: number): CacheEntry | null {
    const exact = this.getExactFrame(index);
    if (exact) return exact;

    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const back = this.cache.get(index - offset);
      if (back) return back;
      const fwd = this.cache.get(index + offset);
      if (fwd) return fwd;
    }
    return null;
  }

  private prioritize(index: number) {
    if (this.cache.has(index) || this.inFlight.has(index)) return;
    const existingIdx = this.queue.indexOf(index);
    if (existingIdx !== -1) this.queue.splice(existingIdx, 1);
    this.queue.unshift(index);
    this.pumpQueue();
  }

  private enqueue(index: number, front: boolean) {
    if (
      index < 0 ||
      index >= FRAME_COUNT ||
      this.cache.has(index) ||
      this.inFlight.has(index) ||
      this.failed.has(index)
    ) {
      return;
    }
    if (this.queue.includes(index)) return;
    if (front) {
      this.queue.unshift(index);
    } else {
      this.queue.push(index);
    }
  }

  private pumpQueue() {
    if (this.disposed) return;
    while (this.activeRequests < this.maxConcurrency && this.queue.length > 0) {
      const next = this.queue.shift()!;
      if (this.cache.has(next) || this.inFlight.has(next)) continue;
      this.activeRequests++;
      this.inFlight.add(next);
      this.loadAndDecode(next, 0)
        .then((entry) => {
          if (this.disposed) {
            this.closeSource(entry.source);
            return;
          }
          this.cache.set(next, entry);
          this.evictIfNeeded();
          this.onFrameDecoded(next);
        })
        .catch(() => {
          this.failed.add(next);
          this.onErrorCallback?.(this.failed.size);
        })
        .finally(() => {
          this.inFlight.delete(next);
          this.activeRequests--;
          this.pumpQueue();
        });
    }
  }

  private async loadAndDecode(index: number, attempt: number): Promise<CacheEntry> {
    const url = getFramePath(index);
    try {
      if (typeof createImageBitmap === "function") {
        const res = await fetch(url, {
          priority: index === 0 ? "high" : "auto",
        } as RequestInit);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          lastUsed: ++this.tick,
        };
      }

      const img = await this.loadHtmlImage(url, index === 0);
      return {
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        lastUsed: ++this.tick,
      };
    } catch (err) {
      if (attempt < 2 && !this.disposed) {
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        return this.loadAndDecode(index, attempt + 1);
      }
      throw err;
    }
  }

  private loadHtmlImage(url: string, highPriority: boolean): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      if (highPriority) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "high";
      }
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().then(() => resolve(img)).catch(() => resolve(img));
        } else {
          resolve(img);
        }
      };
      img.onerror = () => reject(new Error(`Failed to load ${url}`));
      img.src = url;
    });
  }

  private evictIfNeeded() {
    while (this.cache.size > this.maxCachedFrames) {
      let oldestKey: number | null = null;
      let oldestTick = Infinity;

      for (const [key, entry] of this.cache.entries()) {
        // Never evict active frame, Frame 0, or final frame
        if (key === this.activeFrameIndex || key === 0 || key === FRAME_COUNT - 1) {
          continue;
        }
        if (entry.lastUsed < oldestTick) {
          oldestTick = entry.lastUsed;
          oldestKey = key;
        }
      }

      if (oldestKey === null) break;
      const evicted = this.cache.get(oldestKey);
      this.cache.delete(oldestKey);
      if (evicted) this.closeSource(evicted.source);
    }
  }

  private closeSource(source: DecodedFrame) {
    if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
      try {
        source.close();
      } catch {
        // Ignore already-closed bitmap
      }
    }
  }

  public dispose() {
    this.disposed = true;
    this.queue.length = 0;
    for (const entry of this.cache.values()) {
      this.closeSource(entry.source);
    }
    this.cache.clear();
    this.inFlight.clear();
  }
}
