
/*
    FLUID LAB
    PHASE 4.5 - VISCOSITY ENGINE

    Models:
    - Reynolds number
    - Flow regime classification
    - Darcy friction factor
    - Darcy-Weisbach pressure loss

    Assumption: Circular pipe, steady flow.
*/


// 1. Calculate kinematic viscosity

export function calculateKinematicViscosity(
    dynamicViscosity,
    density
) {
    if (
        !Number.isFinite(dynamicViscosity) ||
        dynamicViscosity <= 0 ||
        !Number.isFinite(density) ||
        density <= 0
    ) {
        throw new Error("Invalid viscosity or density.");
    }

    return dynamicViscosity / density;
}


// 2. Calculate Reynolds number

export function calculateReynoldsNumber(
    density,
    velocity,
    diameter,
    dynamicViscosity
) {
    if (
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(velocity) || velocity < 0 ||
        !Number.isFinite(diameter) || diameter <= 0 ||
        !Number.isFinite(dynamicViscosity) ||
        dynamicViscosity <= 0
    ) {
        throw new Error("Invalid Reynolds number parameters.");
    }

    return (
        density * velocity * diameter /
        dynamicViscosity
    );
}


// 3. Classify flow regime

export function classifyFlowRegime(reynoldsNumber) {

    if (
        !Number.isFinite(reynoldsNumber) ||
        reynoldsNumber < 0
    ) {
        throw new Error("Invalid Reynolds number.");
    }

    if (reynoldsNumber < 2300) {
        return "Laminar";
    }

    if (reynoldsNumber <= 4000) {
        return "Transitional";
    }

    return "Turbulent";
}


// 4. Calculate Darcy friction factor

export function calculateDarcyFrictionFactor(
    reynoldsNumber,
    relativeRoughness = 0
) {
    if (
        !Number.isFinite(reynoldsNumber) ||
        reynoldsNumber <= 0 ||
        !Number.isFinite(relativeRoughness) ||
        relativeRoughness < 0
    ) {
        throw new Error("Invalid friction factor parameters.");
    }

    // Laminar flow: exact theoretical relationship

    if (reynoldsNumber < 2300) {

        return {
            factor: 64 / reynoldsNumber,
            method: "Laminar: 64/Re"
        };
    }

    // Transitional flow: no single reliable
    // universal friction-factor correlation.

    if (reynoldsNumber <= 4000) {

        return {
            factor: null,
            method: "Transitional: requires further analysis"
        };
    }

    // Turbulent flow: Swamee-Jain approximation

    const factor = 0.25 / (
        Math.log10(
            relativeRoughness / 3.7 +
            5.74 / Math.pow(reynoldsNumber, 0.9)
        ) ** 2
    );

    return {
        factor,
        method: "Turbulent: Swamee-Jain"
    };
}


// 5. Calculate Darcy-Weisbach pressure loss

export function calculatePressureLoss(
    frictionFactor,
    pipeLength,
    diameter,
    density,
    velocity
) {
    if (
        !Number.isFinite(frictionFactor) ||
        frictionFactor < 0 ||
        !Number.isFinite(pipeLength) ||
        pipeLength < 0 ||
        !Number.isFinite(diameter) ||
        diameter <= 0 ||
        !Number.isFinite(density) ||
        density <= 0 ||
        !Number.isFinite(velocity) ||
        velocity < 0
    ) {
        throw new Error("Invalid pressure loss parameters.");
    }

    return (
        frictionFactor *
        (pipeLength / diameter) *
        (density * velocity ** 2 / 2)
    );
}


// 6. Calculate head loss

export function calculateHeadLoss(
    frictionFactor,
    pipeLength,
    diameter,
    velocity,
    gravity = 9.81
) {
    if (
        !Number.isFinite(frictionFactor) ||
        frictionFactor < 0 ||
        !Number.isFinite(pipeLength) ||
        pipeLength < 0 ||
        !Number.isFinite(diameter) ||
        diameter <= 0 ||
        !Number.isFinite(velocity) ||
        velocity < 0 ||
        !Number.isFinite(gravity) ||
        gravity <= 0
    ) {
        throw new Error("Invalid head loss parameters.");
    }

    return (
        frictionFactor *
        (pipeLength / diameter) *
        (velocity ** 2 / (2 * gravity))
    );
}
