import React, { useState } from 'react';
import { Save, Download, X, Sun, Moon, Sunrise, Sunset } from 'lucide-react';
import { REGIONS } from '../data/regions';
import { getSaveSlots } from '../state/useGameStore';
import { GameSaveState, GameSettings, TimeOfDay, WeatherType } from '../types/game';

interface SaveLoadModalProps {
  onSaveSlot: (slot: number) => void;
  onLoadSlot: (slot: number) => void;
  onClose: () => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  onSaveSlot,
  onLoadSlot,
  onClose,
}) => {
  const [, setTick] = useState(0);
  const slots = getSaveSlots();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d21]/75 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <h2 className="font-display text-xl font-bold text-[#eef0ff]">
            Save &amp; Load Journey
          </h2>
          <button
            onClick={onClose}
            aria-label="Close Save Menu"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <p className="text-xs text-[#a5add4]">
            Your progress auto-saves continuously. Use these three slots to keep manual checkpoints.
          </p>

          {slots.map(({ slot, data }) => (
            <div
              key={slot}
              className="flex items-center justify-between gap-3 p-4 rounded-lg bg-[#1d2145] border border-[#eef0ff]/10"
            >
              <div>
                <div className="text-sm font-semibold text-[#eef0ff]">
                  Save Slot {slot}
                </div>
                {data ? (
                  <div className="text-xs text-[#b5bce0] mt-0.5">
                    {REGIONS[data.currentRegion].name} · {data.collectedFragments.length}/5 Wishes · Day {data.dayCount}
                  </div>
                ) : (
                  <div className="text-xs text-[#6d74a1] mt-0.5">Empty Slot</div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onSaveSlot(slot);
                    setTick((t) => t + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#f4b966] text-[#161936] text-xs font-semibold hover:bg-[#ffe3a8] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                {data && (
                  <button
                    onClick={() => onLoadSlot(slot)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#282d5c] text-[#eef0ff] text-xs font-semibold hover:bg-[#353b75] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  state: GameSaveState;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onSetTimeWeather: (time: TimeOfDay, weather: WeatherType) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  settings,
  onUpdateSettings,
  onSetTimeWeather,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0b0d21]/75 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md bg-[#161936] border border-[#f4b966]/35 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#eef0ff]/10">
          <h2 className="font-display text-xl font-bold text-[#eef0ff]">
            Settings &amp; Atmosphere
          </h2>
          <button
            onClick={onClose}
            aria-label="Close Settings"
            className="p-2 rounded-lg text-[#a5add4] hover:text-[#eef0ff] hover:bg-[#252954] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <div className="flex justify-between text-xs text-[#eef0ff] mb-1.5">
              <span>Music Volume</span>
              <span className="font-mono-tabular text-[#f4b966]">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onUpdateSettings({ ...settings, musicVolume: Number(e.target.value) })
              }
              className="w-full accent-[#f4b966]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-[#eef0ff] mb-1.5">
              <span>Sound Effects Volume</span>
              <span className="font-mono-tabular text-[#f4b966]">
                {Math.round(settings.sfxVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onUpdateSettings({ ...settings, sfxVolume: Number(e.target.value) })
              }
              className="w-full accent-[#f4b966]"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-[#eef0ff]">Show On-Screen Directional Pad</span>
            <button
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  showTouchControls: !settings.showTouchControls,
                })
              }
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                settings.showTouchControls
                  ? 'bg-[#f4b966] text-[#161936]'
                  : 'bg-[#252954] text-[#c5cbe8]'
              }`}
            >
              {settings.showTouchControls ? 'Shown' : 'Hidden'}
            </button>
          </div>

          <div className="border-t border-[#eef0ff]/10 pt-4">
            <div className="text-xs font-semibold text-[#f4b966] mb-2">
              Time of Day &amp; Weather
            </div>
            <div className="grid grid-cols-4 gap-1.5 mb-3">
              {(
                [
                  ['dawn', Sunrise],
                  ['day', Sun],
                  ['dusk', Sunset],
                  ['night', Moon],
                ] as const
              ).map(([t, Icon]) => (
                <button
                  key={t}
                  onClick={() => onSetTimeWeather(t, state.weather)}
                  className={`flex items-center justify-center gap-1 py-2 rounded-md text-xs capitalize cursor-pointer ${
                    state.timeOfDay === t
                      ? 'bg-[#f4b966] text-[#161936] font-semibold'
                      : 'bg-[#1d2145] text-[#c5cbe8] hover:text-[#eef0ff]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(['snow', 'flurry', 'clear', 'aurora'] as WeatherType[]).map((w) => (
                <button
                  key={w}
                  onClick={() => onSetTimeWeather(state.timeOfDay, w)}
                  className={`py-1.5 rounded-md text-xs capitalize cursor-pointer ${
                    state.weather === w
                      ? 'bg-[#38bdf8] text-[#0f172a] font-semibold'
                      : 'bg-[#1d2145] text-[#c5cbe8] hover:text-[#eef0ff]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
