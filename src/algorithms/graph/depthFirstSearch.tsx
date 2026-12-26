import { defineAlgorithm } from '@/algorithms/shared/types'
import type {
    AlgorithmFrame,
    GraphNodeState,
    GraphEdgeState,
    CallStackFrame,
} from '@/algorithms/shared/types'
import classicInput from './inputs/dijkstra-classic.json'
import smallInput from './inputs/dijkstra-small.json'

interface InputNode {
    id: string
    label: string
    x: number
    y: number
}

interface InputEdge {
    id: string
    source: string
    target: string
    weight?: number
}

export interface DepthFirstInput {
    nodes: InputNode[]
    edges: InputEdge[]
    startId: string
}

const pythonCode = `# Invoer Een gerichte of ongerichte graaf 𝐺 = (𝑉, 𝐸) met orde 𝑛 > 0. Een startknoop 𝑠; 𝑉 = {1, 2, … , 𝑛}.
# Uitvoer Een array 𝐷 met 𝐷[𝑣] = true asa er een pad bestaat van 𝑠 naar 𝑣.
function DIEPTEEERST(𝐺, 𝑠)
    𝐷 ← [false, false, … , false] # 𝑛 keer false
    DiepteEerstRecursief(𝐺, 𝑠, 𝐷)
    return 𝐷
end function

function DIEPTEEERSTRECuRSIEF(𝐺, 𝑣, 𝐷)
    𝐷[𝑣] ← true # markeer 𝑣
    for all 𝑤 ∈ buren(𝑣) do
        if 𝐷[𝑤] = false then # 𝑤 nog niet ontdekt
            DiepteEerstRecursief(𝐺, 𝑤, 𝐷)
        end if
    end for
end function`

type Adjacency = Record<string, { id: string; to: string }[]>

function buildAdjacency(nodeIds: string[], edges: InputEdge[]): Adjacency {
    const adj: Adjacency = {}
    for (const id of nodeIds) adj[id] = []
    for (const e of edges) {
        if (adj[e.source]) adj[e.source].push({ id: e.id, to: e.target })
        if (adj[e.target]) adj[e.target].push({ id: e.id, to: e.source })
    }
    return adj
}

function* run(input: DepthFirstInput): Generator<AlgorithmFrame> {
    const MAIN_OFFSET = 3   // function DIEPTEEERST(𝐺, 𝑠)
    const REC_OFFSET = 9    // function DIEPTEEERSTRECuRSIEF(𝐺, 𝑣, 𝐷)

    const { nodes, edges, startId } = input
    const nodeIds = nodes.map(n => n.id)
    const adj = buildAdjacency(nodeIds, edges)

    const D: Record<string, boolean> = {}
    for (const id of nodeIds) {
        D[id] = false
    }

    const discoveredEdges = new Set<string>()
    const callStack: CallStackFrame[] = []

    const getCallStack = () => [...callStack]

    const snapshotNodes = (activeNodes: string[] = []): GraphNodeState[] =>
        nodes.map(n => ({
            ...n,
            status: D[n.id]
                ? activeNodes.includes(n.id)
                    ? 'active'
                    : 'visited'
                : activeNodes.includes(n.id)
                    ? 'active'
                    : 'unvisited',
            value: D[n.id] ? 'D=true' : 'D=false',
        }))

    const snapshotEdges = (activeEdgeIds: Set<string> = new Set()): GraphEdgeState[] =>
        edges.map(e => ({
            ...e,
            status: discoveredEdges.has(e.id)
                ? 'path'
                : activeEdgeIds.has(e.id)
                    ? 'active'
                    : 'default',
        }))

    // ── Hoofdfunctie DIEPTEEERST ────────────────────────────────────────────────

    // D ← [false, false, … , false]
    yield {
        visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
        variables: {
            D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            s: startId,
        },
        highlightedLines: [MAIN_OFFSET + 1],
        description: 'Initialiseer 𝐷 ← [false, false, … , false] (alle knopen onontdekt).',
        explanation: `In DIEPTEEERST zetten we eerst D[v] = false voor alle ${nodeIds.length} knopen (${nodeIds.join(', ')}). Nog geen enkele knoop is bezocht. Array D houdt bij welke knopen al ontdekt zijn, zodat we in grafen met cycli niet oneindig vaak langs dezelfde knoop lopen.`,
        callStack: getCallStack(),
    }

    if (!nodeIds.includes(startId)) {
        yield {
            visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
            variables: {
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                s: startId,
            },
            highlightedLines: [MAIN_OFFSET + 1],
            description: `Startknoop "${startId}" bestaat niet in de graaf — algoritme stopt.`,
            explanation: `Startknoop "${startId}" zit niet in de knopenverzameling van de graaf. Zonder geldige beginknoop kunnen we de recursieve zoektocht niet starten, dus het algoritme stopt meteen.`,
            callStack: getCallStack(),
        }
        return
    }

    // DiepteEerstRecursief(𝐺, 𝑠, 𝐷)
    yield {
        visual: { type: 'graph', nodes: snapshotNodes([startId]), edges: snapshotEdges() },
        variables: {
            s: startId,
            D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
        },
        highlightedLines: [MAIN_OFFSET + 2],
        description: `Start recursieve zoektocht: DiepteEerstRecursief(𝐺, ${startId}, 𝐷).`,
        explanation: `We roepen de recursieve hulpfunctie aan voor startknoop "${startId}". In plaats van een wachtrij (zoals bij BFS) gebruikt DFS recursie en dus de callstack (LIFO): zo kan het algoritme steeds zo diep mogelijk één pad volgen en achteraf terugkeren (backtracking).`,
        callStack: getCallStack(),
    }

    function* dfsRecursive(v: string): Generator<AlgorithmFrame> {
        const frameId = `dfs-${v}-${callStack.length}`
        callStack.push({
            id: frameId,
            name: 'DiepteEerstRecursief',
            args: { v },
        })

        const neighbours = adj[v] ?? []

        // Ingang van de recursieve functie
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            },
            highlightedLines: [REC_OFFSET],
            description: `Aanroep DiepteEerstRecursief(𝐺, ${v}, 𝐷).`,
            explanation: `Nieuwe recursieve aanroep voor knoop "${v}", die nu bovenaan de callstack staat (diepte ${callStack.length}). De callstack bewaart de toestand van de vorige knopen zodat DFS exact weet waar het moet verdergaan nadat alles dieper vanuit "${v}" is doorzocht.`,
            callStack: getCallStack(),
        }

        // 𝐷[𝑣] ← true
        D[v] = true

        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            },
            highlightedLines: [REC_OFFSET + 1],
            description: `Bezoek knoop "${v}" en markeer 𝐷[${v}] ← true.`,
            explanation: `We zetten meteen D[${v}] ← true bij het betreden van "${v}". Door "${v}" te markeren vóór we haar buren aflopen, voorkomen we dat we via een boog terug naar "${v}" (bij een ongerichte graaf of cyclus) een oneindige recursie veroorzaken.`,
            callStack: getCallStack(),
        }

        // for all 𝑤 ∈ buren(𝑣) do
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                buren: neighbours.map(n => n.to),
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            },
            highlightedLines: [REC_OFFSET + 2],
            description: `Doorloop alle buren van "${v}": [${neighbours.map(n => n.to).join(', ')}].`,
            explanation: `We bekijken nu ${neighbours.length === 1 ? 'de enige buur' : `de ${neighbours.length} buren`} van "${v}": [${neighbours.map(n => n.to).join(', ')}]. In tegenstelling tot BFS verkent DFS niet eerst alle buren op hetzelfde niveau; zodra een onontdekte buur wordt gevonden, duikt het algoritme daar meteen dieper in.`,
            callStack: getCallStack(),
        }

        for (const { id: edgeId, to: w } of neighbours) {
            const activeEdges = new Set<string>([edgeId])

            // if 𝐷[𝑤] = false …
            yield {
                visual: {
                    type: 'graph',
                    nodes: snapshotNodes([v, w]),
                    edges: snapshotEdges(activeEdges),
                },
                variables: {
                    v,
                    w,
                    [`D[${w}]`]: D[w],
                    D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                },
                highlightedLines: [REC_OFFSET + 3],
                description: `Controleer buur "${w}": is 𝐷[${w}] = false (nog niet ontdekt)?`,
                explanation: `We bekijken boog (${v}, ${w}) en testen D[${w}] (momenteel ${D[w]}). Alleen naar een nog onontdekte buur mogen we verder afdalen; zo bezoeken we elke bereikbare knoop precies één keer en vermijden we cycli.`,
                callStack: getCallStack(),
            }

            if (!D[w]) {
                discoveredEdges.add(edgeId)

                // recursieve oproep
                yield {
                    visual: {
                        type: 'graph',
                        nodes: snapshotNodes([v, w]),
                        edges: snapshotEdges(activeEdges),
                    },
                    variables: {
                        v,
                        w,
                        D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    },
                    highlightedLines: [REC_OFFSET + 4],
                    description: `JA: ga dieper via "${w}" met DiepteEerstRecursief(𝐺, ${w}, 𝐷).`,
                    explanation: `Omdat D[${w}] nog false is, markeren we boog (${v}, ${w}) als ontdekkingsboog en duiken we direct dieper in "${w}" met DiepteEerstRecursief(G, ${w}, D). We wachten bewust met het bekijken van de overige buren van "${v}": dat is het kenmerkende diepte-eerst gedrag van DFS.`,
                    callStack: getCallStack(),
                }

                yield* dfsRecursive(w)

                // terug uit recursieve oproep
                yield {
                    visual: {
                        type: 'graph',
                        nodes: snapshotNodes([v]),
                        edges: snapshotEdges(activeEdges),
                    },
                    variables: {
                        v,
                        w,
                        D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    },
                    highlightedLines: [REC_OFFSET + 4],
                    description: `Terug uit de recursieve aanroep voor "${w}", ga verder met andere buren van "${v}".`,
                    explanation: `Alles wat dieper vanuit "${w}" bereikbaar was, is volledig onderzocht; de uitvoering keert nu terug (backtracking) naar het kader van "${v}". ${neighbours.findIndex(n => n.id === edgeId) + 1 < neighbours.length ? `Daarom gaan we verder met de resterende buren van "${v}" (de volgende is "${neighbours[neighbours.findIndex(n => n.id === edgeId) + 1].to}").` : `Dit was de laatste buur van "${v}", dus de for-lus voor "${v}" is hierna afgerond.`}`,
                    callStack: getCallStack(),
                }
            } else {
                yield {
                    visual: {
                        type: 'graph',
                        nodes: snapshotNodes([v, w]),
                        edges: snapshotEdges(activeEdges),
                    },
                    variables: {
                        v,
                        w,
                        D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    },
                    highlightedLines: [REC_OFFSET + 3],
                    description: `"${w}" was al ontdekt (𝐷[${w}] = true), dus geen recursieve oproep.`,
                    explanation: `Buur "${w}" is al gemarkeerd (D[${w}] = true), bijvoorbeeld omdat we er net vandaan kwamen of via een ander pad (cyclus) al geweest zijn. We slaan "${w}" daarom over om dubbel werk en oneindige recursie te voorkomen.`,
                    callStack: getCallStack(),
                }
            }
        }

        // einde for-lus
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            },
            highlightedLines: [REC_OFFSET + 5],
            description: `Klaar met alle buren van "${v}", keer terug naar de vorige aanroep (of hoofdfunctie).`,
            explanation: `${neighbours.length === 1 ? `De enige buur van "${v}" is` : `Alle ${neighbours.length} buren van "${v}" zijn`} afgewerkt en er zijn vanaf hier geen onontdekte paden meer over. Deze aanroep verdwijnt straks van de callstack zodat we terugkeren (backtracking) naar de vorige knoop om daar eventuele nog niet bezochte buren te proberen.`,
            callStack: getCallStack(),
        }

        callStack.pop()
    }

    // Start recursie
    yield* dfsRecursive(startId)

    // return 𝐷
    yield {
        visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
        variables: {
            D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            s: startId,
        },
        highlightedLines: [MAIN_OFFSET + 3, MAIN_OFFSET + 4],
        description: 'Klaar! 𝐷 geeft aan welke knopen bereikbaar zijn vanuit 𝑠 via diepte-eerst zoeken.',
        explanation: `Alle recursieve aanroepen zijn teruggekeerd en de callstack is leeg. Array D geeft nu exact aan welke knopen bereikbaar zijn vanuit "${startId}" (D = true): ${nodeIds.filter(id => D[id]).join(', ')}${nodeIds.some(id => !D[id]) ? `; onbereikbaar (D = false): ${nodeIds.filter(id => !D[id]).join(', ')}` : ' (alle knopen zijn bereikbaar)'}.`,
        callStack: getCallStack(),
    }
}

export const depthFirstSearchDefinition = defineAlgorithm<DepthFirstInput>({
    id: 'depthFirstSearch',
    name: 'Diepte-eerst zoeken',
    category: 'graph',
    visualType: 'graph',
    defaultInputId: 'classic',
    showCallStack: true,
    inputs: [
        {
            id: 'classic',
            name: 'Graaf',
            input: classicInput,
        },
        {
            id: 'small',
            name: 'Kleine graaf',
            input: smallInput,
        },
    ],
    pythonCode,
    run,
})