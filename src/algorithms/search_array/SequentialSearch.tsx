import { defineAlgorithm } from '@/algorithms/shared/types'
import type { AlgorithmFrame, SearchArrayElement } from '@/algorithms/shared/types'

type Input = {
    rij: unknown[]   // the array to search in
    zoekItem: unknown
}

const pseudoCode = `# Invoer Een item zoekItem dat moet gevonden worden, een array van items genaamd rij met lengte 𝑛.
# Uitvoer de index van het eerste element in rij dat gelijk is aan zoekItem wordt teruggegeven of −1 indien zoekItem niet voorkomt in rij.
function ZOEKSEQUENTIEEL(zoekItem, rij)
    𝑖 ← 0 # overloopt de posities
    while 𝑖 < 𝑛 and rij[𝑖] ≠ zoekItem do
        𝑖 ← 𝑖 + 1
    if 𝑖 = 𝑛 then # niet gevonden
        index ← −1
    else
        index ← 𝑖 # gevonden
    return index
end function`

function* run(input: Input): Generator<AlgorithmFrame> {
    const LINE_OFFSET = 3 // function line is OFFSET+1

    const { rij, zoekItem } = input
    const n = rij.length

    const elements: SearchArrayElement[] = rij.map((v, i) => ({
        id: String(i),
        value: v,
    }))

    // For visualization only: where is the first occurrence of zoekItem?
    const targetIndex = rij.findIndex(v => v === zoekItem)

    const makeVisual = (currentIndex: number | undefined): AlgorithmFrame['visual'] => ({
        type: 'search-array',
        elements,
        targetIndex: targetIndex >= 0 ? targetIndex : -1,
        currentIndex,
    })

    let i = 0
    let index = -1

    // Start: show input and explain
    yield {
        visual: makeVisual(undefined),
        variables: { zoekItem, rij: [...rij], n },
        highlightedLines: [LINE_OFFSET + 1],
        description: `Start ZOEKSEQUENTIEEL(zoekItem=${String(
            zoekItem,
        )}, rij) met lengte n = ${n}.`,
        explanation: `We starten sequentieel zoeken om ${String(zoekItem)} terug te vinden in een rij van lengte n = ${n}. Omdat we niet mogen aannemen dat rij gesorteerd is, kunnen we geen delen overslaan en moeten we element voor element van voor naar achter controleren.`,
    }

    // i ← 0
    i = 0
    yield {
        visual: makeVisual(undefined),
        variables: { zoekItem, rij: [...rij], n, i },
        highlightedLines: [LINE_OFFSET + 2],
        description: 'Initialiseer i ← 0 (we starten vooraan in de rij).',
        explanation: `We zetten teller i op 0 zodat we bij het eerste element van rij beginnen. Door van links naar rechts te lopen vinden we gegarandeerd de eerste positie waar ${String(zoekItem)} voorkomt.`,
    }

    // while i < n and rij[i] ≠ zoekItem do ...
    while (true) {
        const condition =
            i < n && (n === 0 ? true : rij[i] !== zoekItem)

        // Frame: evaluate while condition
        yield {
            visual: makeVisual(i < n ? i : undefined),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                i,
                'i < n': i < n,
                'rij[i]': i < n ? rij[i] : undefined,
                'rij[i] ≠ zoekItem': i < n ? rij[i] !== zoekItem : undefined,
                'while-cond': condition,
            },
            highlightedLines: [LINE_OFFSET + 3],
            description:
                i < n
                    ? `Controleer while: i=${i} < n=${n} EN rij[${i}]=${String(
                        rij[i],
                    )} ≠ zoekItem=${String(zoekItem)} ?`
                    : `Controleer while: i=${i} < n=${n}? (i is al buiten de rij).`,
            explanation:
                i >= n
                    ? `We controleren eerst of i = ${i} kleiner is dan n = ${n}. Dat is niet zo: we hebben alle elementen al gecontroleerd. Dankzij kortsluiting wordt rij[${i}] niet meer gelezen (dat zou buiten de array vallen) en wordt de while-voorwaarde onwaar.`
                    : rij[i] !== zoekItem
                        ? `We controleren i = ${i} < n = ${n} (waar) en rij[${i}] = ${String(rij[i])} ≠ zoekItem = ${String(zoekItem)} (waar). Omdat het gezochte item hier nog niet staat, blijven we in de lus om verder te zoeken.`
                        : `We controleren i = ${i} < n = ${n} (waar) en rij[${i}] = ${String(rij[i])} ≠ zoekItem = ${String(zoekItem)} (onwaar). We hebben zoekItem gevonden op index ${i}, dus de while-voorwaarde wordt onwaar zodat we meteen stoppen.`,
        }

        if (!condition) {
            // Exit while
            yield {
                visual: makeVisual(i < n ? i : undefined),
                variables: { zoekItem, rij: [...rij], n, i },
                highlightedLines: [LINE_OFFSET + 3],
                description:
                    'While-voorwaarde is FALSE → lus stopt, ga verder met if i = n.',
                explanation:
                    i === n
                        ? `De lus stopt omdat i = ${i} gelijk geworden is aan n = ${n}: elke positie is bekeken zonder ${String(zoekItem)} te vinden. We testen nu if i = n om het resultaat (-1) te bepalen.`
                        : `De lus stopt omdat rij[${i}] = ${String(rij[i])} gelijk is aan zoekItem = ${String(zoekItem)}. We hoeven de rest van de rij niet meer te doorlopen en testen nu if i = n om de gevonden index terug te geven.`,
            }
            break
        }

        // We are in the loop body, so we know rij[i] ≠ zoekItem and i < n.
        // i ← i + 1
        const oldI = i
        i = i + 1
        yield {
            visual: makeVisual(oldI),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                'i (oud)': oldI,
                'i (nieuw)': i,
            },
            highlightedLines: [LINE_OFFSET + 4],
            description: `zoekItem nog niet gevonden op index ${oldI} → verhoog i ← i + 1 = ${i}.`,
            explanation: `Omdat rij[${oldI}] = ${String(rij[oldI])} ongelijk is aan zoekItem = ${String(zoekItem)}, is positie ${oldI} uitgesloten. We verhogen i van ${oldI} naar ${i} om in de volgende iteratie het eerstvolgende element te inspecteren.`,
        }
    }

    // if i = n then ... else ...
    const iEqualsN = i === n

    // Frame: test i = n
    yield {
        visual: makeVisual(i < n ? i : undefined),
        variables: {
            zoekItem,
            rij: [...rij],
            n,
            i,
            'i = n': iEqualsN,
        },
        highlightedLines: [LINE_OFFSET + 5],
        description: `Controleer: i = n? (${i} = ${n})`,
        explanation: iEqualsN
            ? `We testen of i = ${i} gelijk is aan n = ${n}. Dat klopt, wat betekent dat de while-lus pas stopte toen we voorbij het einde van de rij liepen en ${String(zoekItem)} dus niet is gevonden.`
            : `We testen of i = ${i} gelijk is aan n = ${n}. Dat is niet waar (i = ${i} < ${n}), wat alleen kan betekenen dat de lus stopte omdat rij[${i}] = ${String(rij[i])} gelijk is aan ${String(zoekItem)}.`,
    }

    if (iEqualsN) {
        // index ← -1
        index = -1
        yield {
            visual: makeVisual(undefined),
            variables: { zoekItem, rij: [...rij], n, i, index },
            highlightedLines: [LINE_OFFSET + 6],
            description:
                'JA, i = n → zoekItem werd niet gevonden → index ← -1.',
            explanation: `Omdat i = ${i} gelijk is aan n = ${n}, hebben we alle geldige indices (0 t/m ${n - 1}) doorlopen zonder ${String(zoekItem)} tegen te komen. We zetten index op -1 als vaste waarde voor "niet gevonden".`,
        }
    } else {
        // index ← i
        index = i
        yield {
            visual: makeVisual(i),
            variables: { zoekItem, rij: [...rij], n, i, index },
            highlightedLines: [LINE_OFFSET + 8],
            description: `NEE, i ≠ n → zoekItem gevonden op positie i = ${i} → index ← ${i}.`,
            explanation: `Omdat i = ${i} kleiner is dan n = ${n}, staat het eerste voorkomen van zoekItem = ${String(zoekItem)} op index ${i} (rij[${i}] = ${String(rij[i])}). We slaan die index op in index.`,
        }
    }

    // return index
    yield {
        visual: makeVisual(i < n ? i : undefined),
        variables: { zoekItem, rij: [...rij], n, i, index },
        highlightedLines: [LINE_OFFSET + 9],
        description: `Geef index terug: ${index}.`,
        explanation:
            index >= 0
                ? `Het algoritme eindigt en geeft index = ${index} terug. Dat is de eerste positie in rij waar ${String(zoekItem)} voorkomt.`
                : `Het algoritme eindigt en geeft index = -1 terug om aan te geven dat ${String(zoekItem)} niet in rij voorkomt.`,
    }
}

export const sequentialSearchDefinition = defineAlgorithm<Input>({
    id: 'sequential-search',
    name: 'Sequentieel Zoeken',
    category: 'search_array',
    visualType: 'array', // still "array" category-wise; uses internal 'search-array' visual
    defaultInputId: 'classic',
    inputs: [
        {
            id: 'classic',
            name: 'Klein voorbeeld',
            input: {
                rij: [3, 5, 2, 7, 9, 7, 3, 12, 4, 10],
                zoekItem: 7,
            },
        },
        {
            id: 'not-found',
            name: 'Niet gevonden',
            input: {
                rij: [1, 3, 5, 7, 9, 11, 12, 14],
                zoekItem: 4,
            },
        },
    ],
    pythonCode: pseudoCode,
    run,
})