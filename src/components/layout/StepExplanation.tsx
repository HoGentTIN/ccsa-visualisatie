import { HelpCircle, X } from 'lucide-react'
import { useVisualizerStore, selectCurrentFrame } from '@/store/useVisualizerStore'

export function ExplanationToggleButton({ className = '' }: { className?: string }) {
    const showExplanation = useVisualizerStore(s => s.showExplanation)
    const toggleExplanation = useVisualizerStore(s => s.toggleExplanation)
    const frame = useVisualizerStore(selectCurrentFrame)

    if (!frame) return null

    return (
        <button
            type="button"
            onClick={toggleExplanation}
            aria-label={showExplanation ? 'Verberg uitleg bij deze stap' : 'Toon uitleg bij deze stap'}
            aria-expanded={showExplanation}
            title={showExplanation ? 'Verberg uitleg' : 'Toon uitleg bij deze stap'}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full border transition-colors shrink-0 cursor-pointer ${
                showExplanation
                    ? 'bg-amber-100 dark:bg-amber-900/60 border-amber-400 dark:border-amber-500 text-amber-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900'
                    : 'bg-neutral-50 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-600 text-neutral-600 dark:text-neutral-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:border-amber-300 dark:hover:border-amber-600 hover:text-amber-700 dark:hover:text-amber-300'
            } ${className}`}
        >
            <HelpCircle className="w-3.5 h-3.5" />
        </button>
    )
}

export default function StepExplanation() {
    const showExplanation = useVisualizerStore(s => s.showExplanation)
    const setShowExplanation = useVisualizerStore(s => s.setShowExplanation)
    const currentFrameIndex = useVisualizerStore(s => s.currentFrameIndex)
    const totalFrames = useVisualizerStore(s => s.frames.length)
    const frame = useVisualizerStore(selectCurrentFrame)

    if (!showExplanation || !frame) return null

    const explanationText = frame.explanation ?? frame.description

    return (
        <div
            role="region"
            aria-label="Uitleg bij huidige stap"
            className="bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200 dark:border-amber-800/70 px-4 py-2.5 flex items-start gap-3 shrink-0"
        >
            <div className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-900/70 border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 shrink-0">
                <HelpCircle className="w-3.5 h-3.5" />
            </div>

            <div className="flex-1 min-w-0 text-xs leading-relaxed">
                <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-amber-900 dark:text-amber-300 uppercase tracking-wider text-[10px]">
                        Uitleg · Stap {currentFrameIndex + 1} / {totalFrames}
                    </span>
                </div>
                <p className="text-amber-950 dark:text-amber-100 font-medium">{frame.description}</p>
                {explanationText && explanationText !== frame.description && (
                    <p className="mt-1 text-amber-900/90 dark:text-amber-200/90 whitespace-pre-line">{explanationText}</p>
                )}
            </div>

            <button
                type="button"
                onClick={() => setShowExplanation(false)}
                aria-label="Sluit uitleg"
                title="Sluit uitleg"
                className="p-1 rounded-md text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 hover:text-amber-900 dark:hover:text-amber-100 transition-colors shrink-0 cursor-pointer"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    )
}
