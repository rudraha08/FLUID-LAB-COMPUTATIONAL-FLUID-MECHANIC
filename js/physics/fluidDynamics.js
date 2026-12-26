
/*
    FLUID LAB
    PHASE 4.3 - FLUID DYNAMICS ENGINE

    Model: Steady, incompressible flow
    Equation: A1V1 = A2V2
*/


// 1. Calculate cross-sectional area of a circular pipe

export function calculatePipeArea(radius) {

    if (!Number.isFinite(radius) || radius <= 0) {
        throw new Error("Pipe radius must be positive.");
    }

    return Math.PI * radius ** 2;
}


// 2. Calculate volumetric flow rate

export function calculateFlowRate(area, velocity) {

    if (!Number.isFinite(area) || area <= 0) {
        throw new Error("Area must be positive.");
    }

    if (!Number.isFinite(velocity) || velocity < 0) {
        throw new Error("Velocity cannot be negative.");
    }

    return area * velocity;
}


// 3. Calculate velocity from flow rate and area

export function calculateVelocity(flowRate, area) {

    if (!Number.isFinite(flowRate) || flowRate < 0) {
        throw new Error("Flow rate cannot be negative.");
    }

    if (!Number.isFinite(area) || area <= 0) {
        throw new Error("Area must be positive.");
    }

    return flowRate / area;
}


// 4. Calculate velocity at a new pipe section

export function calculateContinuityVelocity(
    radius1,
    velocity1,
    radius2
) {

    const area1 = calculatePipeArea(radius1);
    const area2 = calculatePipeArea(radius2);

    const flowRate = calculateFlowRate(
        area1,
        velocity1
    );

    const velocity2 = calculateVelocity(
        flowRate,
        area2
    );

    return {
        area1,
        area2,
        velocity1,
        velocity2,
        flowRate
    };
}


// 5. Analyse multiple sections of a pipe

export function analysePipeSections(
    inletRadius,
    inletVelocity,
    sectionRadii
) {

    const inletArea = calculatePipeArea(inletRadius);

    const flowRate = calculateFlowRate(
        inletArea,
        inletVelocity
    );

    return sectionRadii.map((radius, index) => {

        const area = calculatePipeArea(radius);

        const velocity = calculateVelocity(
            flowRate,
            area
        );

        return {
            section: index + 1,
            radius,
            area,
            velocity,
            flowRate
        };
    });
}
