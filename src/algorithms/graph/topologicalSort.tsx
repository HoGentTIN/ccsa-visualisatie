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

export interface TopologicalSortInput {
    nodes: InputNode[]
    edges: InputEdge[]
    // we negeren startId hier: topologische sortering werkt over de volledige (gerichte) graaf
}

const pythonCode = `# Invoer Een gerichte graaf 𝐺 = (𝑉, 𝐸) met orde 𝑛 > 0. De knopen zijn genummerd van 1 tot 𝑛, i.e. 𝑉 = {1, 2, … , 𝑛}.
# Uitvoer Een topologische sortering van 𝐺 indien mogelijk, false anders.
function SORTEERTOPOLOgISCH(𝐺)
    global cycleDetected ← false # globale variabele
    𝐷 ← [0, 0, … , 0] # 𝑛 keer 0
    𝑆 ← ∅ # 𝑆 is lege lijst
    for all 𝑠 ∈ 𝑉 do
        if 𝐷[𝑠] = 0 then # 𝑠 nog niet gezien
            DfsTopo(𝐺, 𝑠, 𝐷, 𝑆) # 𝑆 en 𝐷 referentieparameters
            if cycleDetected = true then # controleer op cykel
                return false
            end if
        end if
    end for
    return 𝑆
end function

function DFSTOPO(𝐺, 𝑣, 𝐷, 𝑆)
    𝐷[𝑣] ← 1 # markeer 𝑣 als ‘bezig’
    for all 𝑤 ∈ buren(𝑣) do
        if 𝐷[𝑤] = 0 ∧ cycleDetected = false then # 𝑤 nog niet ontdekt
            DfsTopo(𝐺, 𝑤, 𝐷, 𝑆)
        else if 𝐷[𝑤] = 1 then # cykel ontdekt 𝑣 → 𝑤
            cycleDetected ← true
        end if
    end for
    𝐷[𝑣] ← 2 # markeer 𝑣 als ‘voltooid’
    voeg 𝑣 vooraan toe aan 𝑆 # ken rangnummer toe aan 𝑣
end function`

type Adjacency = Record<string, { id: string; to: string }[]>

function buildAdjacency(nodes: InputNode[], edges: InputEdge[]): Adjacency {
    const adj: Adjacency = {}
    for (const n of nodes) adj[n.id] = []
    for (const e of edges) {
        // Topologische sortering: we interpreteren de boog als gericht van source → target
        if (adj[e.source]) adj[e.source].push({ id: e.id, to: e.target })
    }
    return adj
}

function* run(input: TopologicalSortInput): Generator<AlgorithmFrame> {
    const MAIN_OFFSET = 3   // function SORTEERTOPOLOgISCH(𝐺)
    const REC_OFFSET = 18   // function DFSTOPO(𝐺, 𝑣, 𝐷, 𝑆)

    const { nodes, edges } = input
    const nodeIds = nodes.map(n => n.id)
    const adj = buildAdjacency(nodes, edges)

    // D-status: 0 = onzicht / niet gezien, 1 = bezig, 2 = voltooid
    const D: Record<string, 0 | 1 | 2> = {}
    for (const id of nodeIds) {
        D[id] = 0
    }

    let cycleDetected = false
    const S: string[] = []          // uiteindelijke topologische volgorde (vooraan invoegen)
    const discoveredEdges = new Set<string>()
    const callStack: CallStackFrame[] = []

    const getCallStack = () => [...callStack]

    const snapshotNodes = (activeNodes: string[] = []): GraphNodeState[] =>
        nodes.map(n => ({
            ...n,
            status: S.includes(n.id)
                ? 'path'        // al in de topologische volgorde
                : D[n.id] === 1
                    ? 'active'  // bezig in de recursieve stapel
                    : D[n.id] === 2
                        ? 'visited' // voltooid maar nog niet in S? (hier overlapt met path)
                        : activeNodes.includes(n.id)
                            ? 'active'
                            : 'unvisited',
            value: S.includes(n.id)
                ? `S=${S.indexOf(n.id) + 1}` // rang in topologische volgorde
                : `D=${D[n.id]}`,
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

    // ── Hulpfunctie voor de recursieve DFS ───────────────────────────────────────

    function* dfsTopo(v: string): Generator<AlgorithmFrame> {
        const frameId = `topo-${v}-${callStack.length}`
        callStack.push({
            id: frameId,
            name: 'DfsTopo',
            args: { v },
        })

        const neighbours = adj[v] ?? []

        // Ingang van DFSTOPO
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [REC_OFFSET],
            description: `Aanroep DfsTopo(𝐺, ${v}, 𝐷, 𝑆).`,
            explanation: `We starten een recursieve diepte-eerstzoektocht (DFS) vanaf knoop "${v}". De statuswaarden in D betekenen: 0 = nog niet ontdekt, 1 = momenteel bezig (op de recursiestapel) en 2 = volledig voltooid. Op dit moment is D[${v}] = ${D[v]} en bevat de voorlopige topologische lijst S = [${S.join(', ')}].`,
            callStack: getCallStack(),
        }

        // 𝐷[𝑣] ← 1
        D[v] = 1

        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [REC_OFFSET + 1],
            description: `Markeer knoop "${v}" als bezig: 𝐷[${v}] ← 1.`,
            explanation: `We zetten D[${v}] = 1 om aan te geven dat knoop "${v}" nu actief wordt onderzocht en op de huidige recursiestapel ligt. Dit is cruciaal voor cykeldetectie: als we tijdens het verkennen van de afstammelingen opnieuw een boog naar een knoop met waarde 1 tegenkomen, weten we dat er een gerichte cykel bestaat.`,
            callStack: getCallStack(),
        }

        // for all 𝑤 ∈ buren(𝑣) do
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                buren: neighbours.map(n => n.to),
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [REC_OFFSET + 2],
            description: `Doorloop alle buren van "${v}": [${neighbours.map(n => n.to).join(', ')}].`,
            explanation: neighbours.length > 0
                ? `Knoop "${v}" heeft ${neighbours.length} uitgaande buren: [${neighbours.map(n => n.to).join(', ')}]. In een topologische sortering moet "${v}" vóór al deze buren verschijnen; daarom verkennen we eerst alle buren recursief voordat we "${v}" zelf aan S toevoegen.`
                : `Knoop "${v}" heeft geen uitgaande buren (een eindpunt in deze graaf). Er zijn dus geen afhankelijke knopen die we eerst moeten bezoeken, waardoor "${v}" meteen als voltooid gemarkeerd kan worden.`,
            callStack: getCallStack(),
        }

        for (const { id: edgeId, to: w } of neighbours) {
            const activeEdges = new Set<string>([edgeId])

            // if 𝐷[𝑤] = 0 ∧ cycleDetected = false …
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
                    cycleDetected,
                    D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    S: [...S],
                },
                highlightedLines: [REC_OFFSET + 3],
                description: `Controleer buur "${w}": is 𝐷[${w}] = 0 en nog geen cykel gedetecteerd?`,
                explanation: `We bekijken de gerichte boog ${v} → ${w} en controleren de status van "${w}": D[${w}] = ${D[w]} (${D[w] === 0 ? 'nog niet ontdekt' : D[w] === 1 ? 'bezig op de huidige stapel' : 'al volledig voltooid'}) en cycleDetected = ${cycleDetected}. Alleen als "${w}" nog onbezocht is (D[${w}] = 0) en er nog geen cykel is gevonden, dalen we recursief af naar "${w}".`,
                callStack: getCallStack(),
            }

            if (D[w] === 0 && !cycleDetected) {
                discoveredEdges.add(edgeId)

                // DfsTopo(𝐺, 𝑤, 𝐷, 𝑆)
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
                        S: [...S],
                        cycleDetected,
                    },
                    highlightedLines: [REC_OFFSET + 4],
                    description: `JA: roep DfsTopo(𝐺, ${w}, 𝐷, 𝑆) recursief aan.`,
                    explanation: `Omdat D[${w}] = 0 en cycleDetected = false, is buur "${w}" nog niet verkend. We volgen de boog ${v} → ${w} recursief zodat "${w}" en al zijn nakomelingen eerst volledig worden afgehandeld en hun plaats in S krijgen voordat "${v}" vooraan in S wordt gezet.`,
                    callStack: getCallStack(),
                }

                yield* dfsTopo(w)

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
                        S: [...S],
                        cycleDetected,
                    },
                    highlightedLines: [REC_OFFSET + 4],
                    description: `Terug uit DfsTopo voor "${w}", ga verder met andere buren van "${v}".`,
                    explanation: cycleDetected
                        ? `De recursieve aanroep DfsTopo voor "${w}" is teruggekeerd en er is onderweg een cykel ontdekt (cycleDetected = true). We maken de lus over de overige buren van "${v}" af zonder nog nieuwe recursieve aanroepen te starten.`
                        : `De recursieve aanroep DfsTopo voor "${w}" is voltooid: "${w}" en alle knopen die vanuit "${w}" bereikbaar zijn, staan nu al in S = [${S.join(', ')}]. We keren terug naar "${v}" om de eventuele overige buren te controleren.`,
                    callStack: getCallStack(),
                }
            } else if (D[w] === 1) {
                // else if 𝐷[𝑤] = 1 then … cykel ontdekt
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
                        S: [...S],
                        cycleDetected,
                    },
                    highlightedLines: [REC_OFFSET + 5, REC_OFFSET + 6],
                    description: `Cykel ontdekt via boog ${v} → ${w} (𝐷[${w}] = 1).`,
                    explanation: `Knoop "${w}" heeft status D[${w}] = 1, wat betekent dat "${w}" nog actief op de recursiestapel staat (dus een voorouder van "${v}" is in de huidige DFS-tak). De boog ${v} → ${w} sluit dus een gerichte cykel; in een graaf met een cykel kan geen enkele knoop in de cykel vóór alle andere staan, waardoor een topologische sortering onmogelijk is.`,
                    callStack: getCallStack(),
                }

                cycleDetected = true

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
                        S: [...S],
                        cycleDetected,
                    },
                    highlightedLines: [REC_OFFSET + 6],
                    description: `Zet cycleDetected ← true (topologische sortering niet mogelijk).`,
                    explanation: `We zetten de globale vlag cycleDetected op true zodat alle lopende en bovenliggende DfsTopo-aanroepen weten dat er via ${v} → ${w} een cykel is gevonden en het algoritme false moet teruggeven.`,
                    callStack: getCallStack(),
                }
            } else {
                // buur al gezien of cykel al gevonden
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
                        S: [...S],
                        cycleDetected,
                    },
                    highlightedLines: [REC_OFFSET + 3],
                    description: `"${w}" is al verwerkt of er is al een cykel, geen recursieve oproep meer.`,
                    explanation: cycleDetected
                        ? `We starten geen recursieve aanroep naar "${w}" omdat er al een cykel is gedetecteerd (cycleDetected = true).`
                        : `Knoop "${w}" heeft al status D[${w}] = 2 (voltooid), wat betekent dat "${w}" en al zijn nakomelingen al verwerkt zijn en al in S = [${S.join(', ')}] staan. Deze boog ${v} → ${w} vormt dus geen cykel (alleen een voorwaartse of dwarsboog) en "${w}" komt later in S terecht dan "${v}".`,
                    callStack: getCallStack(),
                }
            }
        }

        // 𝐷[𝑣] ← 2
        D[v] = 2

        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [REC_OFFSET + 8],
            description: `Markeer knoop "${v}" als voltooid: 𝐷[${v}] ← 2.`,
            explanation: `Alle uitgaande buren van "${v}" zijn nu afgehandeld. We veranderen de status van "bezig" (1) naar "voltooid" (2) zodat toekomstige bogen naar "${v}" weten dat "${v}" geen cykel meer vormt en niet opnieuw bezocht hoeft te worden.`,
            callStack: getCallStack(),
        }

        // voeg 𝑣 vooraan toe aan 𝑆
        S.unshift(v)

        yield {
            visual: { type: 'graph', nodes: snapshotNodes([v]), edges: snapshotEdges() },
            variables: {
                v,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [REC_OFFSET + 9],
            description: `Voeg "${v}" vooraan toe aan 𝑆 (rangnummer toegekend).`,
            explanation: `We voegen "${v}" pas nu — nadat alle kinderen en verdere nakomelingen volledig zijn afgewerkt — vooraan toe aan S. Daardoor staat "${v}" gegarandeerd links (vóór) van al zijn buren in de lijst. De nieuwe volgorde is S = [${S.join(', ')}].`,
            callStack: getCallStack(),
        }

        callStack.pop()
    }

    // ── Hoofdfunctie loop over alle knopen ───────────────────────────────────────

    yield {
        visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
        variables: {
            D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            S: [...S],
            cycleDetected,
        },
        highlightedLines: [MAIN_OFFSET + 2, MAIN_OFFSET + 3],
        description: 'Initialiseer cycleDetected, 𝐷 en lege lijst 𝑆.',
        explanation: `We zetten voor alle ${nodeIds.length} knopen (${nodeIds.join(', ')}) de status D[k] = 0 (nog niet ontdekt), maken de lijst S leeg en zetten cycleDetected = false. De drie mogelijke waarden in D worden: 0 = onbezocht, 1 = bezig (op de recursiestapel) en 2 = voltooid.`,
        callStack: getCallStack(),
    }

    for (const s of nodeIds) {
        // for all 𝑠 ∈ 𝑉 do
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([s]), edges: snapshotEdges() },
            variables: {
                s,
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [MAIN_OFFSET + 4],
            description: `Beschouw knoop s="${s}".`,
            explanation: `De hoofdlus bekijkt elke knoop in V = [${nodeIds.join(', ')}] en onderzoekt nu s = "${s}". Zo garanderen we dat ook niet-verbonden componenten en knopen zonder inkomende bogen worden bezocht.`,
            callStack: getCallStack(),
        }

        // if 𝐷[𝑠] = 0 then …
        yield {
            visual: { type: 'graph', nodes: snapshotNodes([s]), edges: snapshotEdges() },
            variables: {
                s,
                [`D[${s}]`]: D[s],
                D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                S: [...S],
                cycleDetected,
            },
            highlightedLines: [MAIN_OFFSET + 5],
            description: `Controleer of 𝐷[${s}] = 0 (nog niet gezien).`,
            explanation: D[s] === 0
                ? `Knoop "${s}" heeft status D[${s}] = 0 en is dus nog niet gezien door een eerdere DFS. Daarom moeten we vanuit "${s}" een nieuwe DFS-oproep starten.`
                : `Knoop "${s}" heeft al status D[${s}] = ${D[s]} (${D[s] === 2 ? 'voltooid' : 'bezig'}), dus "${s}" en alle knopen die vanuit "${s}" bereikbaar zijn, zijn al via een eerdere startknoop verwerkt. We slaan "${s}" over.`,
            callStack: getCallStack(),
        }

        if (D[s] === 0) {
            // DfsTopo(𝐺, 𝑠, 𝐷, 𝑆)
            yield {
                visual: { type: 'graph', nodes: snapshotNodes([s]), edges: snapshotEdges() },
                variables: {
                    s,
                    D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    S: [...S],
                    cycleDetected,
                },
                highlightedLines: [MAIN_OFFSET + 6],
                description: `Start DFS-topo vanaf "${s}" met DfsTopo(𝐺, ${s}, 𝐷, 𝑆).`,
                explanation: `Omdat D[${s}] = 0 is "${s}" nog onontdekt. We starten nu DfsTopo(G, ${s}, D, S) om het volledige deel van de graaf dat vanuit "${s}" bereikbaar is te verkennen, cykels op te sporen en de bezochte knopen in omgekeerde voltooiingsvolgorde in S te plaatsen.`,
                callStack: getCallStack(),
            }

            yield* dfsTopo(s)

            // if cycleDetected = true then return false
            yield {
                visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
                variables: {
                    s,
                    D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                    S: [...S],
                    cycleDetected,
                },
                highlightedLines: [MAIN_OFFSET + 7],
                description: `Controleer na DfsTopo of cycleDetected = true.`,
                explanation: cycleDetected
                    ? `Na de DFS vanuit "${s}" staat cycleDetected op true. Dat betekent dat er in deze component een gerichte cykel is gevonden, dus we moeten direct stoppen en false teruggeven.`
                    : `Na de DFS vanuit "${s}" is cycleDetected nog steeds false: in het verkende deel is geen cykel aangetroffen. De huidige lijst is S = [${S.join(', ')}] en we gaan verder met de volgende knoop in V.`,
                callStack: getCallStack(),
            }

            if (cycleDetected) {
                yield {
                    visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
                    variables: {
                        s,
                        D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
                        S: [...S],
                        cycleDetected,
                        result: false,
                    },
                    highlightedLines: [MAIN_OFFSET + 7, MAIN_OFFSET + 8],
                    description: 'Cykel gedetecteerd: topologische sortering niet mogelijk, return false.',
                    explanation: `Omdat cycleDetected = true is tijdens de zoektocht vanaf "${s}", bevat de graaf een gerichte cykel. Een graaf met een cykel heeft geen geldige topologische volgorde (want knopen in de cykel hangen circulair van elkaar af), dus geeft het algoritme false terug.`,
                    callStack: getCallStack(),
                }
                return
            }
        }
    }

    // return 𝑆
    yield {
        visual: { type: 'graph', nodes: snapshotNodes(), edges: snapshotEdges() },
        variables: {
            D: Object.fromEntries(nodeIds.map(id => [id, D[id]])),
            S: [...S],
            cycleDetected,
            result: [...S],
        },
        highlightedLines: [MAIN_OFFSET + 11, MAIN_OFFSET + 12],
        description: `Klaar! Topologische volgorde gevonden: [${S.join(' → ')}].`,
        explanation: `Alle ${nodeIds.length} knopen zijn voltooid (D[k] = 2 voor elke knoop) en er is geen enkele cykel gevonden. Omdat elke knoop pas vooraan in S werd gezet nadat al zijn buren in S stonden, wijst elke gerichte boog van links naar rechts in [${S.join(' → ')}].`,
        callStack: getCallStack(),
    }
}

export const topologicalSortDefinition = defineAlgorithm<TopologicalSortInput>({
    id: 'topologicalSort',
    name: 'Topologisch sorteren',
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