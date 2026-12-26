/*
    FLUID LAB
    PHASE 4.9 - EDUCATIONAL 2D CFD DEMONSTRATION

    Solves a streamfunction Laplace equation with a Jacobi iteration.
    The velocity field is derived from the streamfunction, so continuity
    is enforced by construction. This is potential-flow-like education,
    not a Navier-Stokes solver and not an industrial CFD model.
*/


function validateCfdParameters({
    inletVelocity,
    density,
    inletPressure,
    obstacleRadius
}) {

    if (
        !Number.isFinite(inletVelocity) ||
        inletVelocity <= 0 ||
        !Number.isFinite(density) ||
        density <= 0 ||
        !Number.isFinite(inletPressure) ||
        inletPressure < 0 ||
        !Number.isFinite(obstacleRadius) ||
        obstacleRadius <= 0
    ) {
        throw new Error(
            "Invalid CFD demonstration parameters."
        );
    }
}


function createGrid(rows, columns, initialValue) {

    return Array.from(
        { length: rows },
        () =>
            Array(columns).fill(initialValue)
    );
}


function copyGrid(grid) {

    return grid.map(row => [...row]);
}


function applyStreamfunctionBoundary({
    streamfunction,
    inletVelocity,
    domainHeight,
    dy,
    obstacleMask,
    obstacleCenterY,
    obstacleRadius,
    obstacleCenterX,
    dx
}) {

    const rows = streamfunction.length;
    const columns = streamfunction[0].length;

    for (let row = 0; row < rows; row++) {

        const y = row * dy;

        streamfunction[row][0] =
            inletVelocity * y;

        streamfunction[row][columns - 1] =
            inletVelocity * y;
    }

    for (let column = 0; column < columns; column++) {

        streamfunction[0][column] = 0;
        streamfunction[rows - 1][column] =
            inletVelocity * domainHeight;
    }

    const obstacleStreamfunction =
        inletVelocity * obstacleCenterY;

    for (let row = 0; row < rows; row++) {

        for (
            let column = 0;
            column < columns;
            column++
        ) {

            const x = column * dx;
            const y = row * dy;

            const distance =
                Math.sqrt(
                    (x - obstacleCenterX) ** 2 +
                    (y - obstacleCenterY) ** 2
                );

            if (distance <= obstacleRadius) {

                obstacleMask[row][column] = true;

                streamfunction[row][column] =
                    obstacleStreamfunction;
            }
        }
    }
}


function solveStreamfunction({
    streamfunction,
    obstacleMask,
    dx,
    dy,
    tolerance,
    maxIterations
}) {

    const rows = streamfunction.length;
    const columns = streamfunction[0].length;

    const dxSquared = dx ** 2;
    const dySquared = dy ** 2;

    const denominator =
        2 * (dxSquared + dySquared);

    let iterations = 0;
    let maximumChange = Infinity;

    while (
        iterations < maxIterations &&
        maximumChange > tolerance
    ) {

        const previous =
            copyGrid(streamfunction);

        maximumChange = 0;

        for (let row = 1; row < rows - 1; row++) {

            for (
                let column = 1;
                column < columns - 1;
                column++
            ) {

                if (obstacleMask[row][column]) {
                    continue;
                }

                const updated =
                    (
                        dySquared *
                        (
                            previous[row][column - 1] +
                            previous[row][column + 1]
                        ) +
                        dxSquared *
                        (
                            previous[row - 1][column] +
                            previous[row + 1][column]
                        )
                    ) /
                    denominator;

                const change =
                    Math.abs(
                        updated -
                        streamfunction[row][column]
                    );

                streamfunction[row][column] =
                    updated;

                maximumChange =
                    Math.max(
                        maximumChange,
                        change
                    );
            }
        }

        iterations++;
    }

    return {
        iterations,
        maximumChange,
        converged:
            maximumChange <= tolerance
    };
}


function calculateVelocityField({
    streamfunction,
    obstacleMask,
    dx,
    dy
}) {

    const rows = streamfunction.length;
    const columns = streamfunction[0].length;

    const u = createGrid(rows, columns, 0);
    const v = createGrid(rows, columns, 0);

    for (let row = 0; row < rows; row++) {

        for (
            let column = 0;
            column < columns;
            column++
        ) {

            if (obstacleMask[row][column]) {
                continue;
            }

            if (row === 0) {

                u[row][column] =
                    (
                        streamfunction[row + 1][column] -
                        streamfunction[row][column]
                    ) /
                    dy;

            } else if (row === rows - 1) {

                u[row][column] =
                    (
                        streamfunction[row][column] -
                        streamfunction[row - 1][column]
                    ) /
                    dy;

            } else {

                u[row][column] =
                    (
                        streamfunction[row + 1][column] -
                        streamfunction[row - 1][column]
                    ) /
                    (2 * dy);
            }

            if (column === 0) {

                v[row][column] =
                    -(
                        streamfunction[row][column + 1] -
                        streamfunction[row][column]
                    ) /
                    dx;

            } else if (column === columns - 1) {

                v[row][column] =
                    -(
                        streamfunction[row][column] -
                        streamfunction[row][column - 1]
                    ) /
                    dx;

            } else {

                v[row][column] =
                    -(
                        streamfunction[row][column + 1] -
                        streamfunction[row][column - 1]
                    ) /
                    (2 * dx);
            }
        }
    }

    return {
        u,
        v
    };
}


function calculatePressureField({
    u,
    v,
    obstacleMask,
    density,
    inletPressure,
    inletVelocity
}) {

    const rows = u.length;
    const columns = u[0].length;

    const pressure =
        createGrid(rows, columns, inletPressure);

    for (let row = 0; row < rows; row++) {

        for (
            let column = 0;
            column < columns;
            column++
        ) {

            if (obstacleMask[row][column]) {

                pressure[row][column] =
                    inletPressure +
                    0.5 *
                    density *
                    inletVelocity ** 2;

                continue;
            }

            const speedSquared =
                u[row][column] ** 2 +
                v[row][column] ** 2;

            pressure[row][column] =
                inletPressure +
                0.5 *
                density *
                (
                    inletVelocity ** 2 -
                    speedSquared
                );
        }
    }

    return pressure;
}


function calculateContinuityResidual({
    u,
    v,
    obstacleMask,
    dx,
    dy
}) {

    const rows = u.length;
    const columns = u[0].length;

    let residualSum = 0;
    let residualCount = 0;
    let maximumResidual = 0;

    for (
        let row = 1;
        row < rows - 1;
        row++
    ) {

        for (
            let column = 1;
            column < columns - 1;
            column++
        ) {

            if (obstacleMask[row][column]) {
                continue;
            }

            const adjacentToObstacle =
                obstacleMask[row - 1][column] ||
                obstacleMask[row + 1][column] ||
                obstacleMask[row][column - 1] ||
                obstacleMask[row][column + 1];

            if (adjacentToObstacle) {
                continue;
            }

            const duDx =
                (
                    u[row][column + 1] -
                    u[row][column - 1]
                ) /
                (2 * dx);

            const dvDy =
                (
                    v[row + 1][column] -
                    v[row - 1][column]
                ) /
                (2 * dy);

            const residual =
                Math.abs(
                    duDx + dvDy
                );

            residualSum += residual;
            residualCount++;
            maximumResidual =
                Math.max(
                    maximumResidual,
                    residual
                );
        }
    }

    return {
        average:
            residualCount > 0
                ? residualSum / residualCount
                : 0,
        maximum:
            maximumResidual
    };
}


export function solveCfdDemonstration({
    inletVelocity,
    density,
    inletPressure,
    obstacleRadius,
    gridColumns = 48,
    gridRows = 30,
    domainWidth = 10,
    domainHeight = 6,
    tolerance = 1e-8,
    maxIterations = 1200
}) {

    validateCfdParameters({
        inletVelocity,
        density,
        inletPressure,
        obstacleRadius
    });

    if (
        !Number.isInteger(gridColumns) ||
        gridColumns < 10 ||
        !Number.isInteger(gridRows) ||
        gridRows < 10 ||
        !Number.isFinite(domainWidth) ||
        domainWidth <= 0 ||
        !Number.isFinite(domainHeight) ||
        domainHeight <= 0 ||
        !Number.isFinite(tolerance) ||
        tolerance <= 0 ||
        !Number.isInteger(maxIterations) ||
        maxIterations < 1
    ) {
        throw new Error(
            "Invalid CFD grid parameters."
        );
    }

    const obstacleCenterX =
        domainWidth / 2;

    const obstacleCenterY =
        domainHeight / 2;

    if (
        obstacleRadius >=
        Math.min(
            domainWidth,
            domainHeight
        ) / 2
    ) {
        throw new Error(
            "Obstacle radius is too large for the domain."
        );
    }

    const dx =
        domainWidth /
        (gridColumns - 1);

    const dy =
        domainHeight /
        (gridRows - 1);

    const streamfunction =
        createGrid(
            gridRows,
            gridColumns,
            0
        );

    const obstacleMask =
        createGrid(
            gridRows,
            gridColumns,
            false
        );

    for (
        let row = 0;
        row < gridRows;
        row++
    ) {

        for (
            let column = 0;
            column < gridColumns;
            column++
        ) {

            streamfunction[row][column] =
                inletVelocity * row * dy;
        }
    }

    applyStreamfunctionBoundary({
        streamfunction,
        inletVelocity,
        domainHeight,
        dy,
        obstacleMask,
        obstacleCenterY,
        obstacleRadius,
        obstacleCenterX,
        dx
    });

    const solver =
        solveStreamfunction({
            streamfunction,
            obstacleMask,
            dx,
            dy,
            tolerance,
            maxIterations
        });

    const velocity =
        calculateVelocityField({
            streamfunction,
            obstacleMask,
            dx,
            dy
        });

    const pressure =
        calculatePressureField({
            u: velocity.u,
            v: velocity.v,
            obstacleMask,
            density,
            inletPressure,
            inletVelocity
        });

    const continuity =
        calculateContinuityResidual({
            u: velocity.u,
            v: velocity.v,
            obstacleMask,
            dx,
            dy
        });

    let maximumSpeed = 0;
    let speedSum = 0;
    let speedCount = 0;
    let maximumPressure = -Infinity;
    let minimumPressure = Infinity;

    for (
        let row = 0;
        row < gridRows;
        row++
    ) {

        for (
            let column = 0;
            column < gridColumns;
            column++
        ) {

            if (obstacleMask[row][column]) {
                continue;
            }

            const speed =
                Math.sqrt(
                    velocity.u[row][column] ** 2 +
                    velocity.v[row][column] ** 2
                );

            maximumSpeed =
                Math.max(
                    maximumSpeed,
                    speed
                );

            speedSum += speed;
            speedCount++;

            maximumPressure =
                Math.max(
                    maximumPressure,
                    pressure[row][column]
                );

            minimumPressure =
                Math.min(
                    minimumPressure,
                    pressure[row][column]
                );
        }
    }

    return {
        status:
            solver.converged
                ? "success"
                : "not-converged",
        model:
            "Educational 2D potential-flow-like streamfunction",
        domain: {
            width: domainWidth,
            height: domainHeight
        },
        grid: {
            columns: gridColumns,
            rows: gridRows,
            dx,
            dy
        },
        obstacle: {
            centerX: obstacleCenterX,
            centerY: obstacleCenterY,
            radius: obstacleRadius
        },
        streamfunction,
        u: velocity.u,
        v: velocity.v,
        pressure,
        obstacleMask,
        solver: {
            iterations:
                solver.iterations,
            maximumChange:
                solver.maximumChange,
            converged:
                solver.converged
        },
        continuity,
        statistics: {
            maximumSpeed,
            averageSpeed:
                speedCount > 0
                    ? speedSum / speedCount
                    : 0,
            maximumPressure,
            minimumPressure
        }
    };
}


function interpolateCrossing(
    valueA,
    valueB,
    target
) {

    const difference =
        valueB - valueA;

    if (Math.abs(difference) < 1e-12) {
        return 0.5;
    }

    return (
        (target - valueA) /
        difference
    );
}


export function extractStreamlineSegments({
    streamfunction,
    targetValues,
    dx,
    dy
}) {

    if (
        !Array.isArray(targetValues) ||
        targetValues.length === 0 ||
        !Number.isFinite(dx) ||
        dx <= 0 ||
        !Number.isFinite(dy) ||
        dy <= 0
    ) {
        throw new Error(
            "Invalid streamline extraction parameters."
        );
    }

    const rows = streamfunction.length;
    const columns = streamfunction[0].length;

    const segments = [];

    for (const target of targetValues) {

        for (
            let row = 0;
            row < rows - 1;
            row++
        ) {

            for (
                let column = 0;
                column < columns - 1;
                column++
            ) {

                const bottomLeft =
                    streamfunction[row][column];

                const bottomRight =
                    streamfunction[row][column + 1];

                const topRight =
                    streamfunction[row + 1][column + 1];

                const topLeft =
                    streamfunction[row + 1][column];

                const values = [
                    bottomLeft,
                    bottomRight,
                    topRight,
                    topLeft
                ];

                const above =
                    values.map(
                        value => value >= target
                    );

                const caseIndex =
                    (
                        above[0] ? 1 : 0
                    ) +
                    (
                        above[1] ? 2 : 0
                    ) +
                    (
                        above[2] ? 4 : 0
                    ) +
                    (
                        above[3] ? 8 : 0
                    );

                if (
                    caseIndex === 0 ||
                    caseIndex === 15
                ) {
                    continue;
                }

                const edges = {};

                const bottomFraction =
                    interpolateCrossing(
                        bottomLeft,
                        bottomRight,
                        target
                    );

                const rightFraction =
                    interpolateCrossing(
                        bottomRight,
                        topRight,
                        target
                    );

                const topFraction =
                    interpolateCrossing(
                        topLeft,
                        topRight,
                        target
                    );

                const leftFraction =
                    interpolateCrossing(
                        bottomLeft,
                        topLeft,
                        target
                    );

                edges.bottom = {
                    x:
                        (
                            column +
                            bottomFraction
                        ) * dx,
                    y:
                        row * dy
                };

                edges.right = {
                    x:
                        (column + 1) * dx,
                    y:
                        (
                            row +
                            rightFraction
                        ) * dy
                };

                edges.top = {
                    x:
                        (
                            column +
                            topFraction
                        ) * dx,
                    y:
                        (row + 1) * dy
                };

                edges.left = {
                    x:
                        column * dx,
                    y:
                        (
                            row +
                            leftFraction
                        ) * dy
                };

                const pairMap = {
                    1: [["left", "bottom"]],
                    2: [["bottom", "right"]],
                    3: [["left", "right"]],
                    4: [["right", "top"]],
                    5: [
                        ["bottom", "left"],
                        ["right", "top"]
                    ],
                    6: [["bottom", "top"]],
                    7: [["left", "top"]],
                    8: [["top", "left"]],
                    9: [["left", "right"]],
                    10: [
                        ["bottom", "right"],
                        ["top", "left"]
                    ],
                    11: [["top", "right"]],
                    12: [["left", "right"]],
                    13: [["bottom", "right"]],
                    14: [["bottom", "left"]]
                };

                const pairs =
                    pairMap[caseIndex] || [];

                for (const pair of pairs) {

                    const start =
                        edges[pair[0]];

                    const end =
                        edges[pair[1]];

                    segments.push({
                        target,
                        x1: start.x,
                        y1: start.y,
                        x2: end.x,
                        y2: end.y
                    });
                }
            }
        }
    }

    return segments;
}
