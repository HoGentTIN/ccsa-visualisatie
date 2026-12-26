import { defineAlgorithm } from '@/algorithms/shared/types'
import type { AlgorithmFrame, SearchArrayElement } from '@/algorithms/shared/types'

type Input = {
    rij: number[]        // gesorteerde array
    zoekItem: number
}

const pseudoCode = `# Invoer Een item zoekItem dat moet gevonden worden, een gesorteerde array genaamd rij van items van lengte 𝑛.
# Uitvoer de index van het eerste element in rij dat gelijk is aan zoekItem wordt teruggegeven of −1 indien zoekItem niet voorkomt in rij.
function ZOEKbINAIR(zoekItem, rij)
    𝑙 ← 0
    𝑟 ← 𝑛 − 1
    while 𝑙 ≠ 𝑟 do # herhalen totdat slechts één element overblijft
        𝑚 ← ⌊(𝑙 + 𝑟) / 2⌋
        if rij[𝑚] < zoekItem then
            𝑙 ← 𝑚 + 1 # in de rechterhelft zoeken
        else
            𝑟 ← 𝑚 # in de linkerhelft zoeken
    if rij[𝑙] = zoekItem then
        index ← 𝑙
    else
        index ← −1
    return index
end function`

function* run(input: Input): Generator<AlgorithmFrame> {
    const LINE_OFFSET = 3 // function-regel is LINE_OFFSET+1

    const { rij, zoekItem } = input
    const n = rij.length

    const elements: SearchArrayElement[] = rij.map((v, i) => ({
        id: String(i),
        value: v,
    }))

    // Voor de visualisatie: waar ligt de eerste occurrence?
    const targetIndex = rij.findIndex(v => v === zoekItem)

    const makeVisual = (currentIndex: number | undefined): AlgorithmFrame['visual'] => ({
        type: 'search-array',
        elements,
        targetIndex: targetIndex >= 0 ? targetIndex : -1,
        currentIndex,
    })

    // Variabelen uit de pseudocode
    let l = 0
    let r = n - 1
    let m = 0
    let index = -1

    // Startframe
    yield {
        visual: makeVisual(undefined),
        variables: { zoekItem, rij: [...rij], n },
        highlightedLines: [LINE_OFFSET + 1],
        description: `Start ZOEKbINAIR(zoekItem=${zoekItem}, rij) met n = ${n}.`,
        explanation: `We starten binair zoeken om ${zoekItem} op te sporen in een gesorteerde rij van lengte n = ${n}. Doordat rij oplopend gesorteerd is, kunnen we elke stap het midden vergelijken en meteen een hele helft uitsluiten.`,
    }

    // l ← 0
    l = 0
    yield {
        visual: makeVisual(undefined),
        variables: { zoekItem, rij: [...rij], n, l, r },
        highlightedLines: [LINE_OFFSET + 2],
        description: 'Initialiseer l ← 0 (linkergrens).',
        explanation: `We zetten de linkergrens l op 0, de eerste index van rij. Samen met r bakent [l..r] het zoekgebied af waarin zoekItem = ${zoekItem} nog kan staan.`,
    }

    // r ← n − 1
    r = n - 1
    yield {
        visual: makeVisual(undefined),
        variables: { zoekItem, rij: [...rij], n, l, r },
        highlightedLines: [LINE_OFFSET + 3],
        description: `Initialiseer r ← n − 1 = ${r} (rechtergrens).`,
        explanation:
            n === 0
                ? `De rij is leeg (n = 0), dus r wordt n − 1 = ${r}.`
                : `We zetten de rechtergrens r op n − 1 = ${r}, de laatste geldige index van rij. Het volledige zoekgebied [l..r] = [${l}..${r}] bevat aan het begin alle ${n} elementen.`,
    }

    // while l ≠ r do
    while (true) {
        const cond = l !== r

        yield {
            visual: makeVisual(cond ? Math.floor((l + r) / 2) : undefined),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                l,
                r,
                'l ≠ r': cond,
            },
            highlightedLines: [LINE_OFFSET + 4],
            description: `Controleer while: l=${l} ≠ r=${r}?`,
            explanation: cond
                ? `Omdat l = ${l} en r = ${r} verschillen, bevat het zoekinterval [${l}..${r}] nog meerdere mogelijke posities voor ${zoekItem}. We moeten dus opnieuw in tweeën splitsen.`
                : `Omdat l = ${l} gelijk is aan r = ${r}, is het zoekinterval gekrompen tot één enkele kandidaatindex (${l}). Verdere halvering is niet meer nodig en de lus mag stoppen.`,
        }

        if (!cond) {
            // lus stopt – nog één kandidaat over
            yield {
                visual: makeVisual(l),
                variables: { zoekItem, rij: [...rij], n, l, r },
                highlightedLines: [LINE_OFFSET + 4],
                description:
                    'While-voorwaarde is FALSE → er blijft precies één kandidaatindex over.',
                explanation: `De lus eindigt omdat l = r = ${l}. Doordat we in elke stap alleen posities weggooiden waar ${zoekItem} onmogelijk kon staan, is index ${l} de enige overgebleven kandidaat.`,
            }
            break
        }

        // m ← ⌊(l + r)/2⌋
        m = Math.floor((l + r) / 2)
        yield {
            visual: makeVisual(m),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                l,
                r,
                m,
            },
            highlightedLines: [LINE_OFFSET + 5],
            description: `Bereken m ← ⌊(l + r)/2⌋ = ⌊(${l} + ${r})/2⌋ = ${m}.`,
            explanation: `We kiezen het midden m = ${m} van het huidige zoekinterval [${l}..${r}]. Door naar beneden af te ronden geldt l ≤ m < r (zolang l < r), waardoor het interval in elke iteratie gegarandeerd kleiner wordt.`,
        }

        // if rij[m] < zoekItem then ...
        const valueAtM = rij[m]
        const isLess = valueAtM < zoekItem

        yield {
            visual: makeVisual(m),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                l,
                r,
                m,
                'rij[m]': valueAtM,
                'rij[m] < zoekItem': isLess,
            },
            highlightedLines: [LINE_OFFSET + 6],
            description: `Vergelijk rij[m]=${valueAtM} met zoekItem=${zoekItem}: ${valueAtM} < ${zoekItem}?`,
            explanation: isLess
                ? `We vergelijken rij[${m}] = ${valueAtM} met zoekItem = ${zoekItem}. Omdat ${valueAtM} < ${zoekItem} en rij gesorteerd is, zijn alle elementen links van en inclusief index ${m} ook kleiner dan ${zoekItem}; we kunnen dus alleen rechts verder zoeken.`
                : `We vergelijken rij[${m}] = ${valueAtM} met zoekItem = ${zoekItem}. Omdat ${valueAtM} ≥ ${zoekItem} en rij gesorteerd is, ligt het eerste voorkomen van ${zoekItem} nooit strikt rechts van index ${m}; we zoeken links verder en houden m wel als kandidaat.`,
        }

        if (isLess) {
            // l ← m + 1
            const oldL = l
            l = m + 1
            yield {
                visual: makeVisual(m),
                variables: {
                    zoekItem,
                    rij: [...rij],
                    n,
                    l,
                    r,
                    m,
                    'l (oud)': oldL,
                    'l (nieuw)': l,
                },
                highlightedLines: [LINE_OFFSET + 7],
                description: `JA → zoek in de rechterhelft: l ← m + 1 = ${m} + 1 = ${l}.`,
                explanation: `We schuiven de linkergrens l op van ${oldL} naar m + 1 = ${l}. Omdat rij[${m}] = ${valueAtM} < ${zoekItem} en de array oplopend gesorteerd is, zijn alle waarden in [${oldL}..${m}] te klein en kunnen we de hele linkerhelft (inclusief m) veilig weggooien.`,
            }
        } else {
            // r ← m
            const oldR = r
            r = m
            yield {
                visual: makeVisual(m),
                variables: {
                    zoekItem,
                    rij: [...rij],
                    n,
                    l,
                    r,
                    m,
                    'r (oud)': oldR,
                    'r (nieuw)': r,
                },
                highlightedLines: [LINE_OFFSET + 8],
                description: `NEE → zoek in de linkerhelft (inclusief m): r ← m = ${m}.`,
                explanation: `We verlagen de rechtergrens r van ${oldR} naar m = ${r}. Omdat rij[${m}] = ${valueAtM} ≥ ${zoekItem} en de array oplopend gesorteerd is, kunnen alle elementen rechts van m veilig worden weggegooid; index m blijft wel behouden omdat rij[${m}] gelijk kan zijn aan ${zoekItem} (en zo vinden we bij dubbele waarden het eerste voorkomen).`,
            }
        }
    }

    // Na de while: l == r, eventueel lege rij afhandelen
    if (n === 0) {
        // Speciale case: lege rij, we hebben l = 0, r = -1 → while is nooit in gegaan
        index = -1
        yield {
            visual: makeVisual(undefined),
            variables: { zoekItem, rij: [...rij], n, index },
            highlightedLines: [LINE_OFFSET + 9, LINE_OFFSET + 11],
            description: 'Lege rij: zoekItem kan niet voorkomen → index ← -1.',
            explanation: `Omdat rij leeg is (n = 0), is er geen enkele positie om met ${zoekItem} te vergelijken. We geven daarom meteen -1 terug.`,
        }
    } else {
        // if rij[l] = zoekItem then ...
        const valueAtL = rij[l]
        const isEqual = valueAtL === zoekItem

        yield {
            visual: makeVisual(l),
            variables: {
                zoekItem,
                rij: [...rij],
                n,
                l,
                r,
                'rij[l]': valueAtL,
                'rij[l] = zoekItem': isEqual,
            },
            highlightedLines: [LINE_OFFSET + 9],
            description: `Controleer: rij[l]=${valueAtL} = zoekItem=${zoekItem}?`,
            explanation: isEqual
                ? `We controleren de enige overgebleven kandidaat rij[${l}] = ${valueAtL}. Die is gelijk aan zoekItem = ${zoekItem}, dus we hebben de waarde gevonden.`
                : `We controleren de enige overgebleven kandidaat rij[${l}] = ${valueAtL}. Die verschilt van zoekItem = ${zoekItem}; omdat alle andere posities eerder veilig zijn uitgesloten, komt ${zoekItem} niet in rij voor.`,
        }

        if (isEqual) {
            index = l
            yield {
                visual: makeVisual(l),
                variables: { zoekItem, rij: [...rij], n, l, index },
                highlightedLines: [LINE_OFFSET + 10],
                description: `JA → index ← l = ${l}.`,
                explanation: `Omdat rij[${l}] = ${valueAtL} overeenkomt met zoekItem = ${zoekItem}, slaan we index = ${l} op als resultaat. Door steeds r ← m te kiezen bij gelijkheid is dit gegarandeerd het eerste voorkomen.`,
            }
        } else {
            index = -1
            yield {
                visual: makeVisual(l),
                variables: { zoekItem, rij: [...rij], n, l, index },
                highlightedLines: [LINE_OFFSET + 12],
                description: `NEE → zoekItem komt niet voor → index ← -1.`,
                explanation: `Ook de laatste overgebleven positie rij[${l}] = ${valueAtL} is niet gelijk aan ${zoekItem}. Daarom bestaat ${zoekItem} niet in rij en zetten we index op -1.`,
            }
        }
    }

    // return index
    yield {
        visual: makeVisual(index >= 0 ? index : undefined),
        variables: { zoekItem, rij: [...rij], n, l, r, index },
        highlightedLines: [LINE_OFFSET + 13],
        description: `Geef index terug: ${index}.`,
        explanation:
            index >= 0
                ? `Het algoritme is klaar en geeft index = ${index} terug, de positie waar ${zoekItem} voor het eerst voorkomt in rij.`
                : `Het algoritme is klaar en geeft index = -1 terug om aan te geven dat ${zoekItem} niet in rij aanwezig is.`,
    }
}

export const binarySearchDefinition = defineAlgorithm<Input>({
    id: 'binary-search',
    name: 'Binair Zoeken',
    category: 'search_array',
    visualType: 'array', // gebruikt intern de 'search-array' visual
    defaultInputId: 'classic-found',
    inputs: [
        {
            id: 'classic-found',
            name: 'Gevonden (midden)',
            input: {
                rij: [1, 3, 5, 7, 9, 11, 13],
                zoekItem: 7,
            },
        },
        {
            id: 'left-side',
            name: 'Gevonden (linkerhelft)',
            input: {
                rij: [2, 4, 6, 8, 10, 12],
                zoekItem: 4,
            },
        },
        {
            id: 'not-found',
            name: 'Niet gevonden',
            input: {
                rij: [1, 3, 5, 7, 9],
                zoekItem: 6,
            },
        },
    ],
    pythonCode: pseudoCode,
    run,
})