import type { AlgorithmFrame, ArrayElement, AnyAlgorithmDefinition } from '@/algorithms/shared/types'
import { defineAlgorithm } from '@/algorithms/shared/types'

type Input = { values: number[] }

const pseudoCode = `# Invoer De array 𝑎 is gevuld met 𝑛 elementen.
# Uitvoer De array 𝑎 is gesorteerd.
function SELECTIONSORT(𝑎)
    for 𝑖 = 𝑛 − 1 … 1 by − 1 do # achteraan starten
        positie ← 𝑖
        max ← 𝑎[𝑖]
        for 𝑗 = 𝑖 − 1 … 0 by − 1 do # 𝑗 doorloopt de deelrij
            if 𝑎[𝑗] > max then
                positie ← 𝑗
                max ← 𝑎[𝑗]
        𝑎[positie] ← 𝑎[𝑖] # grootste element wisselen met laatste
        𝑎[𝑖] ← max
end function`

function* run(input: Input): Generator<AlgorithmFrame> {
    const LINE_OFFSET = 3
    const arr = [...input.values]
    const n = arr.length

    const snapshot = (
        activeIndices: number[] = [],
        sortedFrom: number = n,
    ): ArrayElement[] =>
        arr.map((value, idx) => ({
            id: String(idx),
            value,
            status: idx >= sortedFrom
                ? 'sorted'
                : activeIndices.includes(idx)
                    ? 'comparing'
                    : 'default',
        }))

    // Start van algoritme
    yield {
        visual: { type: 'array', elements: snapshot([]) },
        variables: { n, a: [...arr] },
        highlightedLines: [LINE_OFFSET + 1],
        description: `Start SELECTIONSORT met array van ${n} elementen`,
        explanation: `We starten Selection Sort op een array van ${n} elementen. Deze variant bouwt het gesorteerde deel van rechts naar links op: in elke ronde zoeken we het grootste element in het ongesorteerde linkerdeel en zetten we dat achteraan op zijn definitieve plek.`,
    }

    // Buitenste lus: van n-1 naar 1
    for (let i = n - 1; i >= 1; i--) {
        yield {
            visual: { type: 'array', elements: snapshot([i], i + 1) },
            variables: { n, i },
            highlightedLines: [LINE_OFFSET + 1],
            description: `Start nieuwe iteratie: i ← ${i} (zoek grootste element voor positie ${i})`,
            explanation:
                i === n - 1
                    ? `We beginnen de eerste ronde met i = ${i}. Er zijn nog geen definitief gesorteerde elementen; we zoeken nu het grootste getal in a[0..${i}] om dat op positie ${i} te plaatsen.`
                    : `We starten een nieuwe ronde met i = ${i}. Het rechterdeel a[${i + 1}..${n - 1}] staat al definitief gesorteerd; we zoeken nu het grootste overgebleven element in a[0..${i}] voor positie ${i}.`,
        }

        let positie = i
        yield {
            visual: { type: 'array', elements: snapshot([positie], i + 1) },
            variables: { n, i, positie },
            highlightedLines: [LINE_OFFSET + 2],
            description: `Initialiseer positie ← ${positie} (begin met laatste positie)`,
            explanation: `We zetten positie voorlopig op ${positie}, de laatste index van het ongesorteerde deel a[0..${i}]. Als we tijdens het scannen een groter element vinden, werken we positie bij zodat we altijd weten waar het maximum staat.`,
        }

        let max = arr[i]
        yield {
            visual: { type: 'array', elements: snapshot([i], i + 1) },
            variables: { n, i, positie, max, 'a[i]': arr[i] },
            highlightedLines: [LINE_OFFSET + 3],
            description: `Initialiseer max ← a[${i}] = ${max} (huidige maximum)`,
            explanation: `We bewaren a[${i}] = ${max} als voorlopig maximum. Zo hebben we een startwaarde om de overige elementen in a[0..${i - 1}] mee te vergelijken.`,
        }

        // Binnenste lus: doorloop de ongesorteerde deelrij
        for (let j = i - 1; j >= 0; j--) {
            yield {
                visual: { type: 'array', elements: snapshot([j], i + 1) },
                variables: { n, i, j, positie, max },
                highlightedLines: [LINE_OFFSET + 4],
                description: `Innerlijke lus: j ← ${j} (ga a[${j}] bekijken)`,
                explanation: `We zetten j op ${j} om element a[${j}] = ${arr[j]} te controleren. Alle elementen rechts ervan in a[${j + 1}..${i}] zijn in deze ronde al vergeleken met max = ${max} (op positie ${positie}).`,
            }

            yield {
                visual: { type: 'array', elements: snapshot([positie, j], i + 1) },
                variables: { n, i, j, positie, max, 'a[j]': arr[j] },
                highlightedLines: [LINE_OFFSET + 5],
                description: `Vergelijk: a[${j}]=${arr[j]} > max=${max}?`,
                explanation: `We testen of a[${j}] = ${arr[j]} strikt groter is dan het tot nu toe grootste gevonden element max = ${max} (op positie ${positie}). Zo bepalen we of we een betere kandidaat voor plek ${i} hebben gevonden.`,
            }

            if (arr[j] > max) {
                yield {
                    visual: { type: 'array', elements: snapshot([j], i + 1) },
                    variables: { n, i, j, positie, max, 'a[j]': arr[j] },
                    highlightedLines: [LINE_OFFSET + 5],
                    description: `JA! a[${j}]=${arr[j]} is groter dan ${max}`,
                    explanation: `a[${j}] = ${arr[j]} is groter dan max = ${max}. Daarom vervangen we onze voorlopige winnaar door dit element op index ${j}.`,
                }

                positie = j
                yield {
                    visual: { type: 'array', elements: snapshot([positie], i + 1) },
                    variables: { n, i, j, positie, max, 'a[j]': arr[j] },
                    highlightedLines: [LINE_OFFSET + 6],
                    description: `Update positie ← ${positie} (nieuw maximum gevonden)`,
                    explanation: `We werken positie bij naar ${positie}, zodat we onthouden op welke index het nieuwe maximum staat voor de wissel aan het einde van deze ronde.`,
                }

                max = arr[j]
                yield {
                    visual: { type: 'array', elements: snapshot([positie], i + 1) },
                    variables: { n, i, j, positie, max },
                    highlightedLines: [LINE_OFFSET + 7],
                    description: `Update max ← a[${j}] = ${max}`,
                    explanation: `We zetten max op ${max}. Vanaf nu vergelijken we alle volgende elementen in deze ronde met deze nieuwe hoogste waarde.`,
                }
            } else {
                yield {
                    visual: { type: 'array', elements: snapshot([positie, j], i + 1) },
                    variables: { n, i, j, positie, max, 'a[j]': arr[j] },
                    highlightedLines: [LINE_OFFSET + 5],
                    description: `NEE, a[${j}]=${arr[j]} ≤ ${max}, ga verder`,
                    explanation: `Omdat a[${j}] = ${arr[j]} niet groter is dan max = ${max}, blijft het huidige maximum op positie ${positie} de beste kandidaat. We laten positie en max dus ongewijzigd en schuiven door naar het volgende element links.`,
                }
            }
        }

        // Einde binnenste lus - nu wisselen
        yield {
            visual: { type: 'array', elements: snapshot([positie, i], i + 1) },
            variables: { n, i, positie, max, 'a[positie]': arr[positie], 'a[i]': arr[i] },
            highlightedLines: [LINE_OFFSET + 8],
            description: `Maximum gevonden op positie ${positie}, wissel met positie ${i}`,
            explanation:
                positie === i
                    ? `De hele ongesorteerde deelrij a[0..${i}] is gecontroleerd. Het maximum max = ${max} staat al op positie ${i} (positie = i), dus de wissel laat de waarden op dezelfde plek staan.`
                    : `De hele ongesorteerde deelrij a[0..${i}] is gecontroleerd en het grootste element (${max}) staat op positie ${positie}. We wisselen het nu met a[${i}] = ${arr[i]} zodat ${max} op zijn definitieve gesorteerde plaats komt.`,
        }

        // Wissel arr[positie] en arr[i]
        const temp = arr[i]
        arr[positie] = temp
        yield {
            visual: { type: 'array', elements: snapshot([positie, i], i + 1) },
            variables: { n, i, positie, max, 'a[positie]': arr[positie], 'a[i]': arr[i] },
            highlightedLines: [LINE_OFFSET + 8],
            description: `Stap 1 van wissel: a[${positie}] ← a[${i}] (=${temp})`,
            explanation: `We schrijven de oude waarde a[${i}] = ${temp} naar positie ${positie}. Dat is veilig omdat we de waarde van het maximum (${max}) al apart in variabele max bewaard hebben, waardoor niets verloren gaat.`,
        }

        arr[i] = max
        yield {
            visual: { type: 'array', elements: snapshot([i], i) },
            variables: { n, i, positie, max, 'a[i]': arr[i] },
            highlightedLines: [LINE_OFFSET + 9],
            description: `Stap 2 van wissel: a[${i}] ← max (=${max}). Positie ${i} is nu gesorteerd!`,
            explanation: `We plaatsen max = ${max} op index ${i}. Omdat geen enkel element in a[0..${i - 1}] groter is dan ${max}, staat het hele rechterdeel a[${i}..${n - 1}] vanaf nu definitief gesorteerd.`,
        }
    }

    // Klaar
    yield {
        visual: { type: 'array', elements: snapshot([], 0) },
        variables: { n, result: [...arr] },
        highlightedLines: [LINE_OFFSET + 10],
        description: 'Klaar! De volledige array is gesorteerd.',
        explanation: `Alle rondes zijn uitgevoerd. Nu posities 1 t/m ${n - 1} elk het grootste overgebleven element hebben gekregen, staat ook a[0] automatisch op de juiste plek. De volledige rij [${arr.join(', ')}] is oplopend gesorteerd.`,
    }
}

export const selectionSortDefinition: AnyAlgorithmDefinition = defineAlgorithm<Input>({
    id: 'selection-sort',
    name: 'Selectie',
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
            input: { values: [11, 12, 22, 25, 34, 90, 64] },
        },
        {
            id: 'Omgekeerd gesorteerd',
            name: 'Omgekeerd gesorteerd',
            input: { values: [90, 64, 34, 25, 22, 12, 11] },
        },
    ],
    pythonCode: pseudoCode,
    run,
})