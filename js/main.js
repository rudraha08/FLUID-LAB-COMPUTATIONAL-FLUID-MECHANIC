import {
    simulatePipeFlow
} from "./physics/simulationEngine.js";
import {
    calculateKinematicViscosity,
    calculateReynoldsNumber,
    classifyFlowRegime,
    calculateDarcyFrictionFactor,
    calculatePressureLoss,
    calculateHeadLoss
} from "./physics/viscosity.js";
import {
    calculateDynamicPressure,
    calculateTotalPressure,
    calculateBernoulliPressure,
    calculateEnergyError
} from "./physics/bernoulli.js";
import {
    calculatePipeArea,
    calculateFlowRate,
    calculateVelocity,
    calculateContinuityVelocity,
    analysePipeSections
} from "./physics/fluidDynamics.js";
import {
    generatePressureField,
    calculatePressureDerivatives,
    calculateGaugePressure,
    calculateAbsolutePressure,
    calculatePressureGradient,
    convertPressure
} from "./physics/hydrostatics.js";
import {
    calculatePressure,
    calculateAnalyticalPressureDerivatives,
    calculatePressureGradient as calculateCalculusPressureGradient,
    comparePressureDerivatives
} from "./physics/calculusLab.js";
import {
    solveCfdDemonstration,
    extractStreamlineSegments
} from "./physics/cfdLab.js";
const navigationButtons = document.querySelectorAll(".nav-item");
const simulationCards = document.querySelectorAll(".sim-card");
const pages = document.querySelectorAll(".page");

function openPage(pageId) {

    // Hide all pages
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // Remove active state from navigation
    navigationButtons.forEach(button => {
        button.classList.remove("active");
    });

    // Display selected page
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    // Highlight corresponding navigation button
    const selectedButton = document.querySelector(
        `.nav-item[data-page="${pageId}"]`
    );

    if (selectedButton) {
        selectedButton.classList.add("active");
    }
}

// Sidebar navigation
navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        openPage(button.dataset.page);
    });
});

// Dashboard simulation cards
simulationCards.forEach(card => {
    card.addEventListener("click", () => {
        openPage(card.dataset.open);
    });
});

console.log("Fluid Lab interface initialized.");

// =====================================
// FLUID LAB - HYDROSTATICS TESTS
// =====================================

const density = 1000;
const gravity = 9.81;
const depth = 5;
const atmosphericPressure = 101325;

// Test 1: Gauge pressure
const gaugePressure = calculateGaugePressure(
    density,
    gravity,
    depth
);

console.log("Gauge Pressure:", gaugePressure, "Pa");

// Test 2: Absolute pressure
const absolutePressure = calculateAbsolutePressure(
    atmosphericPressure,
    density,
    gravity,
    depth
);

console.log("Absolute Pressure:", absolutePressure, "Pa");

// Test 3: Pressure gradient
const gradient = calculatePressureGradient(
    density,
    gravity
);

console.log("Pressure Gradient:", gradient);

// Test 4: Unit conversion
const converted = convertPressure(gaugePressure);

console.log("Pressure in different units:", converted);

// Validate expected results
console.assert(
    Math.abs(gaugePressure - 49050) < 0.000001,
    "Gauge pressure validation failed"
);

console.assert(
    Math.abs(absolutePressure - 150375) < 0.000001,
    "Absolute pressure validation failed"
);

console.assert(
    gradient.z === -9810,
    "Pressure gradient validation failed"
);

console.assert(
    calculateGaugePressure(density, gravity, 0) === 0,
    "Surface pressure validation failed"
);

console.log("Hydrostatics validation completed.");

// =====================================
// PHASE 4.2 - PRESSURE FIELD TEST
// =====================================

const fluidDomain = generatePressureField({

    width: 4,
    depth: 5,

    density: 1000,
    gravity: 9.81,

    surfacePressure: 101325,

    nx: 21,
    nz: 26

});


// Calculate partial derivatives

const pressureDerivatives =
    calculatePressureDerivatives(fluidDomain);


// Inspect pressure at selected grid points

console.log(
    "Pressure at surface:",
    fluidDomain.pressure[0][0],
    "Pa"
);

console.log(
    "Pressure at bottom:",
    fluidDomain.pressure[25][0],
    "Pa"
);


// Inspect partial derivatives

console.log(
    "Horizontal derivative:",
    pressureDerivatives.dPdx[12][10],
    "Pa/m"
);

console.log(
    "Vertical derivative:",
    pressureDerivatives.dPdz[12][10],
    "Pa/m"
);

console.log(
    "Gradient magnitude:",
    pressureDerivatives.gradientMagnitude[12][10],
    "Pa/m"
);


// Validate numerical results

console.assert(
    Math.abs(
        fluidDomain.pressure[0][0] - 101325
    ) < 0.001,
    "Surface pressure validation failed"
);

console.assert(
    Math.abs(
        fluidDomain.pressure[25][0] - 150375
    ) < 0.001,
    "Bottom pressure validation failed"
);

console.assert(
    Math.abs(
        pressureDerivatives.dPdx[12][10]
    ) < 0.001,
    "Horizontal derivative validation failed"
);

console.assert(
    Math.abs(
        pressureDerivatives.dPdz[12][10] + 9810
    ) < 0.001,
    "Vertical derivative validation failed"
);

console.log("Phase 4.2 validation completed.");

// =====================================
// PHASE 4.3 - CONTINUITY TESTS
// =====================================

// Initial pipe configuration

const inletRadius = 0.10;
const inletVelocity = 2.0;
const outletRadius = 0.05;


// Calculate two-section continuity

const continuityResult = calculateContinuityVelocity(
    inletRadius,
    inletVelocity,
    outletRadius
);

console.log("CONTINUITY EQUATION RESULTS");

console.log("Inlet area:", continuityResult.area1, "m²");

console.log("Outlet area:", continuityResult.area2, "m²");

console.log("Inlet velocity:", continuityResult.velocity1, "m/s");

console.log("Outlet velocity:", continuityResult.velocity2, "m/s");

console.log("Flow rate:", continuityResult.flowRate, "m³/s");


// Analyse multiple pipe sections

const pipeAnalysis = analysePipeSections(
    0.10,
    2.0,
    [0.10, 0.08, 0.06, 0.05]
);

console.table(pipeAnalysis);


// Validation

console.assert(
    Math.abs(continuityResult.velocity2 - 8) < 0.000001,
    "Outlet velocity validation failed"
);

console.assert(
    Math.abs(
        continuityResult.area1 * continuityResult.velocity1 -
        continuityResult.area2 * continuityResult.velocity2
    ) < 0.000001,
    "Continuity equation validation failed"
);

console.assert(
    Math.abs(
        calculateFlowRate(
            continuityResult.area1,
            continuityResult.velocity1
        ) - continuityResult.flowRate
    ) < 0.000001,
    "Flow rate validation failed"
);

console.log("Phase 4.3 validation completed.");

// =====================================
// PHASE 4.4 - BERNOULLI VALIDATION
// =====================================

const bernoulliInput = {

    pressure1: 200000,
    density: 1000,

    velocity1: 2,
    velocity2: 8,

    elevation1: 0,
    elevation2: 0,

    gravity: 9.81
};


// Calculate outlet pressure

const pressure2 = calculateBernoulliPressure(
    bernoulliInput
);

console.log("BERNOULLI EQUATION RESULTS");

console.log("Inlet pressure:", bernoulliInput.pressure1, "Pa");

console.log("Outlet pressure:", pressure2, "Pa");

console.log(
    "Inlet dynamic pressure:",
    calculateDynamicPressure(1000, 2),
    "Pa"
);

console.log(
    "Outlet dynamic pressure:",
    calculateDynamicPressure(1000, 8),
    "Pa"
);


// Validate energy conservation

const energyError = calculateEnergyError({
    ...bernoulliInput,
    pressure2
});

console.log("Energy conservation error:", energyError, "Pa");


// Assertions

console.assert(
    Math.abs(pressure2 - 170000) < 0.000001,
    "Bernoulli pressure validation failed"
);

console.assert(
    Math.abs(energyError) < 0.000001,
    "Energy conservation validation failed"
);

console.log("Phase 4.4 validation completed.");

// =====================================
// PHASE 4.5 - VISCOSITY VALIDATION
// =====================================

// Water flowing through a circular pipe

const fluidProperties = {
    density: 1000,
    dynamicViscosity: 0.001,
    velocity: 0.02,
    diameter: 0.05
};


// Calculate kinematic viscosity

const kinematicViscosity =
    calculateKinematicViscosity(
        fluidProperties.dynamicViscosity,
        fluidProperties.density
    );


// Calculate Reynolds number

const reynoldsNumber = calculateReynoldsNumber(
    fluidProperties.density,
    fluidProperties.velocity,
    fluidProperties.diameter,
    fluidProperties.dynamicViscosity
);


// Classify flow

const flowRegime = classifyFlowRegime(
    reynoldsNumber
);


// Calculate friction factor

const frictionResult = calculateDarcyFrictionFactor(
    reynoldsNumber
);


// Calculate pressure and head loss

const pipeLength = 10;

const pressureLoss = calculatePressureLoss(
    frictionResult.factor,
    pipeLength,
    fluidProperties.diameter,
    fluidProperties.density,
    fluidProperties.velocity
);

const headLoss = calculateHeadLoss(
    frictionResult.factor,
    pipeLength,
    fluidProperties.diameter,
    fluidProperties.velocity
);


// Display results

console.log("VISCOSITY ENGINE RESULTS");

console.log("Kinematic viscosity:", kinematicViscosity, "m²/s");

console.log("Reynolds number:", reynoldsNumber);

console.log("Flow regime:", flowRegime);

console.log("Darcy friction factor:", frictionResult);

console.log("Pressure loss:", pressureLoss, "Pa");

console.log("Head loss:", headLoss, "m");


// Additional turbulent flow test

const turbulentRe = calculateReynoldsNumber(
    1000,
    2,
    0.05,
    0.001
);

const turbulentFriction = calculateDarcyFrictionFactor(
    turbulentRe,
    0.0002
);

console.log("Turbulent Reynolds number:", turbulentRe);

console.log("Turbulent friction factor:", turbulentFriction);


// Validation

console.assert(
    Math.abs(kinematicViscosity - 0.000001) < 1e-12,
    "Kinematic viscosity validation failed"
);

console.assert(
    Math.abs(reynoldsNumber - 1000) < 0.000001,
    "Reynolds number validation failed"
);

console.assert(
    flowRegime === "Laminar",
    "Flow classification failed"
);

console.assert(
    Math.abs(frictionResult.factor - 0.064) < 0.000001,
    "Laminar friction factor validation failed"
);

console.assert(
    Math.abs(pressureLoss - 2.56) < 0.000001,
    "Pressure loss validation failed"
);

console.assert(
    turbulentRe === 100000 &&
    turbulentFriction.factor > 0 &&
    turbulentFriction.factor < 0.1,
    "Turbulent flow validation failed"
);

console.log("Phase 4.5 validation completed.");

// =====================================
// PHASE 4.6 - UNIFIED SIMULATION TEST
// =====================================

const simulationInput = {

    density: 1000,
    dynamicViscosity: 0.001,

    inletPressure: 200000,
    inletVelocity: 2,

    inletRadius: 0.10,
    outletRadius: 0.05,

    pipeLength: 10,

    elevationDifference: 0,

    roughness: 0.000045,

    segmentCount: 20,
    gravity: 9.81

};


// Run the integrated simulation

const simulationResults = simulatePipeFlow(
    simulationInput
);

console.log("UNIFIED FLUID SIMULATION");

console.log("Simulation status:", simulationResults.status);

console.log("Flow rate:", simulationResults.flow.flowRate);

console.log("Inlet velocity:", simulationResults.flow.inletVelocity);

console.log("Outlet velocity:", simulationResults.flow.outletVelocity);

console.log("Inlet pressure:", simulationResults.pressure.inletPressure);

console.log("Outlet pressure:", simulationResults.pressure.outletPressure);

console.log("Total pressure loss:", simulationResults.pressure.pressureLoss);

console.log("Total head loss:", simulationResults.energy.headLoss);

console.log("Flow regime:", simulationResults.flowAnalysis);

console.table(simulationResults.segments);


// Validate integration

console.assert(
    simulationResults.status === "success",
    "Simulation failed"
);

console.assert(
    Math.abs(
        simulationResults.flow.outletVelocity - 8
    ) < 0.000001,
    "Continuity integration failed"
);

console.assert(
    simulationResults.segments.length === 20,
    "Pipe segmentation failed"
);

console.assert(
    simulationResults.energy.headLoss >= 0,
    "Head loss validation failed"
);

console.assert(
    Math.abs(
        simulationResults.pressure.inletPressure -
        simulationResults.pressure.outletPressure -
        (
            0.5 * 1000 *
            (8 ** 2 - 2 ** 2) +
            simulationResults.pressure.pressureLoss
        )
    ) < 0.000001,
    "Extended Bernoulli validation failed"
);

console.log("Phase 4.6 validation completed.");


// =====================================
// PHASE 4.7.0 - HYDROSTATIC LABORATORY
// =====================================

const hydroPage =
    document.getElementById("hydrostatics");

if (hydroPage) {

    const hydroInputs =
        hydroPage.querySelectorAll(
            "[data-hydro-param]"
        );

    const hydroParameterNames = [
        ...new Set(
            [...hydroInputs].map(
                input => input.dataset.hydroParam
            )
        )
    ];


    function getHydroInput(parameterName, inputType) {

        return hydroPage.querySelector(
            `input[type="${inputType}"]` +
            `[data-hydro-param="${parameterName}"]`
        );
    }


    function getHydroParameters() {

        const parameters = {};

        for (const parameterName of hydroParameterNames) {

            const numberInput =
                getHydroInput(parameterName, "number");

            if (
                numberInput.value === "" ||
                !numberInput.checkValidity()
            ) {
                throw new Error(
                    `Enter a valid value for ${parameterName}.`
                );
            }

            const value =
                Number(numberInput.value);

            if (!Number.isFinite(value)) {
                throw new Error(
                    `Enter a finite value for ${parameterName}.`
                );
            }

            parameters[parameterName] = value;
        }

        if (
            parameters.pointDepth >
            parameters.depth
        ) {
            throw new Error(
                "Point depth cannot exceed fluid depth."
            );
        }

        return parameters;
    }


    function formatHydroNumber(
        value,
        maximumFractionDigits = 3
    ) {

        return new Intl.NumberFormat("en-US", {
            maximumFractionDigits
        }).format(value);
    }


    function hydroPressureColor(
        value,
        minimum,
        maximum
    ) {

        const range =
            maximum - minimum;

        const normalized =
            range > 0
                ? (value - minimum) / range
                : 0.5;

        const lightness =
            24 + normalized * 43;

        return `hsl(210, 85%, ${lightness}%)`;
    }


    function showHydroStatus(type, message) {

        const status =
            hydroPage.querySelector(
                "#hydroStatus"
            );

        status.className =
            `simulation-status ${type}`;

        status.textContent = message;
    }


    function updateHydroField(
        field,
        parameters
    ) {

        const pressureGrid =
            hydroPage.querySelector(
                "#hydroPressureGrid"
            );

        const axes =
            hydroPage.querySelector(
                "#hydroAxes"
            );

        const marker =
            hydroPage.querySelector(
                "#hydroMarker"
            );

        const plotLeft = 70;
        const plotRight = 700;
        const plotTop = 25;
        const plotBottom = 315;

        const cellWidth =
            (
                plotRight -
                plotLeft
            ) /
            field.nx;

        const cellHeight =
            (
                plotBottom -
                plotTop
            ) /
            field.nz;

        const pressureValues =
            field.pressure.flat();

        const minimum =
            Math.min(...pressureValues);

        const maximum =
            Math.max(...pressureValues);

        const gridMarkup = [];

        for (
            let row = 0;
            row < field.nz;
            row++
        ) {

            for (
                let column = 0;
                column < field.nx;
                column++
            ) {

                gridMarkup.push(
                    `<rect x="${(
                        plotLeft +
                        column * cellWidth
                    ).toFixed(2)}" ` +
                    `y="${(
                        plotTop +
                        row * cellHeight
                    ).toFixed(2)}" ` +
                    `width="${cellWidth.toFixed(2)}" ` +
                    `height="${cellHeight.toFixed(2)}" ` +
                    `fill="${hydroPressureColor(
                        field.pressure[row][column],
                        minimum,
                        maximum
                    )}"/>`
                );
            }
        }

        pressureGrid.innerHTML =
            gridMarkup.join("");

        axes.innerHTML =
            `<line class="hydro-axis" ` +
            `x1="${plotLeft}" y1="${plotBottom}" ` +
            `x2="${plotRight}" y2="${plotBottom}"/>` +
            `<line class="hydro-axis" ` +
            `x1="${plotLeft}" y1="${plotTop}" ` +
            `x2="${plotLeft}" y2="${plotBottom}"/>` +
            `<text class="hydro-label" ` +
            `x="${plotLeft}" y="${plotBottom + 19}" ` +
            `text-anchor="start">x = 0 m</text>` +
            `<text class="hydro-label" ` +
            `x="${plotRight}" y="${plotBottom + 19}" ` +
            `text-anchor="end">x = ${formatHydroNumber(
                parameters.width,
                1
            )} m</text>` +
            `<text class="hydro-label" ` +
            `x="${plotLeft - 12}" y="${plotTop + 4}" ` +
            `text-anchor="end">surface</text>` +
            `<text class="hydro-label" ` +
            `x="${plotLeft - 12}" y="${plotBottom + 4}" ` +
            `text-anchor="end">${formatHydroNumber(
                parameters.depth,
                1
            )} m</text>` +
            `<text class="hydro-label" ` +
            `x="${(plotLeft + plotRight) / 2}" ` +
            `y="${plotBottom + 42}" ` +
            `text-anchor="middle">horizontal position (m)</text>` +
            `<text class="hydro-label" ` +
            `x="18" y="${(plotTop + plotBottom) / 2}" ` +
            `text-anchor="middle" ` +
            `transform="rotate(-90 18 ${(plotTop + plotBottom) / 2})">` +
            `depth (m)</text>`;

        const pointY =
            plotTop +
            (
                parameters.pointDepth /
                parameters.depth
            ) *
            (
                plotBottom -
                plotTop
            );

        marker.innerHTML =
            `<line class="hydro-axis" ` +
            `x1="${plotLeft}" y1="${pointY}" ` +
            `x2="${plotRight}" y2="${pointY}"/>` +
            `<circle class="hydro-marker" ` +
            `cx="${(
                plotLeft +
                (plotRight - plotLeft) / 2
            ).toFixed(2)}" ` +
            `cy="${pointY.toFixed(2)}" r="7"/>` +
            `<text class="hydro-label" ` +
            `x="${(
                plotLeft +
                (plotRight - plotLeft) / 2 +
                11
            ).toFixed(2)}" ` +
            `y="${(pointY - 11).toFixed(2)}">` +
            `depth ${formatHydroNumber(
                parameters.pointDepth,
                1
            )} m</text>`;
    }


    function updateHydroChart(parameters) {

        const chart =
            hydroPage.querySelector(
                "#hydroDepthChart"
            );

        const plotLeft = 48;
        const plotRight = 484;
        const plotTop = 18;
        const plotBottom = 174;

        const minimum =
            0;

        const maximum =
            calculateGaugePressure(
                parameters.density,
                parameters.gravity,
                parameters.depth
            );

        const xScale =
            pressure =>
                plotLeft +
                (
                    (pressure - minimum) /
                    (maximum - minimum)
                ) *
                (
                    plotRight -
                    plotLeft
                );

        const yScale =
            depth =>
                plotTop +
                (
                    depth /
                    parameters.depth
                ) *
                (
                    plotBottom -
                    plotTop
                );

        const points = [];

        for (
            let index = 0;
            index <= 20;
            index++
        ) {

            const depth =
                parameters.depth *
                index /
                20;

            const pressure =
                calculateGaugePressure(
                    parameters.density,
                    parameters.gravity,
                    depth
                );

            points.push(
                `${xScale(pressure).toFixed(2)},` +
                `${yScale(depth).toFixed(2)}`
            );
        }

        chart.innerHTML =
            `<line class="chart-axis" ` +
            `x1="${plotLeft}" y1="${plotBottom}" ` +
            `x2="${plotRight}" y2="${plotBottom}"/>` +
            `<line class="chart-axis" ` +
            `x1="${plotLeft}" y1="${plotTop}" ` +
            `x2="${plotLeft}" y2="${plotBottom}"/>` +
            `<polyline class="chart-line" ` +
            `points="${points.join(" ")}"/>` +
            `<text class="chart-label" ` +
            `x="${plotLeft}" y="${plotBottom + 20}" ` +
            `text-anchor="start">0 Pa</text>` +
            `<text class="chart-label" ` +
            `x="${plotRight}" y="${plotBottom + 20}" ` +
            `text-anchor="end">${formatHydroNumber(
                maximum,
                0
            )} Pa</text>` +
            `<text class="chart-label" ` +
            `x="270" y="205" text-anchor="middle">Gauge pressure (Pa)</text>` +
            `<text class="chart-label" ` +
            `x="14" y="96" text-anchor="middle" ` +
            `transform="rotate(-90 14 96)">Depth (m)</text>`;
    }


    function updateHydroLaboratory() {

        try {

            const parameters =
                getHydroParameters();

            const gaugePressure =
                calculateGaugePressure(
                    parameters.density,
                    parameters.gravity,
                    parameters.pointDepth
                );

            const absolutePressure =
                calculateAbsolutePressure(
                    parameters.surfacePressure,
                    parameters.density,
                    parameters.gravity,
                    parameters.pointDepth
                );

            const pressureUnits =
                convertPressure(
                    absolutePressure
                );

            const gradient =
                calculatePressureGradient(
                    parameters.density,
                    parameters.gravity
                );

            const field =
                generatePressureField({
                    width:
                        parameters.width,
                    depth:
                        parameters.depth,
                    density:
                        parameters.density,
                    gravity:
                        parameters.gravity,
                    surfacePressure:
                        parameters.surfacePressure,
                    nx: 31,
                    nz: 22
                });

            const derivatives =
                calculatePressureDerivatives(
                    field
                );

            const middleColumn =
                Math.floor(
                    field.nx / 2
                );

            const middleRow =
                Math.floor(
                    field.nz / 2
                );

            hydroPage.querySelector(
                "#hydroGaugeResult"
            ).textContent =
                formatHydroNumber(
                    gaugePressure,
                    2
                );

            hydroPage.querySelector(
                "#hydroAbsoluteResult"
            ).textContent =
                formatHydroNumber(
                    absolutePressure,
                    2
                );

            hydroPage.querySelector(
                "#hydroKpaResult"
            ).textContent =
                formatHydroNumber(
                    pressureUnits.kilopascal,
                    3
                );

            hydroPage.querySelector(
                "#hydroBarResult"
            ).textContent =
                formatHydroNumber(
                    pressureUnits.bar,
                    5
                );

            hydroPage.querySelector(
                "#hydroDerivativeResult"
            ).textContent =
                formatHydroNumber(
                    derivatives.dPdz[
                        middleRow
                    ][middleColumn],
                    3
                );

            hydroPage.querySelector(
                "#hydroGradientResult"
            ).textContent =
                formatHydroNumber(
                    gradient.magnitude,
                    3
                );

            updateHydroField(
                field,
                parameters
            );

            updateHydroChart(
                parameters
            );

            showHydroStatus(
                "success",
                "Hydrostatic field updated."
            );

        } catch (error) {

            showHydroStatus(
                "error",
                error instanceof Error
                    ? error.message
                    : "The hydrostatic model could not be updated."
            );
        }
    }


    hydroInputs.forEach(input => {

        input.addEventListener("input", () => {

            const parameterName =
                input.dataset.hydroParam;

            const rangeInput =
                getHydroInput(parameterName, "range");

            const numberInput =
                getHydroInput(parameterName, "number");

            if (input.type === "range") {

                numberInput.value =
                    rangeInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else if (
                numberInput.value !== "" &&
                numberInput.checkValidity()
            ) {

                rangeInput.value =
                    numberInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else {

                numberInput.setAttribute(
                    "aria-invalid",
                    "true"
                );
            }

            if (
                parameterName === "depth"
            ) {

                const pointDepthRange =
                    getHydroInput(
                        "pointDepth",
                        "range"
                    );

                const pointDepthNumber =
                    getHydroInput(
                        "pointDepth",
                        "number"
                    );

                pointDepthRange.max =
                    numberInput.value;

                pointDepthNumber.max =
                    numberInput.value;

                if (
                    Number(pointDepthNumber.value) >
                    Number(numberInput.value)
                ) {

                    pointDepthRange.value =
                        numberInput.value;

                    pointDepthNumber.value =
                        numberInput.value;
                }
            }

            updateHydroLaboratory();
        });
    });


    updateHydroLaboratory();
}

// =====================================
// PHASE 4.7 - INTERACTIVE DYNAMICS LAB
// =====================================

const dynamicsPage = document.getElementById("dynamics");

if (dynamicsPage) {

    const parameterInputs =
        dynamicsPage.querySelectorAll("[data-param]");

    const simulationStatus =
        dynamicsPage.querySelector("#simulationStatus");

    const parameterNames = [
        ...new Set(
            [...parameterInputs].map(input => input.dataset.param)
        )
    ];

    let simulationState = "paused";
    let simulationSpeed = 1;
    let particlePhase = 0;
    let particleLastTimestamp = null;
    const comparisonCases = {
        A: null,
        B: null
    };

    const startButton =
        dynamicsPage.querySelector("#startSimulation");

    const pauseButton =
        dynamicsPage.querySelector("#pauseSimulation");

    const resetButton =
        dynamicsPage.querySelector("#resetSimulation");

    const speedRange =
        dynamicsPage.querySelector("#simulationSpeedRange");

    const speedNumber =
        dynamicsPage.querySelector("#simulationSpeedNumber");

    const liveBadge =
        dynamicsPage.querySelector("#simulationLiveBadge");


    function getParameterInput(parameterName, inputType) {

        return dynamicsPage.querySelector(
            `input[type="${inputType}"][data-param="${parameterName}"]`
        );
    }


    function getSimulationParameters() {

        const parameters = {};

        for (const parameterName of parameterNames) {

            const numberInput =
                getParameterInput(parameterName, "number");

            if (
                numberInput.value === "" ||
                !numberInput.checkValidity()
            ) {
                throw new Error(
                    `Enter a valid value for ${parameterName}.`
                );
            }

            const value = Number(numberInput.value);

            if (!Number.isFinite(value)) {
                throw new Error(
                    `Enter a finite value for ${parameterName}.`
                );
            }

            parameters[parameterName] = value;
        }

        parameters.segmentCount = 20;
        parameters.gravity = 9.81;

        return parameters;
    }


    function showSimulationStatus(type, message) {

        simulationStatus.className =
            `simulation-status ${type}`;

        simulationStatus.textContent = message;
    }


    function updatePlaybackControls() {

        const isRunning =
            simulationState === "running";

        startButton.disabled = isRunning;
        pauseButton.disabled = !isRunning;

        startButton.setAttribute(
            "aria-pressed",
            isRunning ? "true" : "false"
        );

        pauseButton.setAttribute(
            "aria-pressed",
            !isRunning ? "true" : "false"
        );

        liveBadge.textContent =
            isRunning ? "RUNNING" : "PAUSED";

        liveBadge.classList.toggle(
            "paused",
            !isRunning
        );

        const flowLine =
            dynamicsPage.querySelector("#flowLine");

        if (flowLine) {

            flowLine.style.animationPlayState =
                isRunning ? "running" : "paused";
        }
    }


    function setSimulationState(state, message) {

        simulationState = state;

        updatePlaybackControls();

        showSimulationStatus(
            "success",
            message
        );
    }


    function resetSimulationParameters() {

        for (const parameterName of parameterNames) {

            const rangeInput =
                getParameterInput(parameterName, "range");

            const numberInput =
                getParameterInput(parameterName, "number");

            numberInput.value =
                numberInput.defaultValue;

            rangeInput.value =
                rangeInput.defaultValue;

            numberInput.removeAttribute(
                "aria-invalid"
            );
        }

        simulationSpeed = 1;
        speedRange.value = "1";
        speedNumber.value = "1";

        setSimulationState(
            "paused",
            "Parameters reset — simulation paused."
        );

        updateSimulation(
            "Parameters reset — simulation paused."
        );
    }


    function createCaseSnapshot() {

        const parameters =
            getSimulationParameters();

        const result =
            simulatePipeFlow(parameters);

        if (result.status !== "success") {
            throw new Error(
                result.message ||
                    "The current case cannot be compared."
            );
        }

        return {
            parameters,
            result
        };
    }


    function saveComparisonCase(caseName) {

        try {

            comparisonCases[caseName] =
                createCaseSnapshot();

            const status =
                dynamicsPage.querySelector(
                    "#comparisonStatus"
                );

            status.textContent =
                `Case ${caseName} saved.`;

        } catch (error) {

            const status =
                dynamicsPage.querySelector(
                    "#comparisonStatus"
                );

            status.textContent =
                error instanceof Error
                    ? error.message
                    : "The case could not be saved.";
        }
    }


    function comparisonValue(caseSnapshot, key) {

        const result =
            caseSnapshot.result;

        const values = {
            flowRate:
                result.flow.flowRate,
            outletVelocity:
                result.flow.outletVelocity,
            outletPressure:
                result.pressure.outletPressure,
            pressureLoss:
                result.pressure.pressureLoss,
            headLoss:
                result.energy.headLoss,
            averageReynolds:
                result.segments.reduce(
                    (sum, segment) =>
                        sum +
                        segment.reynoldsNumber,
                    0
                ) /
                result.segments.length,
            frictionFactor:
                result.segments.reduce(
                    (sum, segment) =>
                        sum +
                        segment.frictionFactor,
                    0
                ) /
                result.segments.length
        };

        return values[key];
    }


    function updateComparisonTable() {

        const status =
            dynamicsPage.querySelector(
                "#comparisonStatus"
            );

        if (
            !comparisonCases.A ||
            !comparisonCases.B
        ) {

            status.textContent =
                "Save Case A and Case B to begin.";

            return;
        }

        const rows = [
            ["Flow rate", "flowRate", 6, "m³/s"],
            ["Outlet velocity", "outletVelocity", 3, "m/s"],
            ["Outlet pressure", "outletPressure", 1, "Pa"],
            ["Pressure loss", "pressureLoss", 2, "Pa"],
            ["Head loss", "headLoss", 4, "m"],
            ["Average Reynolds", "averageReynolds", 0, ""],
            ["Average friction", "frictionFactor", 4, ""]
        ];

        const table =
            dynamicsPage.querySelector(
                "#comparisonTable"
            );

        table.innerHTML =
            rows.map(([label, key, decimals, unit]) => {

                const valueA =
                    comparisonValue(
                        comparisonCases.A,
                        key
                    );

                const valueB =
                    comparisonValue(
                        comparisonCases.B,
                        key
                    );

                const difference =
                    valueB - valueA;

                return (
                    `<tr>` +
                    `<td>${label} (${unit})</td>` +
                    `<td>${formatNumber(
                        valueA,
                        decimals
                    )}</td>` +
                    `<td>${formatNumber(
                        valueB,
                        decimals
                    )}</td>` +
                    `<td>${formatNumber(
                        difference,
                        decimals
                    )}</td>` +
                    `</tr>`
                );
            }).join("");

        status.textContent =
            "Case A and Case B compared.";
    }


    function downloadText(
        fileName,
        content,
        mimeType
    ) {

        const blob =
            new Blob(
                [content],
                { type: mimeType }
            );

        const url =
            URL.createObjectURL(blob);

        const anchor =
            document.createElement("a");

        anchor.href = url;
        anchor.download = fileName;
        anchor.style.display = "none";

        document.body.appendChild(
            anchor
        );

        anchor.click();

        anchor.remove();

        window.setTimeout(
            () => URL.revokeObjectURL(url),
            100
        );
    }


    function exportSimulationCsv() {

        const snapshot =
            createCaseSnapshot();

        const rows = [
            [
                "segment",
                "position_m",
                "radius_m",
                "diameter_m",
                "velocity_m_s",
                "reynolds_number",
                "regime",
                "friction_factor",
                "head_loss_m",
                "pressure_loss_pa",
                "cumulative_head_loss_m",
                "pressure_pa"
            ],
            ...snapshot.result.segments.map(segment =>
                [
                    segment.segment,
                    segment.position,
                    segment.radius,
                    segment.diameter,
                    segment.velocity,
                    segment.reynoldsNumber,
                    segment.regime,
                    segment.frictionFactor,
                    segment.headLoss,
                    segment.pressureLoss,
                    segment.cumulativeHeadLoss,
                    segment.pressure
                ]
            )
        ];

        const csv =
            rows.map(row =>
                row.map(value =>
                    `"${String(value).replace(
                        /"/g,
                        '""'
                    )}"`
                ).join(",")
            ).join("\n");

        downloadText(
            "fluid-lab-segments.csv",
            csv,
            "text/csv"
        );
    }


    function exportSimulationParameters() {

        const snapshot =
            createCaseSnapshot();

        downloadText(
            "fluid-lab-parameters.json",
            JSON.stringify(
                snapshot.parameters,
                null,
                2
            ),
            "application/json"
        );
    }


    function exportSimulationSummary() {

        const snapshot =
            createCaseSnapshot();

        const result =
            snapshot.result;

        const summary =
            [
                "FLUID LAB - PIPE FLOW SUMMARY",
                "",
                `Flow rate: ${result.flow.flowRate} m^3/s`,
                `Inlet velocity: ${result.flow.inletVelocity} m/s`,
                `Outlet velocity: ${result.flow.outletVelocity} m/s`,
                `Inlet pressure: ${result.pressure.inletPressure} Pa`,
                `Outlet pressure: ${result.pressure.outletPressure} Pa`,
                `Pressure loss: ${result.pressure.pressureLoss} Pa`,
                `Head loss: ${result.energy.headLoss} m`,
                `Flow regime: ${result.flowAnalysis.overallRegime}`,
                `Segments: ${result.segments.length}`,
                "",
                "MODEL: Steady, incompressible, circular pipe flow.",
                "METHOD: Continuity, Darcy-Weisbach, extended Bernoulli."
            ].join("\n");

        downloadText(
            "fluid-lab-summary.txt",
            summary,
            "text/plain"
        );
    }


    function exportSimulationGraphs() {

        const chartIds = [
            "pressureChart",
            "velocityChart",
            "reynoldsChart",
            "headLossChart"
        ];

        const nestedSvg =
            chartIds.map((id, index) => {

                const chart =
                    dynamicsPage.querySelector(
                        `#${id}`
                    );

                const x =
                    index % 2 === 0
                        ? 0
                        : 500;

                const y =
                    index < 2
                        ? 0
                        : 210;

                return (
                    `<svg x="${x}" y="${y}" ` +
                    `width="500" height="210" ` +
                    `viewBox="0 0 500 210">` +
                    chart.innerHTML +
                    `</svg>`
                );
            }).join("");

        const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" ` +
            `viewBox="0 0 1000 420">` +
            `<rect width="1000" height="420" fill="#080e19"/>` +
            `<style>` +
            `.chart-grid{stroke:#24344a;stroke-width:1}` +
            `.chart-axis{stroke:#8293a9;stroke-width:1}` +
            `.chart-label{fill:#8293a9;font-size:9px}` +
            `.chart-line{fill:none;stroke:#38bdf8;stroke-width:2.5;` +
            `stroke-linejoin:round;stroke-linecap:round}` +
            `.chart-point{fill:#38bdf8}` +
            `</style>` +
            nestedSvg +
            `</svg>`;

        downloadText(
            "fluid-lab-graphs.svg",
            svg,
            "image/svg+xml"
        );
    }


    function formatNumber(value, maximumFractionDigits = 3) {

        return new Intl.NumberFormat("en-US", {
            maximumFractionDigits
        }).format(value);
    }


    function formatChartValue(value, decimals) {

        if (Math.abs(value) >= 10000) {
            return value.toExponential(2);
        }

        return value.toFixed(decimals);
    }


    function updateNumericalResults(result) {

        const segmentReynolds =
            result.segments.map(segment => segment.reynoldsNumber);

        const segmentFriction =
            result.segments.map(segment => segment.frictionFactor);

        const averageReynolds =
            segmentReynolds.reduce((sum, value) => sum + value, 0) /
            segmentReynolds.length;

        const averageFriction =
            segmentFriction.reduce((sum, value) => sum + value, 0) /
            segmentFriction.length;

        dynamicsPage.querySelector("#flowRateResult").textContent =
            formatNumber(result.flow.flowRate, 6);

        dynamicsPage.querySelector("#outletVelocityResult").textContent =
            formatNumber(result.flow.outletVelocity, 3);

        dynamicsPage.querySelector("#outletPressureResult").textContent =
            formatNumber(result.pressure.outletPressure, 1);

        dynamicsPage.querySelector("#pressureLossResult").textContent =
            formatNumber(result.pressure.pressureLoss, 2);

        dynamicsPage.querySelector("#headLossResult").textContent =
            formatNumber(result.energy.headLoss, 4);

        dynamicsPage.querySelector("#regimeResult").textContent =
            result.flowAnalysis.overallRegime;

        dynamicsPage.querySelector("#reynoldsResult").textContent =
            `Re avg ${formatNumber(averageReynolds, 0)}`;

        dynamicsPage.querySelector("#frictionFactorResult").textContent =
            formatNumber(averageFriction, 4);
    }


    function pressureToColor(pressure, minimum, maximum) {

        const range = maximum - minimum;

        const normalized =
            range > 0
                ? (pressure - minimum) / range
                : 0.5;

        const lightness =
            35 + Math.max(0, Math.min(1, normalized)) * 30;

        return `hsl(210, 85%, ${lightness}%)`;
    }


    function velocityToColor(normalizedVelocity) {

        const normalized =
            Math.max(0, Math.min(1, normalizedVelocity));

        const hue = 220 - normalized * 200;

        return `hsl(${hue}, 90%, 60%)`;
    }


    function updatePipeVisual(result, parameters) {

        const pressurePipe =
            dynamicsPage.querySelector("#pressurePipe");

        const pipeOutline =
            dynamicsPage.querySelector("#pipeOutline");

        const inletPressureStop =
            dynamicsPage.querySelector("#inletPressureStop");

        const outletPressureStop =
            dynamicsPage.querySelector("#outletPressureStop");

        const flowArrows =
            dynamicsPage.querySelector("#flowArrows");

        const velocityMap =
            dynamicsPage.querySelector("#velocityMap");

        const flowParticles =
            dynamicsPage.querySelector("#flowParticles");

        const flowLine =
            dynamicsPage.querySelector("#flowLine");

        const radiusScale = 600;

        const inletTop =
            135 - parameters.inletRadius * radiusScale;

        const inletBottom =
            135 + parameters.inletRadius * radiusScale;

        const outletTop =
            135 - parameters.outletRadius * radiusScale;

        const outletBottom =
            135 + parameters.outletRadius * radiusScale;

        const pipePath =
            `M90 ${inletTop} L670 ${outletTop} ` +
            `L670 ${outletBottom} L90 ${inletBottom} Z`;

        pressurePipe.setAttribute("d", pipePath);
        pipeOutline.setAttribute("d", pipePath);

        const pressureMinimum =
            Math.min(
                parameters.inletPressure,
                result.pressure.outletPressure
            );

        const pressureMaximum =
            Math.max(
                parameters.inletPressure,
                result.pressure.outletPressure
            );

        inletPressureStop.setAttribute(
            "stop-color",
            pressureToColor(
                parameters.inletPressure,
                pressureMinimum,
                pressureMaximum
            )
        );

        outletPressureStop.setAttribute(
            "stop-color",
            pressureToColor(
                result.pressure.outletPressure,
                pressureMinimum,
                pressureMaximum
            )
        );

        dynamicsPage.querySelector("#inletDimension").textContent =
            `r = ${parameters.inletRadius.toFixed(3)} m`;

        dynamicsPage.querySelector("#outletDimension").textContent =
            `r = ${parameters.outletRadius.toFixed(3)} m`;

        const maximumVelocity = Math.max(
            parameters.inletVelocity,
            result.flow.outletVelocity,
            ...result.segments.map(segment => segment.velocity),
            0.000001
        );

        const velocityMapMarkup = [];

        for (
            let segmentIndex = 0;
            segmentIndex < result.segments.length;
            segmentIndex++
        ) {

            const segment =
                result.segments[segmentIndex];

            const segmentStart =
                90 +
                (
                    segmentIndex /
                    result.segments.length
                ) *
                580;

            const segmentEnd =
                90 +
                (
                    (segmentIndex + 1) /
                    result.segments.length
                ) *
                580;

            const normalizedVelocity =
                segment.velocity /
                maximumVelocity;

            velocityMapMarkup.push(
                `<rect class="velocity-map-cell" ` +
                `x="${segmentStart.toFixed(2)}" ` +
                `y="116" ` +
                `width="${(
                    segmentEnd - segmentStart
                ).toFixed(2)}" ` +
                `height="38" ` +
                `fill="${velocityToColor(
                    normalizedVelocity
                )}"/>`
            );
        }

        velocityMap.innerHTML =
            velocityMapMarkup.join("");

        if (
            flowParticles.children.length === 0
        ) {

            const particleMarkup = [];

            for (let i = 0; i < 10; i++) {

                particleMarkup.push(
                    `<circle class="flow-particle" ` +
                    `r="${(3.5 + i % 3 * 0.5).toFixed(1)}"/>`
                );
            }

            flowParticles.innerHTML =
                particleMarkup.join("");
        }

        const arrowMarkup = [];

        for (let i = 0; i < 5; i++) {

            const segmentIndex = Math.min(
                result.segments.length - 1,
                Math.floor(
                    ((i + 0.5) * result.segments.length) / 5
                )
            );

            const segment = result.segments[segmentIndex];

            const normalizedVelocity =
                segment.velocity / maximumVelocity;

            const arrowLength =
                16 + normalizedVelocity * 30;

            const x =
                150 + i * 120;

            const x1 =
                x - arrowLength / 2;

            const x2 =
                x + arrowLength / 2;

            arrowMarkup.push(
                `<line x1="${x1}" y1="135" ` +
                `x2="${x2}" y2="135" ` +
                `stroke="${velocityToColor(normalizedVelocity)}" ` +
                `stroke-width="${2 + normalizedVelocity * 4}" ` +
                `marker-end="url(#arrowHead)"/>`
            );
        }

        flowArrows.innerHTML = arrowMarkup.join("");

        flowLine.style.animationDuration =
            `${(
                Math.max(
                    0.25,
                    1.2 -
                    (
                        result.flow.outletVelocity /
                        maximumVelocity
                    ) * 0.9
                ) /
                simulationSpeed
            ).toFixed(3)}s`;

        flowLine.style.animationPlayState =
            simulationState === "running"
                ? "running"
                : "paused";
    }


    function animateFlowParticles(timestamp) {

        const flowParticles =
            dynamicsPage.querySelector(
                "#flowParticles"
            );

        if (
            particleLastTimestamp === null
        ) {
            particleLastTimestamp = timestamp;
        }

        const elapsed =
            timestamp - particleLastTimestamp;

        particleLastTimestamp = timestamp;

        if (
            simulationState === "running"
        ) {

            particlePhase =
                (
                    particlePhase +
                    (
                        elapsed /
                        4200
                    ) *
                    simulationSpeed
                ) %
                1;
        }

        const particles =
            flowParticles.children;

        for (
            let index = 0;
            index < particles.length;
            index++
        ) {

            const phase =
                (
                    particlePhase +
                    index /
                    particles.length
                ) %
                1;

            particles[index].setAttribute(
                "cx",
                (
                    90 +
                    phase * 580
                ).toFixed(2)
            );

            particles[index].setAttribute(
                "cy",
                "135"
            );
        }

        window.requestAnimationFrame(
            animateFlowParticles
        );
    }


    function updateSvgChart(
        svg,
        data,
        pipeLength,
        options
    ) {

        const values =
            data.map(point => point.value);

        const rawMinimum = Math.min(...values);
        const rawMaximum = Math.max(...values);

        const range =
            rawMaximum - rawMinimum;

        const padding =
            range > 0
                ? range * 0.08
                : Math.max(Math.abs(rawMaximum) * 0.05, 1);

        const minimum =
            options.minimumZero
                ? 0
                : rawMinimum - padding;

        const maximum =
            rawMaximum + padding;

        const plotLeft = 48;
        const plotRight = 484;
        const plotTop = 18;
        const plotBottom = 174;

        const xScale =
            position =>
                plotLeft +
                (position / pipeLength) *
                (plotRight - plotLeft);

        const yScale =
            value =>
                plotBottom -
                ((value - minimum) / (maximum - minimum)) *
                (plotBottom - plotTop);

        const gridMarkup = [];

        for (let i = 0; i < 5; i++) {

            const y =
                plotTop +
                (i / 4) * (plotBottom - plotTop);

            const value =
                maximum -
                (i / 4) * (maximum - minimum);

            gridMarkup.push(
                `<line class="chart-grid" ` +
                `x1="${plotLeft}" y1="${y}" ` +
                `x2="${plotRight}" y2="${y}"/>` +
                `<text class="chart-label" ` +
                `x="${plotLeft - 7}" y="${y + 3}" ` +
                `text-anchor="end">` +
                `${formatChartValue(value, options.decimals)}</text>`
            );
        }

        const points =
            data.map(point => {

                const x =
                    xScale(point.position);

                const y =
                    yScale(point.value);

                return {
                    x,
                    y
                };
            });

        const polylinePoints =
            points.map(point =>
                `${point.x.toFixed(2)},${point.y.toFixed(2)}`
            ).join(" ");

        const circles =
            points.map(point =>
                `<circle class="chart-point" ` +
                `cx="${point.x.toFixed(2)}" ` +
                `cy="${point.y.toFixed(2)}" r="2.5"/>`
            ).join("");

        svg.innerHTML =
            `<line class="chart-axis" ` +
            `x1="${plotLeft}" y1="${plotBottom}" ` +
            `x2="${plotRight}" y2="${plotBottom}"/>` +
            `<line class="chart-axis" ` +
            `x1="${plotLeft}" y1="${plotTop}" ` +
            `x2="${plotLeft}" y2="${plotBottom}"/>` +
            gridMarkup.join("") +
            `<text class="chart-label" ` +
            `x="${plotLeft}" y="${plotBottom + 19}" ` +
            `text-anchor="start">0</text>` +
            `<text class="chart-label" ` +
            `x="${plotRight}" y="${plotBottom + 19}" ` +
            `text-anchor="end">${formatNumber(pipeLength, 2)}</text>` +
            `<text class="chart-label" ` +
            `x="270" y="205" text-anchor="middle">Position (m)</text>` +
            `<text class="chart-label" ` +
            `x="14" y="96" text-anchor="middle" ` +
            `transform="rotate(-90 14 96)">` +
            `${options.yLabel}</text>` +
            `<polyline class="chart-line" ` +
            `points="${polylinePoints}"/>` +
            circles;

        svg.setAttribute(
            "aria-label",
            `${options.yLabel} versus position`
        );
    }


    function updateGraphs(result, parameters) {

        const pressureData = [
            {
                position: 0,
                value: parameters.inletPressure
            },
            ...result.segments.map(segment => ({
                position: segment.position,
                value: segment.pressure
            })),
            {
                position: parameters.pipeLength,
                value: result.pressure.outletPressure
            }
        ];

        const velocityData = [
            {
                position: 0,
                value: parameters.inletVelocity
            },
            ...result.segments.map(segment => ({
                position: segment.position,
                value: segment.velocity
            })),
            {
                position: parameters.pipeLength,
                value: result.flow.outletVelocity
            }
        ];

        const reynoldsData = [
            {
                position: 0,
                value: result.flow.inletReynoldsNumber
            },
            ...result.segments.map(segment => ({
                position: segment.position,
                value: segment.reynoldsNumber
            })),
            {
                position: parameters.pipeLength,
                value: result.flow.outletReynoldsNumber
            }
        ];

        const headLossData = [
            {
                position: 0,
                value: 0
            },
            ...result.segments.map(segment => ({
                position: segment.position,
                value: segment.cumulativeHeadLoss
            })),
            {
                position: parameters.pipeLength,
                value: result.energy.headLoss
            }
        ];

        updateSvgChart(
            dynamicsPage.querySelector("#pressureChart"),
            pressureData,
            parameters.pipeLength,
            {
                yLabel: "Pressure (Pa)",
                decimals: 1
            }
        );

        updateSvgChart(
            dynamicsPage.querySelector("#velocityChart"),
            velocityData,
            parameters.pipeLength,
            {
                yLabel: "Velocity (m/s)",
                decimals: 2
            }
        );

        updateSvgChart(
            dynamicsPage.querySelector("#reynoldsChart"),
            reynoldsData,
            parameters.pipeLength,
            {
                yLabel: "Reynolds number",
                decimals: 0
            }
        );

        updateSvgChart(
            dynamicsPage.querySelector("#headLossChart"),
            headLossData,
            parameters.pipeLength,
            {
                yLabel: "Head loss (m)",
                decimals: 4,
                minimumZero: true
            }
        );
    }


    function updateSimulation(statusMessage) {

        try {

            const parameters =
                getSimulationParameters();

            const result =
                simulatePipeFlow(parameters);

            if (result.status !== "success") {

                showSimulationStatus(
                    "error",
                    result.message ||
                        "The current flow regime cannot be solved by this model."
                );

                return;
            }

            updateNumericalResults(result);
            updatePipeVisual(result, parameters);
            updateGraphs(result, parameters);

            showSimulationStatus(
                "success",
                statusMessage ||
                    `${simulationState === "running"
                        ? "Running"
                        : "Paused"} — ` +
                    `model updated: ` +
                    `${result.flowAnalysis.overallRegime} flow.`
            );

        } catch (error) {

            showSimulationStatus(
                "error",
                error instanceof Error
                    ? error.message
                    : "The simulation could not be updated."
            );
        }
    }


    parameterInputs.forEach(input => {

        input.addEventListener("input", () => {

            const parameterName =
                input.dataset.param;

            const rangeInput =
                getParameterInput(parameterName, "range");

            const numberInput =
                getParameterInput(parameterName, "number");

            if (input.type === "range") {

                numberInput.value =
                    rangeInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else if (
                numberInput.value !== "" &&
                numberInput.checkValidity()
            ) {

                rangeInput.value =
                    numberInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else {

                numberInput.setAttribute(
                    "aria-invalid",
                    "true"
                );
            }

            updateSimulation();
        });
    });


    startButton.addEventListener(
        "click",
        () => {

            setSimulationState(
                "running",
                "Simulation running."
            );
        }
    );


    pauseButton.addEventListener(
        "click",
        () => {

            setSimulationState(
                "paused",
                "Simulation paused."
            );
        }
    );


    resetButton.addEventListener(
        "click",
        resetSimulationParameters
    );


    dynamicsPage.querySelector(
        "#saveCaseA"
    ).addEventListener(
        "click",
        () => saveComparisonCase("A")
    );


    dynamicsPage.querySelector(
        "#saveCaseB"
    ).addEventListener(
        "click",
        () => saveComparisonCase("B")
    );


    dynamicsPage.querySelector(
        "#compareCases"
    ).addEventListener(
        "click",
        updateComparisonTable
    );


    dynamicsPage.querySelector(
        "#exportCsv"
    ).addEventListener(
        "click",
        exportSimulationCsv
    );


    dynamicsPage.querySelector(
        "#exportParameters"
    ).addEventListener(
        "click",
        exportSimulationParameters
    );


    dynamicsPage.querySelector(
        "#exportSummary"
    ).addEventListener(
        "click",
        exportSimulationSummary
    );


    dynamicsPage.querySelector(
        "#exportGraphs"
    ).addEventListener(
        "click",
        exportSimulationGraphs
    );


    speedRange.addEventListener(
        "input",
        () => {

            speedNumber.value =
                speedRange.value;

            speedNumber.removeAttribute(
                "aria-invalid"
            );

            simulationSpeed =
                Number(speedRange.value);

            updateSimulation();
        }
    );


    speedNumber.addEventListener(
        "input",
        () => {

            if (
                speedNumber.value === "" ||
                !speedNumber.checkValidity()
            ) {

                speedNumber.setAttribute(
                    "aria-invalid",
                    "true"
                );

                showSimulationStatus(
                    "error",
                    "Enter a valid simulation speed."
                );

                return;
            }

            speedRange.value =
                speedNumber.value;

            speedNumber.removeAttribute(
                "aria-invalid"
            );

            simulationSpeed =
                Number(speedNumber.value);

            updateSimulation();
        }
    );


    updatePlaybackControls();
    updateSimulation();
    window.requestAnimationFrame(
        animateFlowParticles
    );
}


// =====================================
// PHASE 4.8 - CALCULUS LABORATORY
// =====================================

const calculusPage =
    document.getElementById("calculus");

if (calculusPage) {

    const calculusInputs =
        calculusPage.querySelectorAll(
            "[data-calculus-param]"
        );

    const calculusParameterNames = [
        ...new Set(
            [...calculusInputs].map(
                input => input.dataset.calculusParam
            )
        )
    ];


    function getCalculusInput(parameterName, inputType) {

        return calculusPage.querySelector(
            `input[type="${inputType}"]` +
            `[data-calculus-param="${parameterName}"]`
        );
    }


    function getCalculusParameters() {

        const parameters = {};

        for (const parameterName of calculusParameterNames) {

            const numberInput =
                getCalculusInput(parameterName, "number");

            if (
                numberInput.value === "" ||
                !numberInput.checkValidity()
            ) {
                throw new Error(
                    `Enter a valid value for ${parameterName}.`
                );
            }

            const value =
                Number(numberInput.value);

            if (!Number.isFinite(value)) {
                throw new Error(
                    `Enter a finite value for ${parameterName}.`
                );
            }

            parameters[parameterName] = value;
        }

        return parameters;
    }


    function formatCalculusNumber(
        value,
        maximumFractionDigits = 3
    ) {

        return new Intl.NumberFormat("en-US", {
            maximumFractionDigits
        }).format(value);
    }


    function pressureFieldColor(value, minimum, maximum) {

        const range =
            maximum - minimum;

        const normalized =
            range > 0
                ? (value - minimum) / range
                : 0.5;

        const lightness =
            24 + normalized * 43;

        return `hsl(210, 85%, ${lightness}%)`;
    }


    function updatePressureSurface(parameters) {

        const surfaceGrid =
            calculusPage.querySelector(
                "#pressureSurfaceGrid"
            );

        const surfaceAxes =
            calculusPage.querySelector(
                "#pressureSurfaceAxes"
            );

        const surfaceMarker =
            calculusPage.querySelector(
                "#pressureSurfaceMarker"
            );

        const plotLeft = 70;
        const plotRight = 680;
        const plotTop = 30;
        const plotBottom = 285;

        const xMinimum = -5;
        const xMaximum = 5;
        const zMinimum = -10;
        const zMaximum = 10;

        const columns = 24;
        const rows = 14;

        const cellWidth =
            (plotRight - plotLeft) / columns;

        const cellHeight =
            (plotBottom - plotTop) / rows;

        const pressureValues = [];

        for (let row = 0; row < rows; row++) {

            for (let column = 0; column < columns; column++) {

                const x =
                    xMinimum +
                    (
                        (column + 0.5) / columns
                    ) *
                    (xMaximum - xMinimum);

                const z =
                    zMaximum -
                    (
                        (row + 0.5) / rows
                    ) *
                    (zMaximum - zMinimum);

                pressureValues.push(
                    calculatePressure({
                        ...parameters,
                        x,
                        z
                    })
                );
            }
        }

        const minimum =
            Math.min(...pressureValues);

        const maximum =
            Math.max(...pressureValues);

        const gridMarkup = [];

        for (let row = 0; row < rows; row++) {

            for (
                let column = 0;
                column < columns;
                column++
            ) {

                const x =
                    xMinimum +
                    (
                        (column + 0.5) / columns
                    ) *
                    (xMaximum - xMinimum);

                const z =
                    zMaximum -
                    (
                        (row + 0.5) / rows
                    ) *
                    (zMaximum - zMinimum);

                const pressure =
                    calculatePressure({
                        ...parameters,
                        x,
                        z
                    });

                gridMarkup.push(
                    `<rect x="${(
                        plotLeft +
                        column * cellWidth
                    ).toFixed(2)}" ` +
                    `y="${(
                        plotTop +
                        row * cellHeight
                    ).toFixed(2)}" ` +
                    `width="${cellWidth.toFixed(2)}" ` +
                    `height="${cellHeight.toFixed(2)}" ` +
                    `fill="${pressureFieldColor(
                        pressure,
                        minimum,
                        maximum
                    )}"/>`
                );

            }
        }

        surfaceGrid.innerHTML =
            gridMarkup.join("");

        const xScale =
            x =>
                plotLeft +
                (
                    (x - xMinimum) /
                    (xMaximum - xMinimum)
                ) *
                (plotRight - plotLeft);

        const zScale =
            z =>
                plotBottom -
                (
                    (z - zMinimum) /
                    (zMaximum - zMinimum)
                ) *
                (plotBottom - plotTop);

        const sampleX =
            Math.max(
                xMinimum,
                Math.min(xMaximum, parameters.x)
            );

        const sampleZ =
            Math.max(
                zMinimum,
                Math.min(zMaximum, parameters.z)
            );

        const markerX =
            xScale(sampleX);

        const markerY =
            zScale(sampleZ);

        surfaceAxes.innerHTML =
            `<line class="surface-axis" ` +
            `x1="${plotLeft}" y1="${plotBottom}" ` +
            `x2="${plotRight}" y2="${plotBottom}"/>` +
            `<line class="surface-axis" ` +
            `x1="${plotLeft}" y1="${plotTop}" ` +
            `x2="${plotLeft}" y2="${plotBottom}"/>` +
            `<text class="surface-label" ` +
            `x="${plotLeft}" y="${plotBottom + 20}" ` +
            `text-anchor="start">x = -5 m</text>` +
            `<text class="surface-label" ` +
            `x="${plotRight}" y="${plotBottom + 20}" ` +
            `text-anchor="end">x = 5 m</text>` +
            `<text class="surface-label" ` +
            `x="${plotLeft - 12}" y="${plotTop + 4}" ` +
            `text-anchor="end">z = 10 m</text>` +
            `<text class="surface-label" ` +
            `x="${plotLeft - 12}" y="${plotBottom + 4}" ` +
            `text-anchor="end">z = -10 m</text>` +
            `<text class="surface-label" ` +
            `x="${(plotLeft + plotRight) / 2}" ` +
            `y="${plotBottom + 42}" ` +
            `text-anchor="middle">x position (m)</text>` +
            `<text class="surface-label" ` +
            `x="18" y="${(plotTop + plotBottom) / 2}" ` +
            `text-anchor="middle" ` +
            `transform="rotate(-90 18 ${(plotTop + plotBottom) / 2})">` +
            `z position (m)</text>`;

        surfaceMarker.innerHTML =
            `<circle class="surface-marker" ` +
            `cx="${markerX.toFixed(2)}" ` +
            `cy="${markerY.toFixed(2)}" r="7"/>` +
            `<text class="surface-label" ` +
            `x="${markerX + 11}" ` +
            `y="${markerY - 11}">sample</text>`;
    }


    function updateCalculusComparison(comparison) {

        const table =
            calculusPage.querySelector(
                "#calculusComparisonTable"
            );

        const labels = {
            dPdx: "∂P/∂x",
            dPdy: "∂P/∂y",
            dPdz: "∂P/∂z",
            dPdt: "∂P/∂t"
        };

        table.innerHTML =
            Object.entries(comparison)
                .map(([variable, values]) =>
                    `<tr>` +
                    `<td>${labels[variable]}</td>` +
                    `<td>${formatCalculusNumber(
                        values.analytical,
                        6
                    )}</td>` +
                    `<td>${formatCalculusNumber(
                        values.numerical,
                        6
                    )}</td>` +
                    `<td>${formatCalculusNumber(
                        values.absoluteError,
                        9
                    )}</td>` +
                    `</tr>`
                )
                .join("");
    }


    function showCalculusStatus(type, message) {

        const status =
            calculusPage.querySelector(
                "#calculusStatus"
            );

        status.className =
            `simulation-status ${type}`;

        status.textContent = message;
    }


    function updateCalculusLaboratory() {

        try {

            const parameters =
                getCalculusParameters();

            const pressureParameters = {
                surfacePressure:
                    parameters.surfacePressure,
                density:
                    parameters.density,
                gravity:
                    parameters.gravity,
                xGradient:
                    parameters.xGradient,
                yGradient:
                    parameters.yGradient,
                timeRate:
                    parameters.timeRate,
                x:
                    parameters.x,
                y:
                    parameters.y,
                z:
                    parameters.z,
                t:
                    parameters.t
            };

            const pressure =
                calculatePressure(
                    pressureParameters
                );

            const derivatives =
                calculateAnalyticalPressureDerivatives(
                    pressureParameters
                );

            const gradient =
                calculateCalculusPressureGradient(
                    pressureParameters
                );

            const comparison =
                comparePressureDerivatives({
                    pressureParameters,
                    spatialStep:
                        parameters.spatialStep,
                    timeStep:
                        parameters.timeStep
                });

            calculusPage.querySelector(
                "#samplePressure"
            ).textContent =
                formatCalculusNumber(pressure, 2);

            calculusPage.querySelector(
                "#gradientMagnitude"
            ).textContent =
                formatCalculusNumber(
                    gradient.magnitude,
                    3
                );

            calculusPage.querySelector(
                "#gradientDirection"
            ).textContent =
                `(${formatCalculusNumber(
                    gradient.direction.x,
                    3
                )}, ${formatCalculusNumber(
                    gradient.direction.y,
                    3
                )}, ${formatCalculusNumber(
                    gradient.direction.z,
                    3
                )})`;

            calculusPage.querySelector(
                "#dPdxResult"
            ).textContent =
                formatCalculusNumber(
                    derivatives.dPdx,
                    4
                );

            calculusPage.querySelector(
                "#dPdyResult"
            ).textContent =
                formatCalculusNumber(
                    derivatives.dPdy,
                    4
                );

            calculusPage.querySelector(
                "#dPdzResult"
            ).textContent =
                formatCalculusNumber(
                    derivatives.dPdz,
                    4
                );

            calculusPage.querySelector(
                "#dPdtResult"
            ).textContent =
                formatCalculusNumber(
                    derivatives.dPdt,
                    4
                );

            updateCalculusComparison(comparison);
            updatePressureSurface(parameters);

            showCalculusStatus(
                "success",
                "Pressure field updated."
            );

        } catch (error) {

            showCalculusStatus(
                "error",
                error instanceof Error
                    ? error.message
                    : "The calculus model could not be updated."
            );
        }
    }


    calculusInputs.forEach(input => {

        input.addEventListener("input", () => {

            const parameterName =
                input.dataset.calculusParam;

            const rangeInput =
                getCalculusInput(parameterName, "range");

            const numberInput =
                getCalculusInput(parameterName, "number");

            if (input.type === "range") {

                numberInput.value =
                    rangeInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else if (
                numberInput.value !== "" &&
                numberInput.checkValidity()
            ) {

                rangeInput.value =
                    numberInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else {

                numberInput.setAttribute(
                    "aria-invalid",
                    "true"
                );
            }

            updateCalculusLaboratory();
        });
    });


    updateCalculusLaboratory();
}


// =====================================
// PHASE 4.9 - EDUCATIONAL CFD LABORATORY
// =====================================

const cfdPage =
    document.getElementById("cfd");

if (cfdPage) {

    const cfdInputs =
        cfdPage.querySelectorAll(
            "[data-cfd-param]"
        );

    const cfdParameterNames = [
        ...new Set(
            [...cfdInputs].map(
                input => input.dataset.cfdParam
            )
        )
    ];


    function getCfdInput(parameterName, inputType) {

        return cfdPage.querySelector(
            `input[type="${inputType}"]` +
            `[data-cfd-param="${parameterName}"]`
        );
    }


    function getCfdParameters() {

        const parameters = {};

        for (const parameterName of cfdParameterNames) {

            const numberInput =
                getCfdInput(parameterName, "number");

            if (
                numberInput.value === "" ||
                !numberInput.checkValidity()
            ) {
                throw new Error(
                    `Enter a valid value for ${parameterName}.`
                );
            }

            const value =
                Number(numberInput.value);

            if (!Number.isFinite(value)) {
                throw new Error(
                    `Enter a finite value for ${parameterName}.`
                );
            }

            parameters[parameterName] = value;
        }

        return parameters;
    }


    function formatCfdNumber(
        value,
        maximumFractionDigits = 3
    ) {

        return new Intl.NumberFormat("en-US", {
            maximumFractionDigits
        }).format(value);
    }


    function cfdPressureColor(
        value,
        minimum,
        maximum
    ) {

        const range =
            maximum - minimum;

        const normalized =
            range > 0
                ? (value - minimum) / range
                : 0.5;

        const lightness =
            24 + normalized * 43;

        return `hsl(210, 85%, ${lightness}%)`;
    }


    function showCfdStatus(type, message) {

        const status =
            cfdPage.querySelector("#cfdStatus");

        status.className =
            `simulation-status ${type}`;

        status.textContent = message;
    }


    function updateCfdField(result) {

        const pressureGrid =
            cfdPage.querySelector(
                "#cfdPressureGrid"
            );

        const streamlines =
            cfdPage.querySelector(
                "#cfdStreamlines"
            );

        const velocityVectors =
            cfdPage.querySelector(
                "#cfdVelocityVectors"
            );

        const axes =
            cfdPage.querySelector(
                "#cfdAxes"
            );

        const obstacle =
            cfdPage.querySelector(
                "#cfdObstacle"
            );

        const plotLeft = 55;
        const plotRight = 720;
        const plotTop = 25;
        const plotBottom = 330;

        const domainWidth =
            result.domain.width;

        const domainHeight =
            result.domain.height;

        const xScale =
            x =>
                plotLeft +
                (
                    x / domainWidth
                ) *
                (plotRight - plotLeft);

        const yScale =
            y =>
                plotBottom -
                (
                    y / domainHeight
                ) *
                (plotBottom - plotTop);

        const cellWidth =
            (
                result.grid.dx /
                domainWidth
            ) *
            (plotRight - plotLeft);

        const cellHeight =
            (
                result.grid.dy /
                domainHeight
            ) *
            (plotBottom - plotTop);

        const pressureMinimum =
            result.statistics.minimumPressure;

        const pressureMaximum =
            result.statistics.maximumPressure;

        const pressureMarkup = [];

        for (
            let row = 0;
            row < result.grid.rows;
            row++
        ) {

            for (
                let column = 0;
                column < result.grid.columns;
                column++
            ) {

                if (
                    result.obstacleMask[row][column]
                ) {
                    continue;
                }

                const x =
                    column * result.grid.dx;

                const y =
                    row * result.grid.dy;

                pressureMarkup.push(
                    `<rect x="${xScale(x).toFixed(2)}" ` +
                    `y="${(
                        yScale(y + result.grid.dy)
                    ).toFixed(2)}" ` +
                    `width="${cellWidth.toFixed(2)}" ` +
                    `height="${cellHeight.toFixed(2)}" ` +
                    `fill="${cfdPressureColor(
                        result.pressure[row][column],
                        pressureMinimum,
                        pressureMaximum
                    )}"/>`
                );
            }
        }

        pressureGrid.innerHTML =
            pressureMarkup.join("");

        const targetValues = [];

        const maximumStreamfunction =
            result.u[0].length > 0
                ? result.streamfunction[
                    result.grid.rows - 1
                ][0]
                : 0;

        for (let i = 1; i <= 9; i++) {

            targetValues.push(
                maximumStreamfunction *
                i /
                10
            );
        }

        const streamlineSegments =
            extractStreamlineSegments({
                streamfunction:
                    result.streamfunction,
                targetValues,
                dx:
                    result.grid.dx,
                dy:
                    result.grid.dy
            });

        streamlines.innerHTML =
            streamlineSegments.map(segment =>
                `<line class="cfd-streamline" ` +
                `x1="${xScale(segment.x1).toFixed(2)}" ` +
                `y1="${yScale(segment.y1).toFixed(2)}" ` +
                `x2="${xScale(segment.x2).toFixed(2)}" ` +
                `y2="${yScale(segment.y2).toFixed(2)}"/>`
            ).join("");

        const vectorMarkup = [];

        const rowStep = 3;
        const columnStep = 4;

        for (
            let row = 1;
            row < result.grid.rows - 1;
            row += rowStep
        ) {

            for (
                let column = 1;
                column < result.grid.columns - 1;
                column += columnStep
            ) {

                if (
                    result.obstacleMask[row][column]
                ) {
                    continue;
                }

                const u =
                    result.u[row][column];

                const v =
                    result.v[row][column];

                const speed =
                    Math.sqrt(
                        u ** 2 +
                        v ** 2
                    );

                if (speed < 1e-12) {
                    continue;
                }

                const normalized =
                    Math.min(
                        1,
                        speed /
                        result.statistics.maximumSpeed
                    );

                const arrowLength =
                    7 +
                    normalized * 16;

                const svgX =
                    xScale(
                        column * result.grid.dx
                    );

                const svgY =
                    yScale(
                        row * result.grid.dy
                    );

                const svgEndX =
                    svgX +
                    (
                        u / speed
                    ) *
                    arrowLength;

                const svgEndY =
                    svgY -
                    (
                        v / speed
                    ) *
                    arrowLength;

                vectorMarkup.push(
                    `<line class="cfd-vector" ` +
                    `x1="${svgX.toFixed(2)}" ` +
                    `y1="${svgY.toFixed(2)}" ` +
                    `x2="${svgEndX.toFixed(2)}" ` +
                    `y2="${svgEndY.toFixed(2)}"/>`
                );
            }
        }

        velocityVectors.innerHTML =
            vectorMarkup.join("");

        axes.innerHTML =
            `<line class="cfd-axis" ` +
            `x1="${plotLeft}" y1="${plotBottom}" ` +
            `x2="${plotRight}" y2="${plotBottom}"/>` +
            `<line class="cfd-axis" ` +
            `x1="${plotLeft}" y1="${plotTop}" ` +
            `x2="${plotLeft}" y2="${plotBottom}"/>` +
            `<text class="cfd-axis-label" ` +
            `x="${plotLeft}" y="${plotBottom + 18}" ` +
            `text-anchor="start">x = 0 m</text>` +
            `<text class="cfd-axis-label" ` +
            `x="${xScale(domainWidth / 2)}" ` +
            `y="${plotBottom + 18}" ` +
            `text-anchor="middle">x = 5 m</text>` +
            `<text class="cfd-axis-label" ` +
            `x="${plotRight}" y="${plotBottom + 18}" ` +
            `text-anchor="end">x = 10 m</text>` +
            `<text class="cfd-axis-label" ` +
            `x="${plotLeft - 10}" y="${plotTop + 4}" ` +
            `text-anchor="end">y = 6 m</text>` +
            `<text class="cfd-axis-label" ` +
            `x="${plotLeft - 10}" y="${plotBottom + 4}" ` +
            `text-anchor="end">y = 0 m</text>`;

        obstacle.setAttribute(
            "cx",
            xScale(
                result.obstacle.centerX
            ).toFixed(2)
        );

        obstacle.setAttribute(
            "cy",
            yScale(
                result.obstacle.centerY
            ).toFixed(2)
        );

        obstacle.setAttribute(
            "rx",
            (
                result.obstacle.radius /
                domainWidth
            ) *
            (plotRight - plotLeft)
        );

        obstacle.setAttribute(
            "ry",
            (
                result.obstacle.radius /
                domainHeight
            ) *
            (plotBottom - plotTop)
        );

        cfdPage.querySelector(
            "#cfdPressureLegend"
        ).textContent =
            `${formatCfdNumber(
                pressureMinimum,
                0
            )} → ${formatCfdNumber(
                pressureMaximum,
                0
            )} Pa`;
    }


    function updateCfdDiagnostics(result) {

        cfdPage.querySelector(
            "#cfdMaxSpeed"
        ).textContent =
            formatCfdNumber(
                result.statistics.maximumSpeed,
                3
            );

        cfdPage.querySelector(
            "#cfdAverageSpeed"
        ).textContent =
            formatCfdNumber(
                result.statistics.averageSpeed,
                3
            );

        cfdPage.querySelector(
            "#cfdMaxPressure"
        ).textContent =
            formatCfdNumber(
                result.statistics.maximumPressure,
                1
            );

        cfdPage.querySelector(
            "#cfdMinPressure"
        ).textContent =
            formatCfdNumber(
                result.statistics.minimumPressure,
                1
            );

        cfdPage.querySelector(
            "#cfdContinuity"
        ).textContent =
            formatCfdNumber(
                result.continuity.average,
                9
            );

        cfdPage.querySelector(
            "#cfdConvergence"
        ).textContent =
            result.solver.converged
                ? "Converged"
                : "Not converged";

        cfdPage.querySelector(
            "#cfdIterations"
        ).textContent =
            `iterations ${result.solver.iterations}`;
    }


    function updateCfdLaboratory() {

        try {

            const parameters =
                getCfdParameters();

            const result =
                solveCfdDemonstration({
                    ...parameters,
                    gridColumns: 48,
                    gridRows: 30,
                    domainWidth: 10,
                    domainHeight: 6,
                    tolerance: 1e-7,
                    maxIterations: 1200
                });

            updateCfdField(result);
            updateCfdDiagnostics(result);

            showCfdStatus(
                result.solver.converged
                    ? "success"
                    : "error",
                result.solver.converged
                    ? `Field solved — ${result.solver.iterations} Jacobi iterations.`
                    : "The iteration did not converge. Reduce the obstacle radius or try again."
            );

        } catch (error) {

            showCfdStatus(
                "error",
                error instanceof Error
                    ? error.message
                    : "The CFD demonstration could not be updated."
            );
        }
    }


    cfdInputs.forEach(input => {

        input.addEventListener("input", () => {

            const parameterName =
                input.dataset.cfdParam;

            const rangeInput =
                getCfdInput(parameterName, "range");

            const numberInput =
                getCfdInput(parameterName, "number");

            if (input.type === "range") {

                numberInput.value =
                    rangeInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else if (
                numberInput.value !== "" &&
                numberInput.checkValidity()
            ) {

                rangeInput.value =
                    numberInput.value;

                numberInput.removeAttribute(
                    "aria-invalid"
                );

            } else {

                numberInput.setAttribute(
                    "aria-invalid",
                    "true"
                );
            }

            updateCfdLaboratory();
        });
    });


    cfdPage.querySelector(
        "#cfdRunButton"
    ).addEventListener(
        "click",
        updateCfdLaboratory
    );


    updateCfdLaboratory();
}
