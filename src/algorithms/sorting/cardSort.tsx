import type {
    AlgorithmFrame,
    ArrayElement,
    AnyAlgorithmDefinition,
} from '@/algorithms/shared/types'
import { defineAlgorithm } from '@/algorithms/shared/types'

type Input = { values: number[] }

const pseudoCode = `# Invoer De array 𝑎 is gevuld met 𝑛 elementen.
# Uitvoer De array 𝑎 is gesorteerd.
function CARDSORT(𝑎)
    for 𝑖 = 1 … 𝑛 − 1 do
        𝑥 ← 𝑎[𝑖] # 𝑥 bevat het in te voegen element
        𝑗 ← 𝑖 # 𝑗 zoekt de juiste positie voor 𝑥
        while 𝑗 > 0 and 𝑥 < 𝑎[𝑗 − 1] do # schuif grotere elementen op
            𝑎[𝑗] ← 𝑎[𝑗 − 1] # schuif 𝑎[𝑗 − 1] eentje op
            𝑗 ← 𝑗 − 1
        𝑎[𝑗] ← 𝑥 # 𝑥 wordt op de juiste positie tussengevoegd
end function`

function* run(input: Input): Generator<AlgorithmFrame> {
    const LINE_OFFSET = 3 // "function CARDSORT(a)" staat op lijn 3 in pseudoCode
    const a = [...input.values]
    const n = a.length

    const snapshot = (
        activeIndices: number[] = [],
        sortedUntil: number = -1, // indices 0..sortedUntil zijn "gesorteerd"
        holeIndex: number = -1,   // vrijgekomen plek ("gat") voor het apart bewaarde element x
        holeValue?: number,
    ): ArrayElement[] =>
        a.map((value, idx) => {
            if (idx === holeIndex && holeValue !== undefined) {
                return {
                    id: String(idx),
                    value: holeValue,
                    status: 'active',
                    isPlaceholder: true,
                }
            }
            return {
                id: String(idx),
                value,
                status:
                    idx <= sortedUntil
                        ? 'sorted'
                        : activeIndices.includes(idx)
                            ? 'comparing'
                            : 'default',
            }
        })

    // Start
    yield {
        visual: { type: 'array', elements: snapshot([], -1) },
        variables: { n, a: [...a] },
        highlightedLines: [LINE_OFFSET],
        description: `Start CARDSORT met een array van ${n} elementen.`,
        explanation: `We starten Card Sort (Insertion Sort) op ${n} elementen. Net als bij speelkaarten ordenen in je hand houden we links een gesorteerd deel bij en schuiven we telkens het volgende element op de juiste plek tussen.`,
    }

    // for i = 1 … n − 1
    for (let i = 1; i <= n - 1; i++) {
        // Toon begin van iteratie: deel 0..i-1 is al gesorteerd
        yield {
            visual: { type: 'array', elements: snapshot([i], i - 1) },
            variables: { n, i, a: [...a] },
            highlightedLines: [LINE_OFFSET + 1],
            description: `Nieuwe iteratie: i ← ${i}. Deelrij a[0..${i - 1}] is al gesorteerd; a[${i}] moet ingevoegd worden.`,
            explanation: `We starten iteratie i = ${i}. De elementen in a[0..${i - 1}] staan onderling al op volgorde; nu gaan we a[${i}] = ${a[i]} op de juiste plek ertussen schuiven zodat a[0..${i}] gesorteerd wordt.`,
        }

        const x = a[i]
        yield {
            visual: { type: 'array', elements: snapshot([i], i - 1, i, x) },
            variables: { n, i, x, 'a[i]': a[i], a: [...a] },
            highlightedLines: [LINE_OFFSET + 2],
            description: `Zet 𝑥 ← a[${i}] = ${x}: dit is het kaartje dat we gaan invoegen.`,
            explanation: `We slaan a[${i}] = ${x} op in hulpvariabele x. Zo raakt de waarde niet kwijt wanneer we straks grotere elementen uit de gesorteerde linkerhelft één positie naar rechts over index ${i} heen schuiven. Op de visualisatie wordt deze vrijgekomen plek als gestippeld vak voor x getoond.`,
        }

        let j = i
        yield {
            visual: { type: 'array', elements: snapshot([j], i - 1, j, x) },
            variables: { n, i, j, x, a: [...a] },
            highlightedLines: [LINE_OFFSET + 3],
            description: `Zet 𝑗 ← ${j}: we zoeken de juiste positie voor 𝑥 in de gesorteerde deelrij links.`,
            explanation: `We zetten j op ${j}, de startkandidaat voor de plek van x = ${x}. Zolang er links van j een groter element staat, schuiven we dat op en laten we j naar links meelopen.`,
        }

        // while j > 0 and x < a[j − 1]
        while (j > 0 && x < a[j - 1]) {
            yield {
                visual: { type: 'array', elements: snapshot([j - 1], i - 1, j, x) },
                variables: {
                    n,
                    i,
                    j,
                    x,
                    'a[j-1]': a[j - 1],
                    'voorwaarde': j > 0 && x < a[j - 1],
                    a: [...a],
                },
                highlightedLines: [LINE_OFFSET + 4],
                description: `Controleer while-voorwaarde: j=${j} > 0 en x=${x} < a[${j - 1}]=${a[j - 1]} → we moeten schuiven.`,
                explanation: `Beide delen van de voorwaarde zijn waar: j = ${j} > 0 (er is dus nog een buur links) en x = ${x} < a[${j - 1}] = ${a[j - 1]}. Omdat a[${j - 1}] groter is dan x, hoort x links ervan en moeten we a[${j - 1}] één plek opschuiven.`,
            }

            // a[j] ← a[j − 1]
            a[j] = a[j - 1]
            yield {
                visual: { type: 'array', elements: snapshot([j], i - 1, j - 1, x) },
                variables: {
                    n,
                    i,
                    j,
                    x,
                    'a[j]': a[j],
                    'a[j-1]': a[j - 1],
                    a: [...a],
                },
                highlightedLines: [LINE_OFFSET + 5],
                description: `Schuif 𝑎[${j - 1}] naar rechts: 𝑎[${j}] ← 𝑎[${j - 1}]. Zo maken we plaats voor 𝑥.`,
                explanation: `We kopiëren a[${j - 1}] = ${a[j - 1]} naar positie ${j}. Dit kan veilig omdat het oorspronkelijke element x = ${x} apart bewaard is; het vrijgekomen "gat" voor x verschuift nu naar positie ${j - 1} (getoond als gestippeld vak, zodat je geen dubbele waarde ziet).`,
            }

            // j ← j − 1
            j = j - 1
            yield {
                visual: { type: 'array', elements: snapshot([j], i - 1, j, x) },
                variables: { n, i, j, x, a: [...a] },
                highlightedLines: [LINE_OFFSET + 6],
                description: `Verlaag 𝑗 ← ${j}: we schuiven één positie naar links om verder te vergelijken.`,
                explanation: `We verlagen j naar ${j} zodat j weer naar de nieuwe kandidaatpositie voor x = ${x} wijst. In de volgende controle kijken we of het element links van index ${j} ook nog groter is dan ${x}.`,
            }
        }

        // while faalt: we hebben de juiste plek gevonden voor x
        yield {
            visual: { type: 'array', elements: snapshot([j], i - 1, j, x) },
            variables: {
                n,
                i,
                j,
                x,
                'conditie-houdt-op': !(j > 0 && x < a[j - 1]),
                a: [...a],
            },
            highlightedLines: [LINE_OFFSET + 4],
            description: `De while-lus stopt: op positie ${j} hoort het element 𝑥=${x}.`,
            explanation:
                j === 0
                    ? `De lus stopt omdat j = 0: er staan geen elementen meer links om mee te vergelijken. x = ${x} is dus kleiner dan alle eerdere elementen en hoort helemaal vooraan op positie 0.`
                    : `De lus stopt omdat x = ${x} ≥ a[${j - 1}] = ${a[j - 1]}. Doordat we strikt op < controleren, schuiven we niet voorbij een gelijk element (dat houdt het sorteren stabiel). Positie ${j} is daarom de juiste plek voor x.`,
        }

        // a[j] ← x
        a[j] = x
        yield {
            visual: { type: 'array', elements: snapshot([j], i) },
            variables: { n, i, j, x, 'a[j]': a[j], a: [...a] },
            highlightedLines: [LINE_OFFSET + 7],
            description: `Voeg 𝑥 tussengevoegd in: 𝑎[${j}] ← ${x}. Nu is a[0..${i}] gesorteerd.`,
            explanation: `We plaatsen x = ${x} op de vrijgemaakte plek a[${j}]. Alle elementen links ervan zijn kleiner of gelijk aan ${x} en alle elementen in a[${j + 1}..${i}] zijn groter, dus het hele deel a[0..${i}] is nu gesorteerd.`,
        }
    }

    // Klaar
    yield {
        visual: { type: 'array', elements: snapshot([], n - 1) },
        variables: { n, result: [...a] },
        highlightedLines: [LINE_OFFSET + 1, LINE_OFFSET + 7],
        description: 'Klaar! De volledige array is gesorteerd met CARDSORT (insertion sort).',
        explanation: `Alle elementen van index 1 t/m ${n - 1} zijn op de juiste plek in de gesorteerde linkerhelft tussengevoegd. De volledige rij [${a.join(', ')}] is nu oplopend gesorteerd.`,
    }
}

export const cardSortDefinition: AnyAlgorithmDefinition = defineAlgorithm<Input>({
    id: 'card-sort',
    name: 'Tussenvoegen',
    category: 'sorting',
    visualType: 'array',
    defaultInputId: 'classic',
    inputs: [
        {
            id: 'classic',
            name: 'Rij',
            input: { values: [44, 55, 12, 42, 94, 18, 6, 67] },
        },
        {
            id: 'nearly-sorted',
            name: 'Bijna gesorteerd',
            input: { values: [5, 9, 11, 12, 13, 14, 4] },
        },
        {
            id: 'Omgekeerd gesorteerd',
            name: 'Omgekeerd gesorteerd',
            input: { values: [9, 8, 7, 6, 5, 4, 3, 2] },
        },
    ],
    pythonCode: pseudoCode,
    run,
})