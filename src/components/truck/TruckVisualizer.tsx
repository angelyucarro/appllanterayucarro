import { TirePosition } from './TirePosition'

interface TruckVisualizerProps {
    onTireClick: (position: string) => void
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tireData?: Record<string, any>
    selectedPosition?: string | null
}

/**
 * Visualizador de Llantas basado en el diagrama "Llantas Full Final.jpg"
 * 
 * Vista desde arriba, frente del camión a la IZQUIERDA.
 * 
 * Disposición de ejes duales (llantas apiladas):
 * - Fila SUPERIOR: externa arriba, interna abajo (ej: 6 sobre 5)
 * - Fila INFERIOR: interna arriba, externa abajo (ej: 4 sobre 3)
 * 
 * TRACTOR (1-10):
 *   - Eje direccional: 2 (arriba), 1 (abajo)
 *   - Eje tracción 1: Superior 6/5 | Inferior 4/3
 *   - Eje tracción 2: Superior 10/9 | Inferior 8/7
 * 
 * TONEL #1 (11-18 + ref 35):
 *   - Eje 1: Superior 14/13 | Inferior 12/11
 *   - Eje 2: Superior 18/17 | Inferior 16/15
 * 
 * DOLLY (19-26):
 *   - Eje 1: Superior 22/21 | Inferior 20/19
 *   - Eje 2: Superior 26/25 | Inferior 24/23
 * 
 * TONEL #2 (27-34 + ref 36):
 *   - Eje 1: Superior 30/29 | Inferior 28/27
 *   - Eje 2: Superior 34/33 | Inferior 32/31
 */
export function TruckVisualizer({ onTireClick, tireData = {}, selectedPosition }: TruckVisualizerProps) {
    const renderTire = (pos: string, isSpare = false) => {
        const data = tireData[pos]
        const isSelected = selectedPosition === pos
        return (
            <TirePosition
                key={pos}
                position={pos}
                status={data?.status || 'empty'}
                depth={data?.depth}
                onClick={() => onTireClick(pos)}
                isSpare={isSpare}
                isSelected={isSelected}
            />
        )
    }

    /**
     * Renderiza un eje dual con llantas apiladas:
     * - Fila superior: externa (topExt) arriba de interna (topInt)
     * - Fila inferior: interna (botInt) arriba de externa (botExt)
     */
    const renderDualAxle = (
        topExt: string, topInt: string,
        botInt: string, botExt: string
    ) => (
        <div className="flex flex-col items-center gap-2 px-2">
            {/* Lado superior: externa encima de interna */}
            <div className="flex flex-col items-center gap-0.5">
                {renderTire(topExt)}
                {renderTire(topInt)}
            </div>
            {/* Eje central */}
            <div className="w-12 h-2 bg-gray-400 rounded-full" />
            {/* Lado inferior: interna encima de externa */}
            <div className="flex flex-col items-center gap-0.5">
                {renderTire(botInt)}
                {renderTire(botExt)}
            </div>
        </div>
    )

    // Renderiza eje direccional (una sola llanta por lado)
    const renderSingleAxle = (top: string, bottom: string) => (
        <div className="flex flex-col items-center gap-2 px-2">
            <div className="flex flex-col items-center">{renderTire(top)}</div>
            <div className="w-12 h-8 bg-blue-200/50 rounded-lg flex items-center justify-center">
                <span className="text-[8px] text-blue-600">DIR</span>
            </div>
            <div className="flex flex-col items-center">{renderTire(bottom)}</div>
        </div>
    )

    return (
        <div className="w-full overflow-x-auto">
            <div className="flex flex-nowrap gap-4 p-4 min-w-[950px] items-center">

                {/* ========== TRACTOR (10 llantas: 1-10) ========== */}
                <div className="flex flex-col items-center bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <h3 className="text-xs font-bold text-blue-800 mb-2">TRACTOR</h3>
                    <div className="flex gap-2 items-center">
                        {/* Eje Direccional: 2 (arriba), 1 (abajo) */}
                        {renderSingleAxle('2', '1')}

                        {/* Eje Tracción 1: Superior 6/5 | Inferior 4/3 */}
                        {renderDualAxle('6', '5', '4', '3')}

                        {/* Eje Tracción 2: Superior 10/9 | Inferior 8/7 */}
                        {renderDualAxle('10', '9', '8', '7')}
                    </div>
                </div>

                {/* ========== TONEL #1 (8 llantas: 11-18 + refacción 35) ========== */}
                <div className="flex flex-col items-center bg-green-50 p-3 rounded-lg border border-green-200 relative">
                    <h3 className="text-xs font-bold text-green-800 mb-2">TONEL #1</h3>
                    <div className="flex gap-2 items-center">
                        {/* Eje 1: Superior 14/13 | Inferior 12/11 */}
                        {renderDualAxle('14', '13', '12', '11')}

                        {/* Eje 2: Superior 18/17 | Inferior 16/15 */}
                        {renderDualAxle('18', '17', '16', '15')}
                    </div>
                    {/* Refacción 35 */}
                    <div className="absolute -top-2 right-2">
                        {renderTire('35', true)}
                    </div>
                </div>

                {/* ========== DOLLY (8 llantas: 19-26) ========== */}
                <div className="flex flex-col items-center bg-gray-100 p-3 rounded-lg border border-gray-300">
                    <h3 className="text-xs font-bold text-gray-800 mb-2">DOLLY</h3>
                    <div className="flex gap-2 items-center">
                        {/* Eje 1: Superior 22/21 | Inferior 20/19 */}
                        {renderDualAxle('22', '21', '20', '19')}

                        {/* Eje 2: Superior 26/25 | Inferior 24/23 */}
                        {renderDualAxle('26', '25', '24', '23')}
                    </div>
                </div>

                {/* ========== TONEL #2 (8 llantas: 27-34 + refacción 36) ========== */}
                <div className="flex flex-col items-center bg-green-50 p-3 rounded-lg border border-green-200 relative">
                    <h3 className="text-xs font-bold text-green-800 mb-2">TONEL #2</h3>
                    <div className="flex gap-2 items-center">
                        {/* Eje 1: Superior 30/29 | Inferior 28/27 */}
                        {renderDualAxle('30', '29', '28', '27')}

                        {/* Eje 2: Superior 34/33 | Inferior 32/31 */}
                        {renderDualAxle('34', '33', '32', '31')}
                    </div>
                    {/* Refacción 36 */}
                    <div className="absolute -top-2 right-2">
                        {renderTire('36', true)}
                    </div>
                </div>

            </div>

            {/* Leyenda */}
            <div className="text-xs text-gray-500 text-center mt-2">
                ← Frente del camión | Vista desde arriba | Externas: impares (3,7,11...) | Internas: pares (4,8,12...)
            </div>
        </div>
    )
}
