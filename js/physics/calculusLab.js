/*
    FLUID LAB
    PHASE 4.8 - CALCULUS LABORATORY ENGINE

    Educational pressure field:
    P(x,y,z,t) = P0 + gx*x + gy*y - rho*g*z + kt*t

    The horizontal gradients and time rate are user-controlled
    educational terms. The vertical term follows hydrostatic theory.
*/


function validatePressureParameters({
    surfacePressure,
    density,
    gravity,
    xGradient,
    yGradient,
    timeRate,
    x,
    y,
    z,
    t
}) {

    const values = [
        surfacePressure,
        density,
        gravity,
        xGradient,
        yGradient,
        timeRate,
        x,
        y,
        z,
        t
    ];

    if (
        values.some(value =>
            !Number.isFinite(value)
        ) ||
        surfacePressure < 0 ||
        density <= 0 ||
        gravity <= 0
    ) {
        throw new Error(
            "Invalid pressure-field parameters."
        );
    }
}


export function calculatePressure({
    surfacePressure,
    density,
    gravity,
    xGradient,
    yGradient,
    timeRate,
    x,
    y,
    z,
    t
}) {

    validatePressureParameters({
        surfacePressure,
        density,
        gravity,
        xGradient,
        yGradient,
        timeRate,
        x,
        y,
        z,
        t
    });

    return (
        surfacePressure +
        xGradient * x +
        yGradient * y -
        density * gravity * z +
        timeRate * t
    );
}


export function calculateAnalyticalPressureDerivatives({
    density,
    gravity,
    xGradient,
    yGradient,
    timeRate
}) {

    validatePressureParameters({
        surfacePressure: 0,
        density,
        gravity,
        xGradient,
        yGradient,
        timeRate,
        x: 0,
        y: 0,
        z: 0,
        t: 0
    });

    return {
        dPdx: xGradient,
        dPdy: yGradient,
        dPdz: -density * gravity,
        dPdt: timeRate
    };
}


export function calculatePressureGradient({
    density,
    gravity,
    xGradient,
    yGradient,
    timeRate
}) {

    const derivatives =
        calculateAnalyticalPressureDerivatives({
            density,
            gravity,
            xGradient,
            yGradient,
            timeRate
        });

    const magnitude =
        Math.sqrt(
            derivatives.dPdx ** 2 +
            derivatives.dPdy ** 2 +
            derivatives.dPdz ** 2
        );

    return {
        ...derivatives,
        magnitude,
        direction: {
            x:
                magnitude > 0
                    ? derivatives.dPdx / magnitude
                    : 0,
            y:
                magnitude > 0
                    ? derivatives.dPdy / magnitude
                    : 0,
            z:
                magnitude > 0
                    ? derivatives.dPdz / magnitude
                    : 0
        }
    };
}


function centralDifference(
    pressureParameters,
    variable,
    step
) {

    const plus = {
        ...pressureParameters,
        [variable]:
            pressureParameters[variable] + step
    };

    const minus = {
        ...pressureParameters,
        [variable]:
            pressureParameters[variable] - step
    };

    return (
        (
            calculatePressure(plus) -
            calculatePressure(minus)
        ) /
        (2 * step)
    );
}


export function calculateNumericalPressureDerivatives({
    pressureParameters,
    spatialStep,
    timeStep
}) {

    if (
        !Number.isFinite(spatialStep) ||
        spatialStep <= 0 ||
        !Number.isFinite(timeStep) ||
        timeStep <= 0
    ) {
        throw new Error(
            "Finite-difference steps must be positive."
        );
    }

    return {
        dPdx: centralDifference(
            pressureParameters,
            "x",
            spatialStep
        ),
        dPdy: centralDifference(
            pressureParameters,
            "y",
            spatialStep
        ),
        dPdz: centralDifference(
            pressureParameters,
            "z",
            spatialStep
        ),
        dPdt: centralDifference(
            pressureParameters,
            "t",
            timeStep
        )
    };
}


export function comparePressureDerivatives({
    pressureParameters,
    spatialStep,
    timeStep
}) {

    const analytical =
        calculateAnalyticalPressureDerivatives(
            pressureParameters
        );

    const numerical =
        calculateNumericalPressureDerivatives({
            pressureParameters,
            spatialStep,
            timeStep
        });

    const variables = [
        "dPdx",
        "dPdy",
        "dPdz",
        "dPdt"
    ];

    const comparison = {};

    for (const variable of variables) {

        const absoluteError =
            Math.abs(
                numerical[variable] -
                analytical[variable]
            );

        comparison[variable] = {
            analytical:
                analytical[variable],
            numerical:
                numerical[variable],
            absoluteError
        };
    }

    return comparison;
}
