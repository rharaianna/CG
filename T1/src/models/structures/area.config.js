// proporções da area pq eu fiz tudo errado ai tem q gambiarrar
export const AREA_CONFIG = {
    FLOOR_RATIO: 1.1,  
    OUTER: 2,
    INNER: 1.5,
    ROAD_OUTER: 1.65,
    ROAD_INNER: 1.6,
}

export function getRoadInnerZ(castleDepth) {
    return castleDepth * AREA_CONFIG.FLOOR_RATIO * AREA_CONFIG.ROAD_INNER
}