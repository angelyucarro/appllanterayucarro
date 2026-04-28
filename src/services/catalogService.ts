import * as XLSX from 'xlsx'

// Cache para catálogos
let tireCatalog: { marca: string; diseno: string; tipo: string }[] | null = null
let marcasList: string[] | null = null
let disenosList: string[] | null = null

/**
 * Normaliza un string para comparación: lowercase, sin espacios extra
 */
function normalize(s: string): string {
    return s.trim().toLowerCase()
}

/**
 * Normaliza removiendo TODOS los espacios (para casos como BFGOODRICH vs BF GOODRICH)
 */
function normalizeCompact(s: string): string {
    return s.trim().toLowerCase().replace(/\s+/g, '')
}

/**
 * Busca la mejor coincidencia fuzzy de `input` dentro de `candidates`.
 * Reglas de coincidencia (en orden de prioridad):
 * 1. Exacta (case-insensitive)
 * 2. Sin espacios (BFGOODRICH vs BF GOODRICH)
 * 3. Diferencia de 1-2 caracteres al final (prefijo más largo)
 * 
 * Retorna el valor del catálogo que mejor coincide, o null si no hay match.
 */
export function fuzzyMatchCatalog(input: string, candidates: string[]): string | null {
    if (!input || candidates.length === 0) return null

    const norm = normalize(input)
    const compact = normalizeCompact(input)

    // 1. Coincidencia exacta (case-insensitive)
    const exact = candidates.find(c => normalize(c) === norm)
    if (exact) return exact

    // 2. Coincidencia sin espacios (BFGOODRICH = BF GOODRICH)
    const compactMatch = candidates.find(c => normalizeCompact(c) === compact)
    if (compactMatch) return compactMatch

    // 3. Diferencia de 1-2 chars al final: uno es prefijo del otro
    //    Ej: "R283S Ecopi" vs "R283S Ecopia" (falta 1 letra)
    //    Ej: "BRIDGESTON" vs "BRIDGESTONE" (falta 1 letra)
    let bestMatch: string | null = null
    let bestDiff = Infinity

    for (const candidate of candidates) {
        const normCandidate = normalize(candidate)
        const compactCandidate = normalizeCompact(candidate)

        // Comparar con y sin espacios
        for (const [a, b] of [[norm, normCandidate], [compact, compactCandidate]]) {
            // Verificar si uno es prefijo del otro
            if (a.startsWith(b) || b.startsWith(a)) {
                const diff = Math.abs(a.length - b.length)
                if (diff <= 2 && diff < bestDiff) {
                    bestDiff = diff
                    bestMatch = candidate
                }
            }
        }
    }

    return bestMatch
}

/**
 * Carga el catálogo de llantas desde Movimientos Diarios.xlsx
 * Columnas: I=Marca, J=Diseño, K=TIPO
 */
export async function loadTireCatalog(): Promise<{ marca: string; diseno: string; tipo: string }[]> {
    if (tireCatalog) return tireCatalog

    try {
        const response = await fetch('/Movimientos Diarios.xlsx')
        const arrayBuffer = await response.arrayBuffer()
        const wb = XLSX.read(arrayBuffer, { type: 'array' })

        const ws = wb.Sheets['Opciones']
        if (!ws) {
            console.error('[CatalogService] No se encontró hoja "Opciones"')
            return []
        }

        const data = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1 }) as unknown[][]

        tireCatalog = []
        marcasList = []
        disenosList = []

        // Empezar desde fila 1 (0 es encabezado)
        for (let i = 1; i < data.length; i++) {
            const row = data[i] as unknown[]
            const marca = String(row[8] || '').trim()
            const diseno = String(row[9] || '').trim()
            const tipo = String(row[10] || '').trim()

            if (marca && diseno) {
                tireCatalog.push({ marca, diseno, tipo })

                if (marca && !marcasList.includes(marca)) {
                    marcasList.push(marca)
                }
                if (diseno && !disenosList.includes(diseno)) {
                    disenosList.push(diseno)
                }
            }
        }

        console.log(`[CatalogService] Catálogo cargado: ${tireCatalog.length} combinaciones, ${marcasList.length} marcas, ${disenosList.length} diseños`)
        return tireCatalog
    } catch (error) {
        console.error('[CatalogService] Error cargando catálogo:', error)
        return []
    }
}

/**
 * Obtiene la lista de marcas disponibles
 */
export async function getMarcas(): Promise<string[]> {
    await loadTireCatalog()
    return marcasList || []
}

/**
 * Obtiene la lista de diseños disponibles
 */
export async function getDisenos(): Promise<string[]> {
    await loadTireCatalog()
    return disenosList || []
}

/**
 * Obtiene los diseños disponibles para una marca específica (con fuzzy match)
 */
export async function getDisenosByMarca(marca: string): Promise<string[]> {
    const catalog = await loadTireCatalog()
    const allMarcas = catalog.map(item => item.marca)

    // Usar fuzzy match para encontrar la marca real del catálogo
    const matchedMarca = fuzzyMatchCatalog(marca, allMarcas)
    if (!matchedMarca) return []

    const normalizedMatch = normalize(matchedMarca)
    return catalog
        .filter(item => normalize(item.marca) === normalizedMatch)
        .map(item => item.diseno)
}

/**
 * Busca el TIPO basándose en la combinación de Marca + Diseño (con fuzzy match)
 */
export async function getTipoByMarcaDiseno(marca: string, diseno: string): Promise<string> {
    const catalog = await loadTireCatalog()

    // Fuzzy match para marca
    const allMarcas = catalog.map(item => item.marca)
    const matchedMarca = fuzzyMatchCatalog(marca, allMarcas)
    if (!matchedMarca) return ''

    // Filtrar por marca y hacer fuzzy match en diseño
    const normalizedMatch = normalize(matchedMarca)
    const marcaCatalog = catalog.filter(item => normalize(item.marca) === normalizedMatch)
    const allDisenos = marcaCatalog.map(item => item.diseno)
    const matchedDiseno = fuzzyMatchCatalog(diseno, allDisenos)
    if (!matchedDiseno) return ''

    const match = marcaCatalog.find(item => normalize(item.diseno) === normalize(matchedDiseno))
    return match?.tipo || ''
}

/**
 * Obtiene sugerencias de autocompletado para marcas
 */
export async function getMarcaSuggestions(partial: string, limit = 8): Promise<string[]> {
    const marcas = await getMarcas()
    const normalizedPartial = partial.toLowerCase()

    return marcas
        .filter(m => m.toLowerCase().includes(normalizedPartial))
        .slice(0, limit)
}

/**
 * Obtiene sugerencias de autocompletado para diseños
 */
export async function getDisenoSuggestions(partial: string, marca?: string, limit = 8): Promise<string[]> {
    if (marca) {
        const disenos = await getDisenosByMarca(marca)
        const normalizedPartial = partial.toLowerCase()
        return disenos
            .filter(d => d.toLowerCase().includes(normalizedPartial))
            .slice(0, limit)
    }

    const disenos = await getDisenos()
    const normalizedPartial = partial.toLowerCase()
    return disenos
        .filter(d => d.toLowerCase().includes(normalizedPartial))
        .slice(0, limit)
}
