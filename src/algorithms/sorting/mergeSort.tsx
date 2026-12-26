import type {
    AlgorithmFrame,
    ArrayElement,
    AnyAlgorithmDefinition,
    CallStackFrame,
} from '@/algorithms/shared/types'
import { defineAlgorithm } from '@/algorithms/shared/types'

type Input = { values: number[] }

const pseudoCode = `function MergeSortRecursive(𝑎, begin, einde)
    if begin < einde then
        midden ← ⌊(begin + einde)/2)⌋
        MergeSortRecursive(𝑎, begin, midden)
        MergeSortRecursive(𝑎, midden + 1, einde)
        Merge(𝑎, begin, midden, einde)
end function

function Merge(𝑎, begin, midden, einde)
    i ← begin # de teller 𝑖 doorloopt de linkse deelrij
    j ← midden + 1 # de teller 𝑗 doorloopt de rechtse deelrij
    hulp_rij ← nieuwe array[𝑛] # tijdelijke hulpopslag
    k ← i # de teller 𝑘 doorloopt hulp_rij
    while 𝑖 ≤ midden and 𝑗 ≤ einde do # totdat een deelrij leeg is
        if 𝑎[𝑖] ≤ 𝑎[𝑗] then # het kleinste element komt eerst
            hulp_rij[𝑘] ← 𝑎[𝑖] ; 𝑖 ← 𝑖 + 1
        else
            hulp_rij[𝑘] ← 𝑎[𝑗] ; 𝑗 ← 𝑗 + 1
        𝑘 ← 𝑘 + 1 # er is een element in hulp_rij opgeslagen
    if 𝑖 > midden then # de 2de deelrij moet leeggemaakt worden
        while 𝑗 ≤ einde do
            hulp_rij[𝑘] ← 𝑎[𝑗] ; 𝑗 ← 𝑗 + 1 ; 𝑘 ← 𝑘 + 1
    else # de 1ste deelrij moet leeggemaakt worden
        while 𝑖 ≤ midden do
            hulp_rij[𝑘] ← 𝑎[𝑖] ; 𝑖 ← 𝑖 + 1 ; 𝑘 ← 𝑘 + 1
    for 𝑘 = begin … einde do # kopieer gesorteerde deelrij naar 𝑎.
        𝑎[𝑘] ← hulp_rij[𝑘]
end function
`

function* run(input: Input): Generator<AlgorithmFrame> {
    const arr = [...input.values]
    const callStack: CallStackFrame[] = []

    const getCallStack = () => [...callStack]

    const snapshot = (
        activeIndices: number[] = [],
        sortedRange: [number, number] | null = null,
    ): ArrayElement[] =>
        arr.map((value, idx) => ({
            id: String(idx),
            value,
            status:
                sortedRange && idx >= sortedRange[0] && idx <= sortedRange[1]
                    ? 'sorted'
                    : activeIndices.includes(idx)
                        ? 'comparing'
                        : 'default',
        }))

    function* merge(begin: number, midden: number, einde: number): Generator<AlgorithmFrame> {
        const LINE_OFFSET = 9
        let i = begin
        let j = midden + 1
        const hulp_rij = [...Array(arr.length)]
        let k = i

        // Initialisatie: i, j, hulp_rij, k
        yield {
            visual: { type: 'array', elements: snapshot([begin, midden, einde]) },
            variables: { begin, midden, einde },
            highlightedLines: [LINE_OFFSET],
            description: `Start Merge: bereik [${begin}..${einde}], splits bij ${midden}`,
            explanation: `We starten Merge om twee al gesorteerde deelrijen samen te voegen: links a[${begin}..${midden}] en rechts a[${midden + 1}..${einde}]. Omdat beide helften intern al gesorteerd zijn, volstaat het telkens hun voorste elementen te vergelijken.`,
            callStack: getCallStack(),
        }

        yield {
            visual: { type: 'array', elements: snapshot([i]) },
            variables: { begin, midden, einde, i },
            highlightedLines: [LINE_OFFSET + 1],
            description: `Teller i ← ${i} (start van linkerhelft)`,
            explanation: `We zetten i op ${i}, de eerste index van de linker deelrij a[${begin}..${midden}]. Teller i schuift telkens één plek op zodra we een element uit de linkerhelft in hulp_rij plaatsen.`,
            callStack: getCallStack(),
        }

        yield {
            visual: { type: 'array', elements: snapshot([j]) },
            variables: { begin, midden, einde, i, j },
            highlightedLines: [LINE_OFFSET + 2],
            description: `Teller j ← ${j} (start van rechterhelft)`,
            explanation: `We zetten j op ${j}, de eerste index van de rechter deelrij a[${midden + 1}..${einde}]. Teller j schuift telkens op zodra we een element uit de rechterhelft kiezen.`,
            callStack: getCallStack(),
        }

        yield {
            visual: { type: 'array', elements: snapshot([]) },
            variables: { begin, midden, einde, i, j, hulp_rij: [...hulp_rij] },
            highlightedLines: [LINE_OFFSET + 3],
            description: `Maak hulp_rij aan (tijdelijke opslag voor gesorteerde elementen)`,
            explanation: `We maken een tijdelijke array hulp_rij van lengte ${arr.length} aan. Zo kunnen we het samengevoegde resultaat veilig opbouwen zonder elementen in a[${begin}..${einde}] te overschrijven voordat we ze vergeleken hebben.`,
            callStack: getCallStack(),
        }

        yield {
            visual: { type: 'array', elements: snapshot([k]) },
            variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
            highlightedLines: [LINE_OFFSET + 4],
            description: `Teller k ← ${k} (positie in hulp_rij)`,
            explanation: `We zetten schrijfpointer k op ${k} (gelijk aan begin = ${begin}). Elke keer dat we het kleinste voorste element uit links of rechts kiezen, schrijven we het naar hulp_rij[k] en verhogen we k.`,
            callStack: getCallStack(),
        }

        // Hoofdlus: vergelijk en voeg samen
        while (i <= midden && j <= einde) {
            yield {
                visual: { type: 'array', elements: snapshot([i, j]) },
                variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 5],
                description: `Controleer lus: i=${i} ≤ midden=${midden}? EN j=${j} ≤ einde=${einde}?`,
                explanation: `Beide voorwaarden kloppen: i = ${i} ≤ midden = ${midden} en j = ${j} ≤ einde = ${einde}. Er staan dus nog onverwerkte elementen in zowel de linker- als de rechterhelft, zodat we ze kunnen vergelijken.`,
                callStack: getCallStack(),
            }

            yield {
                visual: { type: 'array', elements: snapshot([i, j]) },
                variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 6],
                description: `Vergelijk a[${i}]=${arr[i]} met a[${j}]=${arr[j]}`,
                explanation: `We vergelijken het voorste element uit links (a[${i}] = ${arr[i]}) met dat uit rechts (a[${j}] = ${arr[j]}). Omdat beide deelrijen al oplopend gesorteerd zijn, is het kleinste van deze twee gegarandeerd ook het kleinste van alle overgebleven elementen.`,
                callStack: getCallStack(),
            }

            if (arr[i] <= arr[j]) {
                yield {
                    visual: { type: 'array', elements: snapshot([i, j, k]) },
                    variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 7],
                    description: `a[${i}]=${arr[i]} ≤ a[${j}]=${arr[j]} → kies linkerelement`,
                    explanation:
                        arr[i] === arr[j]
                            ? `a[${i}] = ${arr[i]} en a[${j}] = ${arr[j]} zijn gelijk. Omdat we ≤ gebruiken, kiezen we bewust eerst het linkerelement: zo blijft de oorspronkelijke volgorde van gelijke waarden behouden (dat maakt Merge Sort stabiel).`
                            : `a[${i}] = ${arr[i]} is kleiner dan a[${j}] = ${arr[j]}. Daarom kiezen we het linkerelement zodat hulp_rij oplopend gesorteerd blijft.`,
                    callStack: getCallStack(),
                }

                hulp_rij[k] = arr[i]
                yield {
                    visual: { type: 'array', elements: snapshot([i, k]) },
                    variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 7],
                    description: `hulp_rij[${k}] ← a[${i}] (=${arr[i]})`,
                    explanation: `We kopiëren het gekozen linkerelement a[${i}] = ${arr[i]} naar de vrije positie hulp_rij[${k}]. In array a blijft voorlopig alles nog staan totdat het hele bereik is samengevoegd.`,
                    callStack: getCallStack(),
                }

                i = i + 1
                yield {
                    visual: { type: 'array', elements: snapshot([i]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 7],
                    description: `i ← ${i} (volgende in linkerhelft)`,
                    explanation: `We verhogen i naar ${i} omdat a[${i - 1}] al in hulp_rij staat. De volgende stap kijkt nu naar het eerstvolgende element van de linkerhelft (of merkt op dat links leeg is als i > ${midden}).`,
                    callStack: getCallStack(),
                }
            } else {
                yield {
                    visual: { type: 'array', elements: snapshot([i, j, k]) },
                    variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 8, LINE_OFFSET + 9],
                    description: `a[${i}]=${arr[i]} > a[${j}]=${arr[j]} → kies rechterelement`,
                    explanation: `a[${j}] = ${arr[j]} is strikt kleiner dan a[${i}] = ${arr[i]}. Daarom kiezen we het rechterelement eerst zodat het resultaat in hulp_rij oplopend gesorteerd blijft.`,
                    callStack: getCallStack(),
                }

                hulp_rij[k] = arr[j]
                yield {
                    visual: { type: 'array', elements: snapshot([j, k]) },
                    variables: { begin, midden, einde, i, j, k, 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 9],
                    description: `hulp_rij[${k}] ← a[${j}] (=${arr[j]})`,
                    explanation: `We kopiëren het gekozen rechterelement a[${j}] = ${arr[j]} naar positie hulp_rij[${k}]. Array a blijft ondertussen ongewijzigd zodat we er veilig uit kunnen blijven lezen.`,
                    callStack: getCallStack(),
                }

                j = j + 1
                yield {
                    visual: { type: 'array', elements: snapshot([j]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 9],
                    description: `j ← ${j} (volgende in rechterhelft)`,
                    explanation: `We verhogen j naar ${j} omdat a[${j - 1}] nu verwerkt is. De volgende iteratie kijkt naar het volgende element van de rechterhelft (of merkt op dat rechts leeg is als j > ${einde}).`,
                    callStack: getCallStack(),
                }
            }

            k = k + 1
            yield {
                visual: { type: 'array', elements: snapshot([k]) },
                variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 10],
                description: `k ← ${k} (element opgeslagen, ga verder)`,
                explanation: `We verhogen k naar ${k} zodat het volgende kleinste element op de eerstvolgende vrije plek in hulp_rij wordt geschreven.`,
                callStack: getCallStack(),
            }
        }

        // Restant kopiëren
        yield {
            visual: { type: 'array', elements: snapshot([i, j]) },
            variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
            highlightedLines: [LINE_OFFSET + 11],
            description: `Lus stopt: i=${i} > midden=${midden}? OF j=${j} > einde=${einde}?`,
            explanation: `De hoofdlus eindigt omdat minstens één van de twee deelrijen leeg is (i = ${i}, midden = ${midden}, j = ${j}, einde = ${einde}). We kijken nu welke helft nog overgebleven elementen bevat om die zonder verdere vergelijkingen over te nemen.`,
            callStack: getCallStack(),
        }

        if (i > midden) {
            yield {
                visual: { type: 'array', elements: snapshot([j]) },
                variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 11],
                description: `i > midden → linkerhelft leeg, kopieer rest van rechterhelft`,
                explanation: `Omdat i = ${i} > midden = ${midden}, zijn alle elementen van de linkerhelft al geplaatst. De overgebleven waarden in a[${j}..${einde}] staan al gesorteerd en zijn ≥ alles wat al in hulp_rij staat, dus we mogen ze direct achteraan kopiëren.`,
                callStack: getCallStack(),
            }

            while (j <= einde) {
                yield {
                    visual: { type: 'array', elements: snapshot([j]) },
                    variables: { begin, midden, einde, i, j, k, 'a[j]': arr[j], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 12],
                    description: `j=${j} ≤ einde=${einde}, kopieer a[${j}]=${arr[j]}`,
                    explanation: `j = ${j} ligt nog binnen [${midden + 1}..${einde}], dus er is nog een restelement (a[${j}] = ${arr[j]}) in de rechterhelft dat we rechtstreeks naar hulp_rij[${k}] mogen overnemen.`,
                    callStack: getCallStack(),
                }

                hulp_rij[k] = arr[j]
                yield {
                    visual: { type: 'array', elements: snapshot([j, k]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 13],
                    description: `hulp_rij[${k}] ← a[${j}] (=${arr[j]})`,
                    explanation: `We plaatsen het overgebleven rechterelement a[${j}] = ${arr[j]} direct in hulp_rij[${k}]. Vergelijken is niet meer nodig omdat de linkerhelft al helemaal leeg is.`,
                    callStack: getCallStack(),
                }

                j = j + 1
                k = k + 1
                yield {
                    visual: { type: 'array', elements: snapshot([j, k]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 13],
                    description: `j ← ${j}, k ← ${k}`,
                    explanation: `We verhogen j naar ${j} en k naar ${k} zodat we doorschuiven naar het volgende restelement in de rechterhelft en de volgende vrije plek in hulp_rij.`,
                    callStack: getCallStack(),
                }
            }
        } else {
            yield {
                visual: { type: 'array', elements: snapshot([i]) },
                variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 14],
                description: `j > einde → rechterhelft leeg, kopieer rest van linkerhelft`,
                explanation: `Omdat j = ${j} > einde = ${einde}, zijn alle elementen uit de rechterhelft al verwerkt. De overgebleven waarden in a[${i}..${midden}] staan al gesorteerd en zijn ≥ alles in hulp_rij, dus we kopiëren ze rechtstreeks achteraan.`,
                callStack: getCallStack(),
            }

            while (i <= midden) {
                yield {
                    visual: { type: 'array', elements: snapshot([i, k]) },
                    variables: { begin, midden, einde, i, j, k, 'a[i]': arr[i], hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 15],
                    description: `i=${i} ≤ midden=${midden}, kopieer a[${i}]=${arr[i]}`,
                    explanation: `i = ${i} ligt nog binnen [${begin}..${midden}], dus er is nog een restelement (a[${i}] = ${arr[i]}) in de linkerhelft dat we rechtstreeks naar hulp_rij[${k}] mogen kopiëren.`,
                    callStack: getCallStack(),
                }

                hulp_rij[k] = arr[i]
                yield {
                    visual: { type: 'array', elements: snapshot([i, k]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 16],
                    description: `hulp_rij[${k}] ← a[${i}] (=${arr[i]})`,
                    explanation: `We schrijven het overgebleven linkerelement a[${i}] = ${arr[i]} direct naar hulp_rij[${k}]. Vergelijken is niet meer nodig omdat de rechterhelft al helemaal leeg is.`,
                    callStack: getCallStack(),
                }

                i = i + 1
                k = k + 1
                yield {
                    visual: { type: 'array', elements: snapshot([i, k]) },
                    variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
                    highlightedLines: [LINE_OFFSET + 16],
                    description: `i ← ${i}, k ← ${k}`,
                    explanation: `We verhogen i naar ${i} en k naar ${k} zodat we doorschuiven naar het volgende restelement in de linkerhelft en de volgende vrije plek in hulp_rij.`,
                    callStack: getCallStack(),
                }
            }
        }

        // Kopieer hulp_rij terug naar arr
        yield {
            visual: { type: 'array', elements: snapshot([]) },
            variables: { begin, midden, einde, i, j, k, hulp_rij: [...hulp_rij] },
            highlightedLines: [LINE_OFFSET + 17],
            description: `Nu hulp_rij terug kopiëren naar a[${begin}..${einde}]`,
            explanation: `Alle elementen van [${begin}..${einde}] staan nu gesorteerd in hulp_rij[${begin}..${einde}]. We schrijven ze terug naar array a zodat de hogere recursieve aanroepen het gesorteerde bereik meteen in a zien staan.`,
            callStack: getCallStack(),
        }

        for (k = begin; k <= einde; k++) {
            yield {
                visual: { type: 'array', elements: snapshot([k]) },
                variables: { begin, midden, einde, k, 'hulp_rij[k]': hulp_rij[k], hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 17],
                description: `k = ${k}, ga hulp_rij[${k}] kopiëren`,
                explanation: `In de kopieerlus zijn we bij index k = ${k}. We bereiden ons voor om de tijdelijk bewaarde waarde hulp_rij[${k}] = ${hulp_rij[k]} terug te plaatsen in a[${k}].`,
                callStack: getCallStack(),
            }

            arr[k] = hulp_rij[k]
            yield {
                visual: { type: 'array', elements: snapshot([k], [begin, einde]) },
                variables: { begin, midden, einde, k, 'a[k]': arr[k], hulp_rij: [...hulp_rij] },
                highlightedLines: [LINE_OFFSET + 18],
                description: `a[${k}] ← hulp_rij[${k}] (=${arr[k]})`,
                explanation: `We zetten a[${k}] op ${arr[k]} vanuit hulp_rij[${k}]. Daarmee staat deze waarde definitief goed binnen het huidige deelbereik [${begin}..${einde}].`,
                callStack: getCallStack(),
            }
        }

        yield {
            visual: { type: 'array', elements: snapshot([], [begin, einde]) },
            variables: { begin, midden, einde, result: [...arr] },
            highlightedLines: [LINE_OFFSET + 19],
            description: `Merge klaar: [${begin}..${einde}] is nu gesorteerd`,
            explanation: `Het samenvoegen van [${begin}..${midden}] en [${midden + 1}..${einde}] is klaar. De volledige deelrij a[${begin}..${einde}] is nu oplopend gesorteerd en klaar om eventueel op een hoger niveau verder samengevoegd te worden.`,
            callStack: getCallStack(),
        }
    }

    function* mergeSortRecursive(begin: number, einde: number): Generator<AlgorithmFrame> {
        const LINE_OFFSET = 1
        
        callStack.push({
            id: `mergeSort-${begin}-${einde}-${callStack.length}`,
            name: 'MergeSortRecursive',
            args: { begin, einde },
        })

        yield {
            visual: { type: 'array', elements: snapshot([begin, einde]) },
            variables: { begin, einde },
            highlightedLines: [LINE_OFFSET],
            description: `Aanroep MergeSortRecursive(a, ${begin}, ${einde})`,
            explanation: `We roepen MergeSortRecursive aan op deelbereik a[${begin}..${einde}] (lengte ${einde - begin + 1}). Merge Sort werkt volgens verdeel-en-heers: eerst opsplitsen tot triviale stukjes, daarna gesorteerd weer samenvoegen.`,
            callStack: getCallStack(),
        }

        yield {
            visual: { type: 'array', elements: snapshot([begin, einde]) },
            variables: { begin, einde, 'begin < einde': begin < einde },
            highlightedLines: [LINE_OFFSET + 1],
            description: `Controleer: begin=${begin} < einde=${einde}?`,
            explanation:
                begin < einde
                    ? `Omdat begin = ${begin} < einde = ${einde}, bevat dit bereik ${einde - begin + 1} elementen en is het dus nog niet triviaal gesorteerd. We moeten het verder in twee helften splitsen.`
                    : `Omdat begin = ${begin} niet kleiner is dan einde = ${einde}, bevat dit bereik hoogstens één element. Dat is het basisgeval: verder splitsen is niet nodig omdat het vanzelf gesorteerd is.`,
            callStack: getCallStack(),
        }

        if (begin < einde) {
            const midden = Math.floor((begin + einde) / 2)

            yield {
                visual: { type: 'array', elements: snapshot([begin, midden, einde]) },
                variables: { begin, midden, einde },
                highlightedLines: [LINE_OFFSET + 2],
                description: `Bereken midden ← ⌊(${begin} + ${einde})/2⌋ = ${midden}`,
                explanation: `We berekenen midden = ${midden} om [${begin}..${einde}] zo eerlijk mogelijk in twee helften te verdelen: [${begin}..${midden}] en [${midden + 1}..${einde}]. Dat zorgt ervoor dat de recursiediepte beperkt blijft tot O(log n).`,
                callStack: getCallStack(),
            }

            yield {
                visual: { type: 'array', elements: snapshot([begin, midden]) },
                variables: { begin, midden, einde },
                highlightedLines: [LINE_OFFSET + 3],
                description: `Recursief sorteer linkerhelft [${begin}..${midden}]`,
                explanation: `We dalen eerst recursief af naar de linkerhelft [${begin}..${midden}]. Pas wanneer die volledig gesorteerd terugkomt, gaan we verder met de rechterhelft.`,
                callStack: getCallStack(),
            }
            yield* mergeSortRecursive(begin, midden)

            yield {
                visual: { type: 'array', elements: snapshot([midden + 1, einde]) },
                variables: { begin, midden, einde },
                highlightedLines: [LINE_OFFSET + 4],
                description: `Terug uit recursie, nu rechterhelft [${midden + 1}..${einde}]`,
                explanation: `De linkerhelft [${begin}..${midden}] is nu gesorteerd. We roepen MergeSortRecursive aan op de rechterhelft [${midden + 1}..${einde}], zodat we straks twee gesorteerde helften kunnen samenvoegen.`,
                callStack: getCallStack(),
            }
            yield* mergeSortRecursive(midden + 1, einde)

            yield {
                visual: { type: 'array', elements: snapshot([begin, midden, einde]) },
                variables: { begin, midden, einde },
                highlightedLines: [LINE_OFFSET + 5],
                description: `Terug uit recursie, voeg [${begin}..${midden}] en [${midden + 1}..${einde}] samen`,
                explanation: `Zowel de linkerhelft [${begin}..${midden}] als de rechterhelft [${midden + 1}..${einde}] is nu afzonderlijk gesorteerd. Daarom roepen we Merge aan om ze samen te voegen tot één gesorteerde deelrij [${begin}..${einde}].`,
                callStack: getCallStack(),
            }
            yield* merge(begin, midden, einde)
        } else {
            yield {
                visual: { type: 'array', elements: snapshot([begin]) },
                variables: { begin, einde },
                highlightedLines: [LINE_OFFSET + 6],
                description: `begin ≥ einde → bereik heeft 0 of 1 element, al gesorteerd`,
                explanation: `We zitten in het basisgeval (begin = ${begin}, einde = ${einde}): een deelrij met 1 element (of leeg) is per definitie al gesorteerd. We keren daarom direct terug naar de aanroepende laag.`,
                callStack: getCallStack(),
            }
        }

        callStack.pop()
    }

    if (arr.length > 0) {
        yield* mergeSortRecursive(0, arr.length - 1)
    }

    yield {
        visual: { type: 'array', elements: snapshot([], arr.length > 0 ? [0, arr.length - 1] : null) },
        variables: { result: [...arr] },
        highlightedLines: [7, 27],
        description: 'Klaar! De volledige array is gesorteerd.',
        explanation: `Alle recursieve splitsingen en samenvoegingen zijn afgerond. De volledige rij [${arr.join(', ')}] is nu oplopend gesorteerd met Merge Sort.`,
        callStack: getCallStack(),
    }
}

export const mergeSortDefinition: AnyAlgorithmDefinition = defineAlgorithm<Input>({
    id: 'merge-sort',
    name: 'Samenvoegen',
    category: 'sorting',
    visualType: 'array',
    defaultInputId: 'classic',
    showCallStack: true,
    inputs: [
        {
            id: 'classic',
            name: 'Rij',
            input: { values: [64, 34, 25, 12, 22, 11, 90] },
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