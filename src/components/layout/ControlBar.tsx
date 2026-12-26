import { useVisualizerStore } from '@/store/useVisualizerStore'
// import InputEditorModal from '@/components/input/InputEditorModal'

const MIN_DELAY_MS = 100
const MAX_DELAY_MS = 2000

export default function ControlBar() {
    const {
        frames, currentFrameIndex,
        isPlaying, setIsPlaying,
        stepForward, stepBackward, reset,
        playbackSpeed, setPlaybackSpeed,
        goToFrame,
    } = useVisualizerStore()

    const atStart  = currentFrameIndex === 0
    const atEnd    = currentFrameIndex === frames.length - 1
    const hasFrames = frames.length > 0

    return (
        <div className="h-14 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 flex items-center gap-2 px-4 shrink-0 shadow-[0_-1px_8px_rgba(15,23,42,0.04)] transition-colors">

            {/* Input editor */}
            {/*<InputEditorModal />*/}

            {/*<div className="w-px h-6 bg-neutral-200 mx-1" />*/}

            {/* Playback */}
            <button onClick={reset} disabled={!hasFrames || atStart}
                    className="px-3 py-1.5 rounded-lg text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-700">
                ⏮
            </button>
            <button onClick={() => stepBackward()} disabled={!hasFrames || atStart}
                    className="px-3 py-1.5 rounded-lg text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-700">
                ←
            </button>
            <button
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={!hasFrames || atEnd}
                className="px-4 py-1.5 rounded-lg text-sm bg-blue-600 text-white font-bold disabled:opacity-30 hover:bg-blue-500 min-w-[72px]">
                {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
            <button onClick={() => stepForward()} disabled={!hasFrames || atEnd}
                    className="px-3 py-1.5 rounded-lg text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 disabled:opacity-30 hover:bg-neutral-200 dark:hover:bg-neutral-700">
                →
            </button>

            {/* Speed */}
            <div className="flex items-center gap-2 ml-2">
                <span className="text-neutral-500 dark:text-neutral-400 text-xs font-semibold">Speed</span>
                <span className="text-neutral-400 dark:text-neutral-500 text-[10px]">Traag</span>
                <input
                    type="range"
                    min={MIN_DELAY_MS}
                    max={MAX_DELAY_MS}
                    step={100}
                    value={MIN_DELAY_MS + MAX_DELAY_MS - playbackSpeed}
                    onChange={e => setPlaybackSpeed(MIN_DELAY_MS + MAX_DELAY_MS - Number(e.target.value))}
                    aria-label="Afspeelsnelheid (links traag, rechts snel)"
                    className="w-20 accent-blue-600"
                />
                <span className="text-neutral-400 dark:text-neutral-500 text-[10px]">Snel</span>
                <span className="text-neutral-500 dark:text-neutral-400 text-xs w-12">{playbackSpeed}ms</span>
            </div>

            {/* Timeline scrubber */}
            {hasFrames && (
                <>
                    <input
                        type="range" min={0} max={frames.length - 1}
                        value={currentFrameIndex}
                        onChange={e => goToFrame(Number(e.target.value))}
                        className="flex-1 mx-2 accent-blue-600"
                    />
                    <span className="text-neutral-500 dark:text-neutral-400 text-xs whitespace-nowrap tabular-nums">
            {currentFrameIndex + 1} / {frames.length}
          </span>
                </>
            )}
        </div>
    )
}