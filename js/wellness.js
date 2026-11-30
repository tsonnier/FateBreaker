export function processWellness(life, dailySchedule) {
    const targetWellness = calculateTargetWellness(
        dailySchedule
    );

    const currentWellness = life.vitalStats.wellBeing;
    const adjustmentRate = 0.10;

    life.vitalStats.wellBeing +=
        (targetWellness - currentWellness) * adjustmentRate;

    life.vitalStats.wellBeing = Math.max(
        0,
        Math.min(100, life.vitalStats.wellBeing)
    );
}

export function getWellnessModifier(life) {
    return 0.5 + life.vitalStats.wellBeing / 100;
}

export function calculateTargetWellness(dailySchedule) {
    const sleepEffect = Math.min(
        dailySchedule["sleep"] / 8,
        1
    );

    const leisureEffect = 1 - Math.exp(
        -dailySchedule["leisure"] / 4
    );

    return 100 * (
        sleepEffect * 0.75 +
        leisureEffect * 0.25
    );
}