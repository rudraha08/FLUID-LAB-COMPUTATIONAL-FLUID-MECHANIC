# FLUID LAB
### Interactive Computational Fluid Mechanics & Pressure Distribution Simulator

An interactive, browser-based fluid mechanics simulation laboratory demonstrating the application of mathematical modelling, computational methods and multivariable calculus in fluid mechanics.

---

## Overview

**Fluid Lab** is an educational simulation project designed to explore the physical behaviour of fluids through interactive computational models.

The project combines fundamental principles of fluid mechanics with JavaScript-based numerical calculations to demonstrate how fluid pressure, velocity, viscosity and energy change under different flow conditions.

A major focus of the project is the application of **partial differentiation** in understanding spatial pressure distribution and pressure gradients within a fluid domain.

The objective is to create an accessible virtual laboratory where users can modify physical parameters, observe calculated results and understand the mathematical principles governing fluid behaviour.

## Project Objectives

- Develop an interactive fluid mechanics simulation using web technologies.
- Demonstrate hydrostatic pressure distribution across a fluid domain.
- Explore the continuity equation and conservation of mass.
- Visualise the relationship between pressure, velocity and elevation using Bernoulli's equation.
- Investigate viscosity, Reynolds number and flow classification.
- Demonstrate the application of partial differentiation and pressure gradients.
- Establish a foundation for numerical computational fluid dynamics (CFD).

## Key Modules

### 1. Hydrostatics

Explores pressure distribution in stationary fluids.

**Features:**
- Hydrostatic pressure calculation.
- Gauge and absolute pressure.
- Pressure distribution across a two-dimensional domain.
- Pressure gradient calculation.
- Spatial partial derivatives.

**Governing equation:**

\[
P=P_0+\rho gh
\]

### 2. Fluid Dynamics

Demonstrates the relationship between pipe geometry, flow velocity and volumetric flow rate.

**Features:**
- Circular pipe cross-sectional area.
- Volumetric flow rate.
- Inlet and outlet velocity calculations.
- Variable-area pipe analysis.

**Governing equation:**

\[
A_1v_1=A_2v_2
\]

### 3. Bernoulli's Equation

Investigates the conservation of mechanical energy in ideal fluid flow.

**Features:**
- Dynamic pressure.
- Static pressure calculations.
- Elevation-related pressure contribution.
- Energy conservation analysis.

**Governing equation:**

\[
P+\frac12\rho v^2+\rho gz=C
\]

### 4. Viscosity and Reynolds Number

Explores the influence of internal fluid friction on flow behaviour.

**Features:**
- Dynamic and kinematic viscosity.
- Reynolds number calculation.
- Laminar, transitional and turbulent flow classification.
- Darcy friction factor.
- Darcy-Weisbach pressure and head loss.

**Governing equations:**

\[
Re=\frac{\rho vD}{\mu}
\]

\[
h_f=f\frac{L}{D}\frac{v^2}{2g}
\]

### 5. Unified Simulation Engine

Integrates the individual physics modules into a connected computational model.

**Features:**
- Fluid property inputs.
- Pipe geometry parameters.
- Segmented pipe calculations.
- Velocity and pressure analysis.
- Reynolds number and flow classification.
- Frictional head loss.
- Extended Bernoulli pressure calculations.

### 6. Calculus Laboratory — Planned Development

This module focuses on the mathematical relationship between multivariable calculus and fluid mechanics.
Proposed features include:

Pressure as a multivariable function.

Partial derivatives along spatial coordinates.

Pressure gradient vectors.

Numerical differentiation.

Analytical and numerical derivative comparison.

Interactive pressure surface visualisation.

7. CFD Laboratory — Planned Development

An educational computational fluid dynamics module intended to explore numerical representations of fluid flow.

Proposed features include:

Two-dimensional velocity fields.

Pressure field visualisation.

Streamlines and velocity vectors.

Boundary conditions.

Numerical discretisation.

Introduction to the incompressible Navier-Stokes equations.

Mathematical Foundation

The project uses fundamental equations from fluid mechanics and multivariable calculus.

Hydrostatic Pressure

[
P=P_0+\rho gh
]

Continuity Equation

[
\nabla\cdot\vec{v}=0
]

For a one-dimensional incompressible pipe:

[
A_1v_1=A_2v_2
]

Bernoulli's Equation

[
P+\frac12\rho v^2+\rho gz=C
]

Reynolds Number

[
Re=\frac{\rho vD}{\mu}
]

Darcy-Weisbach Equation

[
\Delta P=f\frac{L}{D}\frac{\rho v^2}{2}
]

Pressure Gradient

[
\nabla P=
\frac{\partial P}{\partial x}\hat{i}
+
\frac{\partial P}{\partial y}\hat{j}
+
\frac{\partial P}{\partial z}\hat{k}
]

These equations form the mathematical foundation of the computational models.

Technology Stack

Technology

Purpose

HTML5

Website structure

CSS3

Interface design and styling

JavaScript ES6+

Physics calculations and simulation logic

Chart.js (planned)

Interactive scientific graphs

VS Code

Development environment

Chrome DevTools

Testing and debugging

GitHub

Version control and source code

Vercel

Website deployment

Project Structure

FLUID-LAB/
│
├── index.html
│
├── css/
│   └── main.css
│
├── js/
│   ├── main.js
│   │
│   └── physics/
│       ├── hydrostatics.js
│       ├── fluidDynamics.js
│       ├── bernoulli.js
│       ├── viscosity.js
│       └── simulationEngine.js
│
└── README.md

Additional directories and modules may be introduced as the simulation develops.

Modelling Assumptions and Limitations

The initial integrated pipe-flow model uses the following assumptions:

Steady-state flow.

Incompressible fluid.

Constant fluid density.

Circular pipe geometry.

One-dimensional average flow velocity.

Darcy-Weisbach friction loss.

Segmented calculations for variable pipe geometry.

The initial models are educational engineering approximations rather than a complete industrial CFD solver.

Transitional flow requires special treatment because friction-factor correlations are less reliable in this regime.

The project will distinguish between analytical models, simplified numerical demonstrations and fully developed numerical solvers.

Installation and Local Setup

Prerequisites

Visual Studio Code.

Google Chrome or another modern browser.

Git (optional, for version control).

Steps

Clone the repository:

git clone YOUR_REPOSITORY_URL

Open the project folder in VS Code.

Start a local development server using the Live Server extension or another static HTTP server.

Open the local website in your browser.

Open Chrome Developer Tools to inspect simulation outputs and identify JavaScript errors.

Note: The project uses JavaScript ES modules, so it should be served through a local HTTP server rather than opened directly using the file:// protocol.

Validation and Testing

The physics modules have been developed with individual mathematical validation tests.

The initial validation includes:

Hydrostatic pressure reference calculations.

Pressure distribution across a computational grid.

Numerical partial derivative checks.

Continuity equation verification.

Bernoulli energy conservation.

Reynolds number calculations.

Laminar and turbulent flow classification.

Darcy-Weisbach pressure loss.

Integrated pipe-flow calculations.

Validation uses analytical reference values and numerical tolerances to account for floating-point precision.

Future Scope

Potential improvements include:

Interactive three-dimensional pressure distribution.

Real-time pressure and velocity heatmaps.

Animated fluid particle movement.

Advanced numerical differentiation.

Numerical solutions of simplified Navier-Stokes equations.

More detailed CFD visualisation.

Comparison between different fluids and pipe geometries.

Simulation data export in CSV format.

Interactive mathematical explanations.

Additional fluid mechanics experiments.

Applications

The concepts demonstrated by Fluid Lab have relevance to:

Mechanical engineering.

Aerospace engineering.

Civil and hydraulic engineering.

Pipe network analysis.

Fluid transport systems.

Computational physics.

Numerical modelling.

Engineering mathematics education.

Author and Development

Project: Fluid Lab — Interactive Computational Fluid Mechanics Simulator

Development approach: Modular, physics-based web simulation.

Development tools: HTML, CSS, JavaScript and VS Code.

Hosting: Vercel (planned/final deployment).

This project is being developed as an educational engineering initiative to explore the intersection of fluid mechanics, mathematical modelling, programming and computational simulation.

Acknowledgement

Fluid Lab is developed with the assistance of AI-based programming tools for code generation, debugging and technical learning. Mathematical models, implementation decisions and validation are progressively examined as part of the development process.

Fluid Lab — Bringing Fluid Mechanics and Computational Mathematics into an Interactive Virtual Laboratory.
