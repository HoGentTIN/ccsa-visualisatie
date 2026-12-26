import {
    ReactFlow, Controls, ConnectionMode,
    type Node, type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useVisualizerStore, selectCurrentFrame } from '@/store/useVisualizerStore'
import type { GraphNodeState, GraphEdgeState, EdgeStatus } from '@/algorithms/shared/types'
import AlgoNode from './AlgoNode'

const NODE_TYPES = { algoNode: AlgoNode }

const EDGE_COLOR: Record<EdgeStatus, string> = {
    default: '#737373',
    active:  '#2563eb',
    path:    '#ea580c',
}

function toFlowNodes(
    nodes: GraphNodeState[],
    overrides: Record<string, { x: number; y: number }>,
    startId?: string,
    goalId?: string,
): Node[] {
    return nodes.map(n => ({
        id: n.id,
        type: 'algoNode',
        position: overrides[n.id] ?? { x: n.x, y: n.y },
        data: {
            label: n.label,
            status: n.status,
            value: n.value,
            isStart: startId !== undefined && n.id === startId,
            isGoal: goalId !== undefined && n.id === goalId,
        },
    }))
}

function toFlowEdges(edges: GraphEdgeState[], darkMode: boolean): Edge[] {
    return edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: 'center',
        targetHandle: 'center-target',
        label: e.weight !== undefined ? String(e.weight) : undefined,
        animated: e.status === 'active',
        type: 'straight',
        style: {
            stroke:
                e.status === 'default' && darkMode ? '#a3a3a3' : EDGE_COLOR[e.status],
            strokeWidth: e.status !== 'default' ? 3 : 1.5,
        },
        labelStyle: {
            fill: darkMode ? '#f5f5f5' : '#404040',
            fontSize: 11,
            fontWeight: 600,
            fontFamily: 'monospace',
        },
        labelBgStyle: {
            fill: darkMode ? '#171717' : '#ffffff',
            fillOpacity: 1,
            stroke: darkMode ? '#404040' : '#d4d4d4',
            strokeWidth: 1,
        },
        labelBgPadding: [4, 2] as [number, number],
    }))
}

export default function GraphCanvas() {
    const frame = useVisualizerStore(selectCurrentFrame)
    const overrides = useVisualizerStore(s => s.nodePositionOverrides)
    const setNodePosition = useVisualizerStore(s => s.setNodePosition)
    const selectedAlgorithm = useVisualizerStore(s => s.selectedAlgorithm)
    const darkMode = useVisualizerStore(s => s.darkMode)

    if (!frame || frame.visual.type !== 'graph') return null

    const graphVisual = frame.visual

    const nodes = toFlowNodes(graphVisual.nodes, overrides, graphVisual.startId, graphVisual.goalId)
    const edges = toFlowEdges(graphVisual.edges, darkMode)

    const startNodeLabel = graphVisual.startId
        ? graphVisual.nodes.find(n => n.id === graphVisual.startId)?.label ?? graphVisual.startId
        : undefined
    const goalNodeLabel = graphVisual.goalId
        ? graphVisual.nodes.find(n => n.id === graphVisual.goalId)?.label ?? graphVisual.goalId
        : undefined

    const handleNodeDrag = (_event: React.MouseEvent, node: Node) => {
        setNodePosition(node.id, node.position)
    }

    // Heuristic support:
    // Algorithms can attach `heuristic` to the graph visual:
    //   visual: { type: 'graph', nodes, edges, heuristic: Record<nodeId, number> }
    const heuristic = graphVisual.heuristic
    const hasHeuristic =
        heuristic &&
        typeof heuristic === 'object' &&
        graphVisual.nodes.some(n => Object.prototype.hasOwnProperty.call(heuristic, n.id))

    const heuristicEntries = hasHeuristic
        ? graphVisual.nodes.map(n => ({
            id: n.id,
            label: n.label,
            h: heuristic![n.id] ?? 0,
        }))
        : []

    return (
        <div className="h-full w-full bg-white dark:bg-neutral-950 flex flex-col">
            {(startNodeLabel || goalNodeLabel) && (
                <div className="flex flex-wrap items-center gap-3 px-4 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-xs shrink-0">
                    {startNodeLabel && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-700 px-2.5 py-1 rounded-full">
                            <span className="w-2 h-2 rounded-full bg-sky-600 dark:bg-sky-400" />
                            Start: <strong className="font-semibold">{startNodeLabel}</strong>
                        </span>
                    )}
                    {goalNodeLabel && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 px-2.5 py-1 rounded-full">
                            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                            Doel: <strong className="font-semibold">{goalNodeLabel}</strong>
                        </span>
                    )}
                </div>
            )}
            <div className="flex-1 min-h-0">
                <ReactFlow
                    key={selectedAlgorithm?.id}
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={NODE_TYPES}
                    connectionMode={ConnectionMode.Loose}
                    fitView
                    fitViewOptions={{ padding: 0.25 }}
                    nodesConnectable={false}
                    elementsSelectable={false}
                    onNodeDrag={handleNodeDrag}
                    proOptions={{ hideAttribution: true }}
                    colorMode={darkMode ? 'dark' : 'light'}
                >
                    <Controls
                        showInteractive={false}
                        className="!border-neutral-300 dark:!border-neutral-700"
                    />
                </ReactFlow>
            </div>

            {hasHeuristic && heuristicEntries.length > 0 && (
                <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 px-4 py-2 text-xs overflow-x-auto">
                    <div className="font-semibold text-neutral-700 dark:text-neutral-200 mb-2">
                        Heuristiek h(v)
                    </div>
                    <div className="inline-block min-w-full">
                        <table className="border border-neutral-200 dark:border-neutral-700 rounded-sm border-collapse">
                            <thead>
                            <tr className="bg-neutral-100 dark:bg-neutral-800">
                                {heuristicEntries.map(entry => (
                                    <th
                                        key={entry.id}
                                        className="px-2 py-1 border border-neutral-200 dark:border-neutral-700 text-center text-[11px] text-neutral-700 dark:text-neutral-300"
                                    >
                                        {entry.label}
                                    </th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                {heuristicEntries.map(entry => (
                                    <td
                                        key={entry.id}
                                        className="px-2 py-1 border border-neutral-200 dark:border-neutral-700 text-center font-mono text-[11px] text-neutral-900 dark:text-neutral-100"
                                    >
                                        {entry.h}
                                    </td>
                                ))}
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}