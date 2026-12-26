
/*
    FLUID LAB
    Hydrostatic Pressure Calculation Engine

    Model: Stationary, incompressible fluid
    Assumption: Uniform fluid density and constant gravity
*/

// Calculate gauge pressure at a given depth
export function calculateGaugePressure(
    density,
    gravity,
    depth
) {
    if (density <= 0 || gravity < 0 || depth < 0) {
        throw new Error("Invalid physical parameters.");
    }

    return density * gravity * depth;
}


// Calculate absolute pressure
export function calculateAbsolutePressure(
    surfacePressure,
    density,
    gravity,
    depth
) {
    if (surfacePressure < 0) {
        throw new Error("Surface pressure cannot be negative.");
    }

    const gaugePressure = calculateGaugePressure(
        density,
        gravity,
        depth
    );

    return surfacePressure + gaugePressure;
}


// Calculate pressure at a vertical elevation
// z = 0 represents the free surface.
// Positive z points upwards.

export function calculatePressureAtElevation(
    surfacePressure,
    density,
    gravity,
    z
) {
    if (
        surfacePressure < 0 ||
        density <= 0 ||
        gravity < 0
    ) {
        throw new Error("Invalid physical parameters.");
    }

    return surfacePressure - density * gravity * z;
}


// Calculate the hydrostatic pressure gradient
// Coordinate convention: z points upwards.

export function calculatePressureGradient(
    density,
    gravity
) {
    if (density <= 0 || gravity < 0) {
        throw new Error("Invalid physical parameters.");
    }

    const gradientZ = -density * gravity;

    return {
        x: 0,
        y: 0,
        z: gradientZ,
        magnitude: Math.abs(gradientZ)
    };
}


// Convert pressure into different units

export function convertPressure(pressure) {
    return {
        pascal: pressure,
        kilopascal: pressure / 1000,
        bar: pressure / 100000
    };
}

/*
    FLUID LAB
    PHASE 4.2 - PRESSURE DISTRIBUTION

    Generates a 2D hydrostatic pressure field
    across a rectangular fluid domain.
*/


// Generate evenly spaced coordinates

function createCoordinates(start, end, count) {

    const coordinates = [];

    for (let i = 0; i < count; i++) {

        const fraction = i / (count - 1);

        coordinates.push(
            start + fraction * (end - start)
        );
    }

    return coordinates;
}


// Generate pressure values throughout the fluid domain

export function generatePressureField({
    width,
    depth,
    density,
    gravity,
    surfacePressure = 101325,
    nx = 21,
    nz = 26
}) {

    if (
        !Number.isFinite(width) || width <= 0 ||
        !Number.isFinite(depth) || depth <= 0 ||
        !Number.isFinite(density) || density <= 0 ||
        !Number.isFinite(gravity) || gravity < 0 ||
        !Number.isFinite(surfacePressure) || surfacePressure < 0 ||
        !Number.isInteger(nx) || nx < 2 ||
        !Number.isInteger(nz) || nz < 2
    ) {
        throw new Error("Invalid fluid domain parameters.");
    }

    // X increases from left to right.
    // Z decreases from the surface towards the bottom.

    const xCoordinates = createCoordinates(
        0, width, nx
    );

    const zCoordinates = createCoordinates(
        0, -depth, nz
    );

    const pressure = [];

    // Calculate pressure at every grid point

    for (let j = 0; j < nz; j++) {

        const row = [];

        for (let i = 0; i < nx; i++) {

            const z = zCoordinates[j];

            const pressureValue =
                surfacePressure - density * gravity * z;

            row.push(pressureValue);
        }

        pressure.push(row);
    }

    return {
        xCoordinates,
        zCoordinates,
        pressure,
        nx,
        nz
    };
}


// Calculate numerical derivative along a coordinate axis

function numericalDerivative(values, coordinates, index) {

    const last = values.length - 1;

    if (index === 0) {

        return (
            (values[1] - values[0]) /
            (coordinates[1] - coordinates[0])
        );
    }

    if (index === last) {

        return (
            (values[last] - values[last - 1]) /
            (coordinates[last] - coordinates[last - 1])
        );
    }

    // Central difference for interior points

    return (
        (values[index + 1] - values[index - 1]) /
        (coordinates[index + 1] - coordinates[index - 1])
    );
}


// Calculate partial derivatives at every grid point

export function calculatePressureDerivatives(field) {

    const {
        pressure,
        xCoordinates,
        zCoordinates
    } = field;

    const nz = zCoordinates.length;
    const nx = xCoordinates.length;

    const dPdx = [];
    const dPdz = [];
    const gradientMagnitude = [];

    for (let j = 0; j < nz; j++) {

        const xRow = [];
        const zRow = [];
        const magnitudeRow = [];

        for (let i = 0; i < nx; i++) {

            // Extract the horizontal pressure values
            const horizontalValues = pressure[j];

            // Extract the vertical pressure values
            const verticalValues = pressure.map(
                row => row[i]
            );

            const derivativeX = numericalDerivative(
                horizontalValues,
                xCoordinates,
                i
            );

            const derivativeZ = numericalDerivative(
                verticalValues,
                zCoordinates,
                j
            );

            xRow.push(derivativeX);
            zRow.push(derivativeZ);

            magnitudeRow.push(
                Math.sqrt(
                    derivativeX ** 2 +
                    derivativeZ ** 2
                )
            );
        }

        dPdx.push(xRow);
        dPdz.push(zRow);
        gradientMagnitude.push(magnitudeRow);
    }

    return {
        dPdx,
        dPdz,
        gradientMagnitude
    };
}
