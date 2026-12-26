import { useState } from 'react'
import Sidebar    from './Sidebar'
import ControlBar from './ControlBar'
import StepExplanation from './StepExplanation'

interface AppShellProps {
    canvas: React.ReactNode
    code: React.ReactNode
    variables: React.ReactNode
    callStack?: React.ReactNode
}

export default function AppShell({ canvas, code, variables, callStack }: AppShellProps) {
    const [canvasHeightRatio, setCanvasHeightRatio] = useState(0.6) // 60% canvas, 40% bottom

    const handleDragStart = (e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault()
        const startY = e.clientY
        const startRatio = canvasHeightRatio

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const deltaY = moveEvent.clientY - startY
            // Use viewport height as approximation of total available height
            const deltaRatio = deltaY / window.innerHeight
            let next = startRatio + deltaRatio
            // Clamp so neither area becomes unusably small
            next = Math.min(0.85, Math.max(0.15, next))
            setCanvasHeightRatio(next)
        }

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
        }

        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('mouseup', handleMouseUp)
    }

    return (
        <div className="flex h-screen w-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 overflow-hidden transition-colors">
            <div className="flex flex-col flex-1 min-w-0">
                {/* Top: canvas + optional step explanation */}
                <div
                    className="border-b border-neutral-200 dark:border-neutral-800 overflow-hidden min-h-0 bg-white dark:bg-neutral-950 flex flex-col"
                    style={{ flex: `${canvasHeightRatio} 1 0%` }}
                >
                    <div className="flex-1 min-h-0 overflow-hidden">
                        {canvas}
                    </div>
                    <StepExplanation />
                </div>

                {/* Drag handle between canvas and bottom panels */}
                <div
                    onMouseDown={handleDragStart}
                    className="h-1 cursor-row-resize bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors"
                />

                {/* Bottom: code / variables / call stack */}
                <div
                    className="flex min-h-0 bg-white dark:bg-neutral-900"
                    style={{ flex: `${1 - canvasHeightRatio} 1 0%` }}
                >
                    <div className="flex-1 border-r border-neutral-200 dark:border-neutral-800 overflow-auto p-4">
                        {code}
                    </div>
                    <div className={`${callStack ? 'w-80 border-r border-neutral-200 dark:border-neutral-800' : 'w-80'} overflow-auto p-4`}>
                        {variables}
                    </div>
                    {callStack && (
                        <div className="w-80 overflow-auto p-4">
                            {callStack}
                        </div>
                    )}
                </div>

                {/* Keyboard hint bar */}
                <div className="px-4 py-1 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 flex gap-4 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <span><kbd className="bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 px-1 rounded">Space</kbd> play/pause</span>
                    <span><kbd className="bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 px-1 rounded">←</kbd><kbd className="bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 px-1 rounded ml-0.5">→</kbd> step</span>
                    <span><kbd className="bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 px-1 rounded">R</kbd> reset</span>
                </div>

                <ControlBar />
            </div>

            <Sidebar />
        </div>
    )
}