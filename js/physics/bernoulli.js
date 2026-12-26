
/*
    FLUID LAB
    PHASE 4.4 - BERNOULLI EQUATION ENGINE

    Model assumptions:
    - Steady flow
    - Incompressible fluid
    - Inviscid flow
    - Along a streamline
*/


// Calculate dynamic pressure

export function calculateDynamicPressure(
    density,
    velocity
) {
    if (
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(velocity)
    ) {
        throw new Error("Invalid physical parameters.");
    }

    return 0.5 * density * velocity ** 2;
}


// Calculate hydrostatic pressure contribution

export function calculateHydrostaticTerm(
    density,
    gravity,
    elevation
) {
    if (
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(gravity) || gravity < 0 ||
        !Number.isFinite(elevation)
    ) {
        throw new Error("Invalid physical parameters.");
    }

    return density * gravity * elevation;
}


// Calculate total mechanical pressure

export function calculateTotalPressure(
    pressure,
    density,
    velocity,
    gravity,
    elevation
) {
    return (
        pressure +
        calculateDynamicPressure(density, velocity) +
        calculateHydrostaticTerm(density, gravity, elevation)
    );
}


// Calculate pressure at section 2 using Bernoulli's equation

export function calculateBernoulliPressure({
    pressure1,
    density,
    velocity1,
    velocity2,
    elevation1 = 0,
    elevation2 = 0,
    gravity = 9.81,
    headLoss = 0
}) {

    if (
        !Number.isFinite(pressure1) || pressure1 < 0 ||
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(velocity1) ||
        !Number.isFinite(velocity2) ||
        !Number.isFinite(elevation1) ||
        !Number.isFinite(elevation2) ||
        !Number.isFinite(gravity) || gravity < 0 ||
        !Number.isFinite(headLoss) || headLoss < 0
    ) {
        throw new Error("Invalid Bernoulli parameters.");
    }

    const pressure2 =
        pressure1 +
        0.5 * density * (velocity1 ** 2 - velocity2 ** 2) +
        density * gravity * (elevation1 - elevation2) -
        density * gravity * headLoss;

    if (pressure2 < 0) {
        throw new Error(
            "Calculated pressure is negative. Check the model inputs and assumptions."
        );
    }

    return pressure2;
}


// Calculate energy conservation error

export function calculateEnergyError({
    pressure1,
    pressure2,
    density,
    velocity1,
    velocity2,
    elevation1 = 0,
    elevation2 = 0,
    gravity = 9.81,
    headLoss = 0
}) {

    const total1 = calculateTotalPressure(
        pressure1,
        density,
        velocity1,
        gravity,
        elevation1
    );

    const total2 = calculateTotalPressure(
        pressure2,
        density,
        velocity2,
        gravity,
        elevation2
    );

    return total1 - total2 - density * gravity * headLoss;
}
