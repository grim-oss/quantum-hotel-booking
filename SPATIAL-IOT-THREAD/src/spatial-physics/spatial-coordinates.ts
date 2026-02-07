// QUANTUM SPATIAL COORDINATES - Beyond Euclidean Geometry
import * as THREE from 'three';
import {
    QuantumState,
    QuantumUncertainty
} from '../../../shared/types/quantum-types';

// Coordinate systems
enum CoordinateSystem {
  CARTESIAN = 'cartesian',
  SPHERICAL = 'spherical',
  CYLINDRICAL = 'cylindrical',
  CURVILINEAR = 'curvilinear',
  QUANTUM_HILBERT = 'hilbert_space'
}

// Quantum coordinate representation
interface QuantumCoordinate {
  position: THREE.Vector3;
  time: number;
  quantumState: QuantumState;
  uncertainty: QuantumUncertainty;
  referenceFrame: ReferenceFrame;
  metric: MetricTensor;
  geodesic: GeodesicPath;
}

// Reference frame with relativistic effects
interface ReferenceFrame {
  id: string;
  velocity: THREE.Vector3;
  acceleration: THREE.Vector3;
  rotation: THREE.Quaternion;
  gravitationalPotential: number;
  isInertial: boolean;
  properTime: number;
  timeDilation: number;
  lengthContraction: number;
}

export class QuantumSpatialCoordinates {
  private coordinateSystems: Map<string, CoordinateSystem> = new Map();
  private transformationMatrices: Map<string, THREE.Matrix4> = new Map();
  private quantumMetrics: Map<string, MetricTensor> = new Map();
  private uncertaintyPrinciple: UncertaintyEngine;
  private relativityEngine: RelativityEngine;
  
  // Quantum spatial parameters
  private readonly SPATIAL_PARAMS = {
    planckLength: 1.616255e-35,
    planckTime: 5.391247e-44,
    minimumUncertainty: 1e-15, // 1 femtometer
    maximumCurvature: 1e52, // Black hole curvature
    coordinatePrecision: 1e-9 // 1 nanometer precision
  };
  
  // Active coordinate transformations
  private activeTransformations: ActiveTransformation[] = [];
  
  constructor(config?: SpatialConfig) {
    // Initialize uncertainty engine
    this.uncertaintyPrinciple = new UncertaintyEngine({
      heisenbergConstant: 1,
      minimumUncertainty: this.SPATIAL_PARAMS.minimumUncertainty
    });
    
    // Initialize relativity engine
    this.relativityEngine = new RelativityEngine({
      speedOfLight: 299792458,
      gravitationalConstant: 6.67430e-11,
      includeQuantumCorrections: true
    });
    
    // Initialize default coordinate systems
    this.initializeCoordinateSystems();
    
    // Initialize quantum metrics
    this.initializeQuantumMetrics();
    
    console.log('📍 Quantum Spatial Coordinates initialized');
  }
  
  /**
   * Initializes all coordinate systems
   */
  private initializeCoordinateSystems(): void {
    // Cartesian (Euclidean) coordinates
    this.coordinateSystems.set('cartesian', CoordinateSystem.CARTESIAN);
    this.transformationMatrices.set('cartesian', new THREE.Matrix4().identity());
    
    // Spherical coordinates (r, θ, φ)
    this.coordinateSystems.set('spherical', CoordinateSystem.SPHERICAL);
    this.transformationMatrices.set('spherical', this.createSphericalTransformation());
    
    // Cylindrical coordinates (ρ, φ, z)
    this.coordinateSystems.set('cylindrical', CoordinateSystem.CYLINDRICAL);
    this.transformationMatrices.set('cylindrical', this.createCylindricalTransformation());
    
    // Curvilinear coordinates (general)
    this.coordinateSystems.set('curvilinear', CoordinateSystem.CURVILINEAR);
    this.transformationMatrices.set('curvilinear', this.createCurvilinearTransformation());
    
    // Quantum Hilbert space coordinates
    this.coordinateSystems.set('hilbert', CoordinateSystem.QUANTUM_HILBERT);
    this.transformationMatrices.set('hilbert', this.createHilbertSpaceTransformation());
  }
  
  /**
   * Creates quantum coordinate with uncertainty
   */
  createQuantumCoordinate(
    position: THREE.Vector3,
    quantumState: QuantumState,
    referenceFrame?: ReferenceFrame
  ): QuantumCoordinate {
    // Calculate quantum uncertainty
    const uncertainty = this.calculateQuantumUncertainty(
      position,
      quantumState
    );
    
    // Get appropriate metric for location
    const metric = this.getMetricAtPosition(position);
    
    // Calculate geodesic through curved spacetime
    const geodesic = this.calculateGeodesic(
      position,
      quantumState.velocity || new THREE.Vector3(0, 0, 0),
      metric
    );
    
    // Create reference frame if not provided
    const frame = referenceFrame || this.createDefaultReferenceFrame(position);
    
    // Apply relativistic effects
    const relativisticFrame = this.applyRelativisticEffects(frame, quantumState);
    
    const quantumCoord: QuantumCoordinate = {
      position: position.clone(),
      time: Date.now(),
      quantumState: quantumState,
      uncertainty: uncertainty,
      referenceFrame: relativisticFrame,
      metric: metric,
      geodesic: geodesic
    };
    
    // Apply coordinate quantization (if at Planck scale)
    this.applyCoordinateQuantization(quantumCoord);
    
    return quantumCoord;
  }
  
  /**
   * Calculates quantum uncertainty for position
   */
  private calculateQuantumUncertainty(
    position: THREE.Vector3,
    quantumState: QuantumState
  ): QuantumUncertainty {
    // Heisenberg uncertainty principle: Δx Δp ≥ ħ/2
    const hbar = 1.054571817e-34;
    
    // Position uncertainty from wavefunction spread
    const positionUncertainty = quantumState.positionSpread || 
      this.estimateWavefunctionSpread(quantumState.wavefunction);
    
    // Momentum uncertainty from Fourier transform
    const momentumUncertainty = hbar / (2 * positionUncertainty);
    
    // Time-energy uncertainty: Δt ΔE ≥ ħ/2
    const energyUncertainty = quantumState.energyUncertainty || 
      this.calculateEnergyUncertainty(quantumState);
    const timeUncertainty = hbar / (2 * energyUncertainty);
    
    // Angular momentum uncertainty
    const angularUncertainty = this.calculateAngularUncertainty(quantumState);
    
    return {
      position: positionUncertainty,
      momentum: momentumUncertainty,
      time: timeUncertainty,
      energy: energyUncertainty,
      angularMomentum: angularUncertainty,
      minimumProduct: hbar / 2,
      saturatesUncertainty: Math.abs(positionUncertainty * momentumUncertainty - hbar/2) < 1e-40
    };
  }
  
  /**
   * Transforms coordinates between systems with quantum corrections
   */
  transformCoordinates(
    coordinate: QuantumCoordinate,
    targetSystem: CoordinateSystem,
    includeQuantumEffects: boolean = true
  ): TransformedCoordinate {
    const sourceSystem = coordinate.referenceFrame.coordinateSystem;
    
    console.log(`🔄 Transforming from ${sourceSystem} to ${targetSystem}`);
    
    // Get transformation matrix
    const transformation = this.getTransformationMatrix(
      sourceSystem,
      targetSystem,
      coordinate.position
    );
    
    // Apply classical transformation
    const classicalResult = this.applyClassicalTransformation(
      coordinate,
      transformation
    );
    
    let quantumResult = classicalResult;
    
    // Apply quantum corrections if requested
    if (includeQuantumEffects) {
      quantumResult = this.applyQuantumCorrections(
        classicalResult,
        coordinate.quantumState
      );
      
      // Apply relativistic corrections
      quantumResult = this.applyRelativisticCorrections(
        quantumResult,
        coordinate.referenceFrame
      );
      
      // Apply gravitational time dilation
      quantumResult = this.applyGravitationalTimeDilation(
        quantumResult,
        coordinate.metric
      );
    }
    
    // Calculate transformation fidelity
    const fidelity = this.calculateTransformationFidelity(
      coordinate,
      quantumResult
    );
    
    return {
      coordinate: quantumResult,
      transformation: transformation,
      sourceSystem: sourceSystem,
      targetSystem: targetSystem,
      fidelity: fidelity,
      quantumCorrections: includeQuantumEffects,
      relativisticEffects: includeQuantumEffects
    };
  }
  
  /**
   * Applies quantum corrections to coordinate transformation
   */
  private applyQuantumCorrections(
    coordinate: QuantumCoordinate,
    quantumState: QuantumState
  ): QuantumCoordinate {
    const correctedCoord = { ...coordinate };
    
    // 1. Quantum fluctuation of spacetime
    const fluctuation = this.calculateSpacetimeFluctuation(
      coordinate.position,
      quantumState
    );
    correctedCoord.position.add(fluctuation.position);
    correctedCoord.time += fluctuation.time;
    
    // 2. Quantum gravity corrections (if at small scales)
    if (coordinate.position.length() < 1e-10) { // Sub-atomic scale
      const gravityCorrection = this.applyQuantumGravityCorrection(
        coordinate,
        quantumState
      );
      correctedCoord.metric = gravityCorrection.metric;
      correctedCoord.geodesic = gravityCorrection.geodesic;
    }
    
    // 3. Entanglement-induced non-locality
    if (quantumState.entangledWith && quantumState.entangledWith.length > 0) {
      const entanglementCorrection = this.applyEntanglementCorrection(
        coordinate,
        quantumState
      );
      correctedCoord.position.add(entanglementCorrection.positionOffset);
      correctedCoord.uncertainty.position += entanglementCorrection.uncertaintyIncrease;
    }
    
    // 4. Wavefunction collapse measurement back-action
    if (quantumState.wasMeasured) {
      const measurementBackAction = this.applyMeasurementBackAction(
        coordinate,
        quantumState
      );
      correctedCoord.uncertainty = measurementBackAction.uncertainty;
    }
    
    return correctedCoord;
  }
  
  /**
   * Calculates geodesic through curved spacetime
   */
  calculateGeodesic(
    startPosition: THREE.Vector3,
    initialVelocity: THREE.Vector3,
    metric: MetricTensor,
    steps: number = 100
  ): GeodesicPath {
    const geodesic: GeodesicPath = {
      points: [],
      properTime: 0,
      coordinateTime: 0,
      curvatureAlongPath: [],
      turningPoints: []
    };
    
    let currentPosition = startPosition.clone();
    let currentVelocity = initialVelocity.clone();
    let currentTime = 0;
    
    for (let i = 0; i < steps; i++) {
      // Store current point
      geodesic.points.push({
        position: currentPosition.clone(),
        time: currentTime,
        velocity: currentVelocity.clone(),
        metric: this.getMetricAtPosition(currentPosition)
      });
      
      // Calculate Christoffel symbols at current position
      const christoffel = this.calculateChristoffelSymbols(
        this.getMetricAtPosition(currentPosition)
      );
      
      // Geodesic equation: d²x^μ/dτ² + Γ^μ_αβ (dx^α/dτ)(dx^β/dτ) = 0
      const acceleration = this.calculateGeodesicAcceleration(
        currentVelocity,
        christoffel
      );
      
      // Update velocity and position
      const timeStep = 0.01; // Small time step
      currentVelocity.add(acceleration.multiplyScalar(timeStep));
      currentPosition.add(currentVelocity.clone().multiplyScalar(timeStep));
      currentTime += timeStep;
      
      // Calculate curvature at new position
      const curvature = this.calculateCurvatureAtPosition(currentPosition);
      geodesic.curvatureAlongPath.push(curvature);
      
      // Check for turning points (where acceleration changes sign)
      if (i > 0) {
        const prevAcceleration = this.calculateGeodesicAcceleration(
          geodesic.points[i-1].velocity,
          this.calculateChristoffelSymbols(geodesic.points[i-1].metric)
        );
        
        if (acceleration.dot(prevAcceleration) < 0) {
          geodesic.turningPoints.push({
            position: currentPosition.clone(),
            time: currentTime,
            curvature: curvature
          });
        }
      }
    }
    
    // Calculate proper time along geodesic
    geodesic.properTime = this.calculateProperTime(geodesic, metric);
    geodesic.coordinateTime = currentTime;
    
    return geodesic;
  }
  
  /**
   * Calculates proper time along geodesic
   */
  private calculateProperTime(
    geodesic: GeodesicPath,
    metric: MetricTensor
  ): number {
    let properTime = 0;
    
    for (let i = 1; i < geodesic.points.length; i++) {
      const point1 = geodesic.points[i-1];
      const point2 = geodesic.points[i];
      
      // Proper time: dτ = √(-g_μν dx^μ dx^ν)
      const dx = new THREE.Vector3().subVectors(
        point2.position,
        point1.position
      );
      const dt = point2.time - point1.time;
      
      // Calculate spacetime interval
      const interval = this.calculateSpacetimeInterval(
        dx,
        dt,
        metric
      );
      
      if (interval < 0) { // Timelike interval
        properTime += Math.sqrt(-interval);
      }
    }
    
    return properTime;
  }
  
  /**
   * Calculates spacetime interval
   */
  private calculateSpacetimeInterval(
    dx: THREE.Vector3,
    dt: number,
    metric: MetricTensor
  ): number {
    // ds² = g_μν dx^μ dx^ν
    let interval = 0;
    
    // Time component
    interval += metric.components[0][0] * dt * dt;
    
    // Space components
    for (let i = 1; i <= 3; i++) {
      for (let j = 1; j <= 3; j++) {
        interval += metric.components[i][j] * 
                   this.getVectorComponent(dx, i) * 
                   this.getVectorComponent(dx, j);
      }
    }
    
    // Cross terms (if metric is not diagonal)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (i !== j) {
          const dx_i = i === 0 ? dt : this.getVectorComponent(dx, i);
          const dx_j = j === 0 ? dt : this.getVectorComponent(dx, j);
          interval += metric.components[i][j] * dx_i * dx_j;
        }
      }
    }
    
    return interval;
  }
  
  /**
   * Gets quantum distance between two coordinates (non-commutative)
   */
  getQuantumDistance(
    coordA: QuantumCoordinate,
    coordB: QuantumCoordinate,
    includeQuantumEffects: boolean = true
  ): QuantumDistance {
    // Classical Euclidean distance
    const classicalDistance = coordA.position.distanceTo(coordB.position);
    
    let quantumDistance = classicalDistance;
    let distanceUncertainty = 0;
    
    if (includeQuantumEffects) {
      // 1. Add quantum uncertainties
      distanceUncertainty = Math.sqrt(
        Math.pow(coordA.uncertainty.position, 2) +
        Math.pow(coordB.uncertainty.position, 2)
      );
      
      // 2. Apply spacetime curvature effects
      const curvedDistance = this.calculateCurvedSpacetimeDistance(
        coordA,
        coordB
      );
      quantumDistance = curvedDistance.distance;
      
      // 3. Apply quantum foam fluctuations at Planck scale
      if (classicalDistance < 1e-10) {
        const foamFluctuation = this.calculateQuantumFoamFluctuation(
          classicalDistance
        );
        quantumDistance += foamFluctuation;
        distanceUncertainty += foamFluctuation;
      }
      
      // 4. Account for entanglement (non-local connections)
      if (this.areCoordinatesEntangled(coordA, coordB)) {
        const entanglementDistance = this.calculateEntanglementDistance(
          coordA,
          coordB
        );
        quantumDistance = Math.min(quantumDistance, entanglementDistance);
      }
    }
    
    // Calculate commutator for non-commutative geometry
    const commutator = this.calculateDistanceCommutator(coordA, coordB);
    
    return {
      classical: classicalDistance,
      quantum: quantumDistance,
      uncertainty: distanceUncertainty,
      isNonCommutative: Math.abs(commutator) > 1e-20,
      commutator: commutator,
      curvatureContribution: quantumDistance - classicalDistance,
      isSpacelike: quantumDistance > 0,
      isNull: Math.abs(quantumDistance) < 1e-15,
      isTimelike: quantumDistance < 0
    };
  }
  
  /**
   * Calculates distance commutator for non-commutative geometry
   */
  private calculateDistanceCommutator(
    coordA: QuantumCoordinate,
    coordB: QuantumCoordinate
  ): number {
    // In non-commutative geometry: [x, y] = iθ
    // Where θ is the non-commutativity parameter
    const nonCommutativity = this.SPATIAL_PARAMS.planckLength * 
      this.SPATIAL_PARAMS.planckLength;
    
    // Calculate commutator of position operators
    const commutator = nonCommutativity * 
      Math.sin(coordA.position.angleTo(coordB.position));
    
    return commutator;
  }
  
  /**
   * Creates quantum superposition of coordinates
   */
  createCoordinateSuperposition(
    coordinates: QuantumCoordinate[],
    amplitudes?: number[]
  ): CoordinateSuperposition {
    // Normalize amplitudes if not provided
    const normalizedAmplitudes = amplitudes || 
      Array(coordinates.length).fill(1 / Math.sqrt(coordinates.length));
    
    // Create superposition state
    const superposition: CoordinateSuperposition = {
      coordinates: coordinates,
      amplitudes: normalizedAmplitudes,
      phase: Array(coordinates.length).fill(0),
      entanglement: this.createSuperpositionEntanglement(coordinates),
      coherence: this.calculateSuperpositionCoherence(coordinates),
      created: Date.now()
    };
    
    // Calculate expectation values
    superposition.expectationPosition = this.calculateExpectationPosition(
      coordinates,
      normalizedAmplitudes
    );
    
    superposition.expectationUncertainty = this.calculateExpectationUncertainty(
      coordinates,
      normalizedAmplitudes
    );
    
    return superposition;
  }
  
  /**
   * Measures coordinate superposition (wavefunction collapse)
   */
  measureCoordinateSuperposition(
    superposition: CoordinateSuperposition,
    measurementBasis: MeasurementBasis = 'position_basis'
  ): MeasurementResult {
    const startTime = Date.now();
    
    // Calculate measurement probabilities
    const probabilities = superposition.amplitudes.map(
      (amp, i) => Math.pow(Math.abs(amp), 2)
    );
    
    // Random selection based on probabilities
    const random = Math.random();
    let cumulative = 0;
    let measuredIndex = 0;
    
    for (let i = 0; i < probabilities.length; i++) {
      cumulative += probabilities[i];
      if (random <= cumulative) {
        measuredIndex = i;
        break;
      }
    }
    
    // Get measured coordinate
    const measuredCoordinate = superposition.coordinates[measuredIndex];
    
    // Apply measurement back-action (increase uncertainty)
    const backAction = this.applyMeasurementBackAction(
      measuredCoordinate,
      superposition.coordinates[measuredIndex].quantumState
    );
    
    // Collapse to measured state
    const collapsedSuperposition: CoordinateSuperposition = {
      coordinates: [measuredCoordinate],
      amplitudes: [1],
      phase: [0],
      entanglement: {},
      coherence: 0, // Decoherence after measurement
      created: superposition.created,
      measured: true,
      measurementBasis: measurementBasis
    };
    
    const endTime = Date.now();
    
    return {
      measuredCoordinate: measuredCoordinate,
      collapsedSuperposition: collapsedSuperposition,
      measurementIndex: measuredIndex,
      probability: probabilities[measuredIndex],
      measurementTime: endTime - startTime,
      backAction: backAction,
      basis: measurementBasis
    };
  }
  
  /**
   * Performs quantum coordinate teleportation
   */
  async teleportCoordinates(
    sourceCoord: QuantumCoordinate,
    targetReferenceFrame: ReferenceFrame,
    entanglementResource: EntanglementResource
  ): Promise<CoordinateTeleportation> {
    console.log('🚀 Teleporting quantum coordinates');
    
    const startTime = Date.now();
    
    try {
      // Step 1: Create Bell pair between source and target
      const bellPair = await this.createTeleportationBellPair(
        sourceCoord,
        targetReferenceFrame
      );
      
      // Step 2: Perform Bell measurement on source and entangled qubit
      const bellMeasurement = await this.performBellMeasurement(
        sourceCoord.quantumState,
        bellPair.stateA
      );
      
      // Step 3: Transmit classical information
      const classicalInfo = this.encodeClassicalInformation(bellMeasurement);
      
      // Step 4: Apply correction on target
      const teleportedCoord = await this.applyTeleportationCorrection(
        bellPair.stateB,
        classicalInfo,
        targetReferenceFrame
      );
      
      // Step 5: Verify teleportation
      const verification = await this.verifyTeleportation(
        sourceCoord,
        teleportedCoord
      );
      
      const endTime = Date.now();
      
      console.log(`✅ Coordinate teleportation successful`);
      
      return {
        success: true,
        source: sourceCoord,
        target: teleportedCoord,
        fidelity: verification.fidelity,
        teleportationTime: endTime - startTime,
        classicalBits: classicalInfo.length,
        bellPairUsed: bellPair.id,
        verification: verification
      };
      
    } catch (error) {
      console.error(`❌ Coordinate teleportation failed: ${error}`);
      return {
        success: false,
        error: 'Teleportation failed'
      };
    }
  }
  
  /**
   * Gets spatial metrics and diagnostics
   */
  getSpatialMetrics(): SpatialMetrics {
    const coordinates = Array.from(this.coordinateSystems.keys());
    
    return {
      activeCoordinateSystems: coordinates.length,
      transformationCount: this.transformationMatrices.size,
      quantumMetrics: this.quantumMetrics.size,
      averageUncertainty: this.calculateAverageUncertainty(),
      spacetimeCurvature: this.calculateAverageCurvature(),
      quantumFoamStrength: this.calculateQuantumFoamStrength(),
      nonCommutativity: this.calculateNonCommutativity(),
      holographicBoundary: this.checkHolographicBoundary(),
      coordinatePrecision: this.SPATIAL_PARAMS.coordinatePrecision,
      transformationsPerSecond: this.activeTransformations.length
    };
  }
}

// Uncertainty Engine (Heisenberg principle)
class UncertaintyEngine {
  private heisenbergConstant: number;
  private minimumUncertainty: number;
  private uncertaintyRelations: Map<string, UncertaintyRelation> = new Map();
  
  constructor(config: UncertaintyConfig) {
    this.heisenbergConstant = config.heisenbergConstant;
    this.minimumUncertainty = config.minimumUncertainty;
    this.initializeUncertaintyRelations();
  }
  
  private initializeUncertaintyRelations(): void {
    // Position-Momentum: Δx Δp ≥ ħ/2
    this.uncertaintyRelations.set('position_momentum', {
      observableA: 'position',
      observableB: 'momentum',
      lowerBound: this.heisenbergConstant / 2,
      saturationCondition: 'gaussian_wavepacket'
    });
    
    // Time-Energy: Δt ΔE ≥ ħ/2
    this.uncertaintyRelations.set('time_energy', {
      observableA: 'time',
      observableB: 'energy',
      lowerBound: this.heisenbergConstant / 2,
      saturationCondition: 'exponential_decay'
    });
    
    // Angular momentum components
    this.uncertaintyRelations.set('angular_momentum', {
      observableA: 'L_x',
      observableB: 'L_y',
      lowerBound: this.heisenbergConstant * Math.abs(0.5), // [L_x, L_y] = iħ L_z
      saturationCondition: 'angular_coherent_state'
    });
  }
  
  /**
   * Calculates minimum uncertainty product
   */
  calculateMinimumUncertainty(
    observableA: string,
    observableB: string
  ): number {
    const relation = this.findUncertaintyRelation(observableA, observableB);
    return relation ? relation.lowerBound : this.minimumUncertainty;
  }
}

// Relativity Engine (Special & General Relativity)
class RelativityEngine {
  private speedOfLight: number;
  private gravitationalConstant: number;
  private includeQuantumCorrections: boolean;
  private lorentzTransformations: LorentzTransformer;
  private gravitationalEffects: GravitationalCalculator;
  
  constructor(config: RelativityConfig) {
    this.speedOfLight = config.speedOfLight;
    this.gravitationalConstant = config.gravitationalConstant;
    this.includeQuantumCorrections = config.includeQuantumCorrections;
    
    this.lorentzTransformations = new LorentzTransformer(this.speedOfLight);
    this.gravitationalEffects = new GravitationalCalculator(
      this.gravitationalConstant,
      this.speedOfLight
    );
  }
  
  /**
   * Applies Lorentz transformation to coordinates
   */
  applyLorentzTransformation(
    coordinate: QuantumCoordinate,
    relativeVelocity: THREE.Vector3
  ): LorentzTransformed {
    return this.lorentzTransformations.transform(
      coordinate,
      relativeVelocity
    );
  }
  
  /**
   * Calculates gravitational effects
   */
  calculateGravitationalEffects(
    coordinate: QuantumCoordinate,
    massDistribution: MassDistribution
  ): GravitationalEffects {
    return this.gravitationalEffects.calculate(
      coordinate,
      massDistribution,
      this.includeQuantumCorrections
    );
  }
}

// Lorentz Transformation Calculator
class LorentzTransformer {
  private c: number;
  private c2: number;
  
  constructor(speedOfLight: number) {
    this.c = speedOfLight;
    this.c2 = speedOfLight * speedOfLight;
  }
  
  /**
   * Applies Lorentz transformation
   */
  transform(
    coordinate: QuantumCoordinate,
    relativeVelocity: THREE.Vector3
  ): LorentzTransformed {
    const v = relativeVelocity.length();
    const beta = v / this.c;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    
    // Direction of relative motion
    const direction = relativeVelocity.clone().normalize();
    
    // Transform position
    const position = coordinate.position.clone();
    const time = coordinate.time;
    
    // Parallel and perpendicular components
    const parallel = direction.clone().multiplyScalar(position.dot(direction));
    const perpendicular = position.clone().sub(parallel);
    
    // Lorentz transformation
    const transformedParallel = gamma * (parallel.length() - v * time);
    const transformedTime = gamma * (time - v * parallel.length() / this.c2);
    
    // Reconstruct position
    const transformedPosition = direction.clone()
      .multiplyScalar(transformedParallel)
      .add(perpendicular);
    
    return {
      position: transformedPosition,
      time: transformedTime,
      velocity: this.transformVelocity(coordinate.referenceFrame.velocity, relativeVelocity),
      gamma: gamma,
      beta: beta,
      lengthContraction: 1 / gamma,
      timeDilation: gamma
    };
  }
}