import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X, RotateCw } from 'lucide-react';
import { soundManager } from '../audio/SoundManager';
import { FragmentId, GameSaveState, PuzzleId } from '../types/game';

interface PuzzleOverlayProps {
  puzzleId: PuzzleId;
  state: GameSaveState;
  onSolveFragment: (fragments: FragmentId[], puzzleId: PuzzleId) => void;
  onCatchFish: (fishId: string) => void;
  onClose: () => void;
}

export const PuzzleOverlay: React.FC<PuzzleOverlayProps> = ({
  puzzleId,
  state,
  onSolveFragment,
  onCatchFish,
  onClose,
}) => {
  const alreadySolved = state.solvedPuzzles.includes(puzzleId);

  // 1. Fishing Mini-game state
  const [fishPhase, setFishPhase] = useState<'idle' | 'waiting' | 'bite' | 'result'>('idle');
  const [cursor, setCursor] = useState(50);
  const [lastCatch, setLastCatch] = useState<string | null>(null);
  const dirRef = useRef(1);

  useEffect(() => {
    if (puzzleId !== 'fishing' || fishPhase !== 'bite') return;
    const id = setInterval(() => {
      setCursor((c) => {
        const next = c + dirRef.current * 3.4;
        if (next >= 96) dirRef.current = -1;
        if (next <= 4) dirRef.current = 1;
        return Math.max(4, Math.min(96, next));
      });
    }, 24);
    return () => clearInterval(id);
  }, [puzzleId, fishPhase]);

  const startCast = () => {
    soundManager.play('splash');
    setLastCatch(null);
    setFishPhase('waiting');
    setTimeout(() => {
      soundManager.play('bell');
      setFishPhase('bite');
    }, 1100);
  };

  const reelIn = () => {
    if (fishPhase !== 'bite') return;
    if (cursor >= 34 && cursor <= 66) {
      const roll = Math.random();
      const caught =
        roll > 0.65 ? 'starlight_carp' : roll > 0.3 ? 'aurora_perch' : 'frostfin_trout';
      onCatchFish(caught);
      setLastCatch(
        caught === 'starlight_carp'
          ? 'Starlight Carp'
          : caught === 'aurora_perch'
            ? 'Aurora Ribbon Perch'
            : 'Frostfin Trout'
      );
    } else {
      setLastCatch('It slipped off the hook! Try reeling inside the golden zone.');
    }
    setFishPhase('result');
  };

  // 2. Mushrooms (Wonder)
  const targetMelody = ['blue', 'red', 'gold', 'violet'] as const;
  const [mushSeq, setMushSeq] = useState<string[]>([]);
  const [mushError, setMushError] = useState(false);

  const pressMushroom = (color: 'blue' | 'red' | 'gold' | 'violet') => {
    soundManager.play(`note_${color}`);
    if (alreadySolved) return;
    const next = [...mushSeq, color];
    const idx = next.length - 1;
    if (targetMelody[idx] !== color) {
      setMushError(true);
      setTimeout(() => {
        setMushSeq([]);
        setMushError(false);
      }, 650);
      return;
    }
    setMushSeq(next);
    if (next.length === targetMelody.length) {
      setTimeout(() => onSolveFragment(['wonder'], 'mushrooms_wonder'), 450);
    }
  };

  // 3. Ice Mirrors (Memories)
  const [mirrorAngles, setMirrorAngles] = useState<[number, number, number]>(
    alreadySolved ? [0, 0, 0] : [90, 180, 270]
  );

  const rotateMirror = (index: 0 | 1 | 2) => {
    soundManager.play('talk');
    if (alreadySolved) return;
    const next: [number, number, number] = [...mirrorAngles] as [number, number, number];
    next[index] = (next[index] + 90) % 360;
    setMirrorAngles(next);
    if (next[0] === 0 && next[1] === 0 && next[2] === 0) {
      setTimeout(() => onSolveFragment(['memories'], 'mirrors_memories'), 400);
    }
  };

  // 4. Constellation Star Dial (Hope)
  const [dialRotations, setDialRotations] = useState<[number, number, number, number]>(
    alreadySolved ? [0, 0, 0, 0] : [90, 270, 180, 90]
  );

  const rotateDial = (idx: 0 | 1 | 2 | 3) => {
    soundManager.play('bell');
    if (alreadySolved) return;
    const next = [...dialRotations] as [number, number, number, number];
    next[idx] = (next[idx] + 90) % 360;
    setDialRotations(next);
    if (next.every((r) => r === 0)) {
      setTimeout(() => onSolveFragment(['hope'], 'constellation_hope'), 400);
    }
  };

  // 5. Workshop Gear Hearth (Kindness & Togetherness)
  const [gears, setGears] = useState<[number, number, number]>(
    alreadySolved ? [3, 3, 3] : [1, 2, 0]
  );

  const turnGear = (idx: 0 | 1 | 2) => {
    soundManager.play('talk');
    if (alreadySolved) return;
    const next = [...gears] as [number, number, number];
    next[idx] = (next[idx] + 1) % 4;
    setGears(next);
    if (next[0] === 3 && next[1] === 3 && next[2] === 3) {
      setTimeout(() => onSolveFragment(['kindness', 'togetherness'], 'workshop_kindness'), 450);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0d21]/78 backdrop-blur-[3px] p-4">
      <div className="w-full max-w-lg bg-[#161936] border border-[#f4b966]/45 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#f4b966]" />
            <h2 className="font-display text-lg font-bold text-[#eef0ff]">
              {puzzleId === 'fishing' && 'Glimmerglass Pier Fishing'}
              {puzzleId === 'mushrooms_wonder' && 'Singing Mushrooms of Wonder'}
              {puzzleId === 'mirrors_memories' && 'Ice Mirror Prism Alignment'}
              {puzzleId === 'constellation_hope' && 'Snowpeak Constellation Dial'}
              {puzzleId === 'workshop_kindness' && "Toymaker's Gear Hearth"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Puzzle"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {/* 1. FISHING */}
          {puzzleId === 'fishing' && (
            <div className="space-y-4 text-center">
              <p className="text-xs text-[#c5cbe8]">
                Cast your line into the icy opening of Glimmerglass Lake and reel in when the bobber crosses the golden ring.
              </p>

              <div className="h-24 rounded-xl bg-[#10254a] border border-[#38bdf8]/30 flex flex-col items-center justify-center p-4">
                {fishPhase === 'idle' && (
                  <span className="text-sm text-[#93c5fd]">Calm icy ripples shimmer below the pier.</span>
                )}
                {fishPhase === 'waiting' && (
                  <span className="text-sm text-[#fde68a]">Waiting for a nibble...</span>
                )}
                {fishPhase === 'bite' && (
                  <div className="w-full space-y-2">
                    <div className="text-xs font-semibold text-[#fde047]">Bite! Reel now!</div>
                    <div className="relative h-5 rounded-full bg-[#0b1730] border border-[#eef0ff]/15 overflow-hidden">
                      <div
                        className="absolute inset-y-0 bg-[#f4b966]/45 border-x border-[#f4b966]"
                        style={{ left: '34%', width: '32%' }}
                      />
                      <div
                        className="absolute top-0.5 bottom-0.5 w-2.5 -ml-1 rounded-full bg-[#ffffff] shadow"
                        style={{ left: `${cursor}%` }}
                      />
                    </div>
                  </div>
                )}
                {fishPhase === 'result' && (
                  <span className="text-sm font-semibold text-[#eef0ff]">{lastCatch}</span>
                )}
              </div>

              <div className="flex justify-center gap-3">
                {fishPhase === 'bite' ? (
                  <button
                    onClick={reelIn}
                    className="px-6 py-2.5 rounded-lg bg-[#f4b966] text-[#161936] font-semibold text-sm hover:bg-[#ffe3a8] cursor-pointer"
                  >
                    Reel In!
                  </button>
                ) : (
                  <button
                    disabled={fishPhase === 'waiting'}
                    onClick={startCast}
                    className="px-6 py-2.5 rounded-lg bg-[#38bdf8] text-[#0f172a] font-semibold text-sm hover:bg-[#7dd3fc] disabled:opacity-50 cursor-pointer"
                  >
                    {fishPhase === 'result' ? 'Cast Again' : 'Cast Line'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 2. MUSHROOMS */}
          {puzzleId === 'mushrooms_wonder' && (
            <div className="space-y-4">
              <p className="text-xs text-[#c5cbe8] leading-relaxed">
                Harmonize the four luminous mushrooms in the order of a winter dawn:
                <span className="text-[#eef0ff] font-medium"> Sky Blue → Berry Red → Sun Gold → Deep Violet</span>.
              </p>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ['blue', 'Sky Blue', '#38bdf8'],
                    ['red', 'Berry Red', '#e11d48'],
                    ['gold', 'Sun Gold', '#fbbf24'],
                    ['violet', 'Deep Violet', '#a855f7'],
                  ] as const
                ).map(([key, label, col]) => {
                  const active = mushSeq.includes(key) || alreadySolved;
                  return (
                    <button
                      key={key}
                      onClick={() => pressMushroom(key)}
                      className={`p-4 rounded-xl border text-center transition-transform cursor-pointer ${
                        active
                          ? 'bg-[#252954] border-[#fde047] scale-[1.02]'
                          : 'bg-[#1d2145] border-[#eef0ff]/15 hover:border-[#eef0ff]/40'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full mx-auto mb-2"
                        style={{ backgroundColor: col, boxShadow: active ? `0 0 14px ${col}` : 'none' }}
                      />
                      <div className="text-xs font-semibold text-[#eef0ff]">{label}</div>
                    </button>
                  );
                })}
              </div>

              <div className="text-xs text-center font-mono-tabular">
                {alreadySolved ? (
                  <span className="text-[#34d399]">Fragment of Wonder Recovered!</span>
                ) : mushError ? (
                  <span className="text-[#fda4af]">The melody faltered — resetting sequence...</span>
                ) : (
                  <span className="text-[#a5add4]">Notes played: {mushSeq.length}/4</span>
                )}
              </div>
            </div>
          )}

          {/* 3. ICE MIRRORS */}
          {puzzleId === 'mirrors_memories' && (
            <div className="space-y-4">
              <p className="text-xs text-[#c5cbe8] leading-relaxed">
                Rotate each Frost Mirror until all three crystals point straight North (0°) toward the starlight reflection.
              </p>

              <div className="grid grid-cols-3 gap-3">
                {(['West Mirror', 'Center Mirror', 'East Mirror'] as const).map((name, idx) => {
                  const angle = mirrorAngles[idx as 0 | 1 | 2];
                  const aligned = angle === 0;
                  return (
                    <button
                      key={name}
                      onClick={() => rotateMirror(idx as 0 | 1 | 2)}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
                        aligned
                          ? 'bg-[#1f345c] border-[#93c5fd]'
                          : 'bg-[#1d2145] border-[#eef0ff]/15 hover:border-[#eef0ff]/35'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full border-2 border-[#bae6fd] flex items-center justify-center transition-transform"
                        style={{ transform: `rotate(${angle}deg)` }}
                      >
                        <div className="w-1.5 h-5 bg-[#fde047] rounded-full -mt-3" />
                      </div>
                      <span className="text-xs font-semibold text-[#eef0ff]">{name}</span>
                      <span className="text-[11px] font-mono-tabular text-[#93c5fd]">
                        {aligned ? 'Aligned (0°)' : `${angle}°`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {alreadySolved && (
                <div className="text-xs text-center text-[#34d399] font-semibold">
                  Glimmerglass reflects the stars again! Fragment of Memories recovered.
                </div>
              )}
            </div>
          )}

          {/* 4. CONSTELLATION DIAL */}
          {puzzleId === 'constellation_hope' && (
            <div className="space-y-4">
              <p className="text-xs text-[#c5cbe8] leading-relaxed">
                Rotate all four brass star rings until every constellation crest points upright (Aligned).
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['Great Bear', 'Crown', 'Lantern', 'Dove'] as const).map((name, idx) => {
                  const rot = dialRotations[idx as 0 | 1 | 2 | 3];
                  const aligned = rot === 0;
                  return (
                    <button
                      key={name}
                      onClick={() => rotateDial(idx as 0 | 1 | 2 | 3)}
                      className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
                        aligned
                          ? 'bg-[#2a2c5c] border-[#fde047]'
                          : 'bg-[#1d2145] border-[#eef0ff]/15 hover:border-[#eef0ff]/35'
                      }`}
                    >
                      <RotateCw
                        className="w-7 h-7 transition-transform"
                        style={{
                          transform: `rotate(${rot}deg)`,
                          color: aligned ? '#fde047' : '#a5b4fc',
                        }}
                      />
                      <span className="text-xs font-semibold text-[#eef0ff]">{name}</span>
                      <span className="text-[11px] font-mono-tabular text-[#f4b966]">
                        {aligned ? 'Aligned' : `${rot}°`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {alreadySolved && (
                <div className="text-xs text-center text-[#34d399] font-semibold">
                  The Snowpeak Constellation shines! Fragment of Hope recovered.
                </div>
              )}
            </div>
          )}

          {/* 5. WORKSHOP GEARS */}
          {puzzleId === 'workshop_kindness' && (
            <div className="space-y-4">
              <p className="text-xs text-[#c5cbe8] leading-relaxed">
                Set all three brass gears to notch <span className="text-[#f4b966] font-mono-tabular">3/3</span> so the Toymaker&apos;s Gift Engine and First Everlight Hearth turn together.
              </p>

              <div className="grid grid-cols-3 gap-3">
                {(['Warmth Cog', 'Generosity Cog', 'Fellowship Cog'] as const).map((name, idx) => {
                  const val = gears[idx as 0 | 1 | 2];
                  const ok = val === 3;
                  return (
                    <button
                      key={name}
                      onClick={() => turnGear(idx as 0 | 1 | 2)}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer ${
                        ok
                          ? 'bg-[#3b251e] border-[#fb923c]'
                          : 'bg-[#1d2145] border-[#eef0ff]/15 hover:border-[#eef0ff]/35'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-full border-4 border-dashed flex items-center justify-center transition-transform"
                        style={{
                          borderColor: ok ? '#fbbf24' : '#94a3b8',
                          transform: `rotate(${val * 90}deg)`,
                        }}
                      >
                        <div className="w-2.5 h-2.5 rounded-full bg-[#fbbf24]" />
                      </div>
                      <span className="text-xs font-semibold text-[#eef0ff] text-center">{name}</span>
                      <span className="text-[11px] font-mono-tabular text-[#f4b966]">
                        Notch {val}/3
                      </span>
                    </button>
                  );
                })}
              </div>

              {alreadySolved && (
                <div className="text-xs text-center text-[#34d399] font-semibold">
                  The Gift Engine hums! Fragments of Kindness &amp; Togetherness recovered.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
