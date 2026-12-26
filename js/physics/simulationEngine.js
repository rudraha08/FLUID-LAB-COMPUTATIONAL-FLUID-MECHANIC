
/*
    FLUID LAB
    PHASE 4.6 - UNIFIED SIMULATION ENGINE

    Integrates:
    - Continuity equation
    - Reynolds number
    - Flow classification
    - Darcy-Weisbach equation
    - Extended Bernoulli equation

    Model: Steady, incompressible pipe flow
*/


import {
    calculatePipeArea,
    calculateFlowRate,
    calculateVelocity
} from "./fluidDynamics.js";

import {
    calculateReynoldsNumber,
    classifyFlowRegime,
    calculateDarcyFrictionFactor
} from "./viscosity.js";

import {
    calculateBernoulliPressure
} from "./bernoulli.js";


// Main simulation function

export function simulatePipeFlow({

    density,
    dynamicViscosity,

    inletPressure,
    inletVelocity,

    inletRadius,
    outletRadius,

    pipeLength,
    elevationDifference = 0,

    roughness = 0.000045,

    segmentCount = 20,
    gravity = 9.81

}) {

    // Validate simulation inputs

    if (
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(dynamicViscosity) ||
        dynamicViscosity <= 0 ||
        !Number.isFinite(inletPressure) ||
        inletPressure < 0 ||
        !Number.isFinite(inletVelocity) ||
        inletVelocity < 0 ||
        !Number.isFinite(inletRadius) || inletRadius <= 0 ||
        !Number.isFinite(outletRadius) || outletRadius <= 0 ||
        !Number.isFinite(pipeLength) || pipeLength <= 0 ||
        !Number.isFinite(elevationDifference) ||
        !Number.isFinite(roughness) || roughness < 0 ||
        !Number.isInteger(segmentCount) || segmentCount < 2 ||
        !Number.isFinite(gravity) || gravity <= 0
    ) {
        throw new Error("Invalid simulation parameters.");
    }


    // STEP 1: Continuity equation

    const inletArea = calculatePipeArea(inletRadius);

    const outletArea = calculatePipeArea(outletRadius);

    const flowRate = calculateFlowRate(
        inletArea,
        inletVelocity
    );

    const inletReynoldsNumber = calculateReynoldsNumber(
        density,
        inletVelocity,
        2 * inletRadius,
        dynamicViscosity
    );

    const outletVelocity = calculateVelocity(
        flowRate,
        outletArea
    );

    const outletReynoldsNumber = calculateReynoldsNumber(
        density,
        outletVelocity,
        2 * outletRadius,
        dynamicViscosity
    );


    // STEP 2: Divide pipe into smaller segments

    const segmentLength = pipeLength / segmentCount;

    let totalHeadLoss = 0;

    let totalPressureLoss = 0;

    const segments = [];

    const flowRegimes = new Set();


    for (let i = 0; i < segmentCount; i++) {

        const fraction = (i + 0.5) / segmentCount;

        const radius =
            inletRadius +
            fraction * (outletRadius - inletRadius);

        const diameter = 2 * radius;

        const area = calculatePipeArea(radius);

        const velocity = calculateVelocity(
            flowRate,
            area
        );


        // STEP 3: Reynolds number

        const reynoldsNumber = calculateReynoldsNumber(
            density,
            velocity,
            diameter,
            dynamicViscosity
        );

        const regime = classifyFlowRegime(
            reynoldsNumber
        );

        flowRegimes.add(regime);


        // STEP 4: Friction factor

        const frictionResult = reynoldsNumber === 0
            ? { factor: 0, method: "Zero flow" }
            : calculateDarcyFrictionFactor(
                reynoldsNumber,
                roughness / diameter
            );


        // Transitional flow requires a different
        // friction model and is not calculated here.

        if (frictionResult.factor === null) {

            return {
                status: "transitional-flow",
                message:
                    "Transitional flow detected. Reliable friction-loss calculation requires a more suitable model.",
                flowRate,
                outletVelocity,
                segments
            };
        }


        // STEP 5: Darcy-Weisbach head loss

        const segmentHeadLoss =
            frictionResult.factor *
            (segmentLength / diameter) *
            (velocity ** 2 / (2 * gravity));


        const segmentPressureLoss =
            density * gravity * segmentHeadLoss;

        const position =
            (i + 0.5) * segmentLength;

        const cumulativeHeadLoss =
            totalHeadLoss + 0.5 * segmentHeadLoss;

        const cumulativePressureLoss =
            density * gravity * cumulativeHeadLoss;

        const elevationAtPosition =
            elevationDifference * position / pipeLength;

        const segmentPressure = calculateBernoulliPressure({
            pressure1: inletPressure,
            density,
            velocity1: inletVelocity,
            velocity2: velocity,
            elevation1: 0,
            elevation2: elevationAtPosition,
            gravity,
            headLoss: cumulativeHeadLoss
        });


        totalHeadLoss += segmentHeadLoss;

        totalPressureLoss += segmentPressureLoss;


        segments.push({

            segment: i + 1,
            position,
            radius,
            diameter,
            velocity,
            reynoldsNumber,
            regime,
            frictionFactor: frictionResult.factor,
            headLoss: segmentHeadLoss,
            pressureLoss: segmentPressureLoss,
            cumulativeHeadLoss,
            cumulativePressureLoss,
            pressure: segmentPressure

        });

    }


    // STEP 6: Extended Bernoulli equation

    const outletPressure = calculateBernoulliPressure({

        pressure1: inletPressure,
        density,

        velocity1: inletVelocity,
        velocity2: outletVelocity,

        elevation1: 0,
        elevation2: elevationDifference,

        gravity,
        headLoss: totalHeadLoss

    });


    // STEP 7: Return unified results

    return {

        status: "success",

        fluid: {
            density,
            dynamicViscosity
        },

        flow: {
            flowRate,
            inletVelocity,
            outletVelocity,
            inletReynoldsNumber,
            outletReynoldsNumber
        },

        geometry: {
            inletArea,
            outletArea,
            inletRadius,
            outletRadius,
            pipeLength,
            elevationDifference
        },

        pressure: {
            inletPressure,
            outletPressure,
            pressureLoss: totalPressureLoss
        },

        energy: {
            headLoss: totalHeadLoss
        },

        flowAnalysis: {
            regimes: [...flowRegimes],
            overallRegime:
                flowRegimes.size === 1
                    ? [...flowRegimes][0]
                    : "Mixed"
        },

        segments

    };

}
