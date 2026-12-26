import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import type { NodeStatus } from '@/algorithms/shared/types'

export type AlgoNodeData = {
    label: string
    status: NodeStatus
    value?: string | number
    isStart?: boolean
    isGoal?: boolean
}

export type AlgoNodeType = Node<AlgoNodeData>

const STATUS_STYLES: Record<NodeStatus, string> = {
    unvisited: 'bg-white dark:bg-neutral-900 border-neutral-400 dark:border-neutral-600 text-neutral-800 dark:text-neutral-100 shadow-neutral-300/50 dark:shadow-black/40',
    active:    'bg-blue-100 dark:bg-blue-950/90 border-blue-600 dark:border-blue-400 text-blue-900 dark:text-blue-100 shadow-blue-300/60 dark:shadow-blue-950/70',
    visited:   'bg-purple-100 dark:bg-purple-950/90 border-purple-600 dark:border-purple-400 text-purple-900 dark:text-purple-100 shadow-purple-300/60 dark:shadow-purple-950/70',
    path:      'bg-orange-100 dark:bg-orange-950/90 border-orange-600 dark:border-orange-400 text-orange-900 dark:text-orange-100 shadow-orange-300/60 dark:shadow-orange-950/70',
}

// Invisible handles on all four sides so React Flow can route any edge cleanly
const HANDLE_STYLE: React.CSSProperties = {
    opacity: 0,
    pointerEvents: 'none',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
}

export default function AlgoNode({ data }: NodeProps<AlgoNodeType>) {
    const roleBadge = data.isStart && data.isGoal
        ? 'START · DOEL'
        : data.isGoal
            ? 'DOEL'
            : data.isStart
                ? 'START'
                : null

    const roleRing = data.isGoal
        ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-white dark:ring-offset-neutral-950'
        : data.isStart
            ? 'ring-2 ring-sky-500 ring-offset-2 ring-offset-white dark:ring-offset-neutral-950'
            : ''

    const roleBadgeClass = data.isGoal
        ? 'bg-emerald-600 text-white border-emerald-700'
        : 'bg-sky-600 text-white border-sky-700'

    return (
        <div className="relative inline-flex flex-col items-center">
            {roleBadge && (
                <span
                    className={`absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded-full border text-[9px] font-bold tracking-wider leading-none shadow-sm z-10 ${roleBadgeClass}`}
                >
                    {roleBadge}
                </span>
            )}
            <div
                className={`
        inline-flex flex-col items-center justify-center
        px-3 py-1.5 rounded-full border-2 shadow-lg
        max-w-[8rem]
        transition-all duration-300 select-none
        ${STATUS_STYLES[data.status]}
        ${roleRing}
      `}
            >
                {/* Single centered handle for both source and target */}
                <Handle type="source" position={Position.Top} style={HANDLE_STYLE} id="center" />
                <Handle type="target" position={Position.Top} style={HANDLE_STYLE} id="center-target" />

                <span className="font-semibold text-xs leading-snug text-center truncate">
                    {data.label}
                </span>
                {data.value !== undefined && (
                    <span className="text-[10px] opacity-80 mt-0.5 leading-none text-center">
                        {data.value}
                    </span>
                )}
            </div>
        </div>
    )
}