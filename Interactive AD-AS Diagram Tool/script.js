class ADASdiagram {
  constructor() {
    this.scenarios = {
      'interest-rate-increase': {
        type: 'AD',
        direction: 'decrease',
        title: 'Interest Rate Increase',
        description: 'Higher interest rates reduce investment and consumption, shifting AD leftward. This leads to lower output and price levels.',
        adShift: -40,
        asShift: 0
      },
      'government-spending-decrease': {
        type: 'AD',
        direction: 'decrease',
        title: 'Government Spending Decrease',
        description: 'Reduced government spending directly decreases aggregate demand, shifting AD leftward. This contractionary fiscal policy reduces both output and prices.',
        adShift: -35,
        asShift: 0
      },
      'consumer-confidence-drop': {
        type: 'AD',
        direction: 'decrease',
        title: 'Consumer Confidence Drop',
        description: 'Lower consumer confidence reduces consumption spending, shifting AD leftward. Consumers save more and spend less, reducing economic activity.',
        adShift: -30,
        asShift: 0
      },
      'tax-cuts': {
        type: 'AD',
        direction: 'increase',
        title: 'Tax Cuts',
        description: 'Tax cuts increase disposable income, boosting consumption and shifting AD rightward. This expansionary fiscal policy increases both output and prices.',
        adShift: 35,
        asShift: 0
      },
      'export-increase': {
        type: 'AD',
        direction: 'increase',
        title: 'Export Increase',
        description: 'Higher exports increase net exports component of AD, shifting the curve rightward. This boosts domestic production and employment.',
        adShift: 30,
        asShift: 0
      },
      'investment-boom': {
        type: 'AD',
        direction: 'increase',
        title: 'Investment Boom',
        description: 'Increased business investment shifts AD rightward. Higher investment spending boosts current demand and future productive capacity.',
        adShift: 40,
        asShift: 0
      },
      'oil-price-shock': {
        type: 'AS',
        direction: 'decrease',
        title: 'Oil Price Shock',
        description: 'Higher oil prices increase production costs, shifting AS leftward. This creates stagflation - higher prices with lower output.',
        adShift: 0,
        asShift: -35
      },
      'wage-increase': {
        type: 'AS',
        direction: 'decrease',
        title: 'Wage Increase',
        description: 'Higher wages increase production costs for firms, shifting AS leftward. This leads to higher prices and potentially lower output.',
        adShift: 0,
        asShift: -30
      },
      'supply-chain-disruption': {
        type: 'AS',
        direction: 'decrease',
        title: 'Supply Chain Disruption',
        description: 'Supply chain problems increase costs and reduce efficiency, shifting AS leftward. This constrains production capacity.',
        adShift: 0,
        asShift: -40
      },
      'technology-improvement': {
        type: 'AS',
        direction: 'increase',
        title: 'Technology Improvement',
        description: 'Better technology increases productivity and reduces costs, shifting AS rightward. This enables higher output at lower prices.',
        adShift: 0,
        asShift: 35
      },
      'productivity-growth': {
        type: 'AS',
        direction: 'increase',
        title: 'Productivity Growth',
        description: 'Higher productivity reduces per-unit costs, shifting AS rightward. Workers can produce more output with the same inputs.',
        adShift: 0,
        asShift: 30
      },
      'resource-discovery': {
        type: 'AS',
        direction: 'increase',
        title: 'Resource Discovery',
        description: 'Discovery of new resources reduces input costs, shifting AS rightward. This increases the economy\'s productive potential.',
        adShift: 0,
        asShift: 40
      }
    };

    this.currentScenario = null;
    // Base lines centered with extra lateral room for clearer shifts
    this.baseAD = {
      p0: { x: 120, y: 110 },
      p1: { x: 380, y: 300 }
    };
    this.baseAS = {
      p0: { x: 120, y: 300 },
      p1: { x: 380, y: 110 }
    };
    // Keep shifted lines clear of axes/borders while allowing visible separation
    this.shiftBounds = { minX: 60, maxX: 480 };
    this.baseEquilibrium = null;
    this.init();
  }

  init() {
    this.bindEvents();
    this.updateBaseCurves();
    this.setupBaseEquilibrium();
    this.resetDiagram();
  }

  bindEvents() {
    // Scenario buttons
    document.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Use currentTarget to reliably read the button's dataset (clicks on child text nodes won't break)
        const scenario = e.currentTarget.dataset.scenario;
        this.applyScenario(scenario);
        this.updateActiveButton(e.currentTarget);
      });
    });

    // Reset button
    document.getElementById('resetBtn').addEventListener('click', () => {
      this.resetDiagram();
      this.clearActiveButtons();
    });
  }

  applyScenario(scenarioKey) {
    const scenario = this.scenarios[scenarioKey];
    if (!scenario) return;

    this.currentScenario = scenario;
    this.updateDiagram(scenario);
    this.updateInfoPanel(scenario);
  }

  updateDiagram(scenario) {
    const adShifted = document.getElementById('adShifted');
    const asShifted = document.getElementById('asShifted');
    const equilibriumNew = document.getElementById('equilibriumNew');

    // Hide all shifted curves first
    adShifted.style.display = 'none';
    asShifted.style.display = 'none';
    equilibriumNew.style.display = 'none';

    if (scenario.type === 'AD') {
      // Show shifted AD curve
      adShifted.style.display = 'block';
      const newAdPath = this.generateADPath(scenario.adShift);
      adShifted.setAttribute('d', newAdPath);
      
      // Calculate new equilibrium via curve intersection (shifted AD vs original AS)
      const newEquilibrium = this.findIntersection(scenario.adShift, 0);
      equilibriumNew.setAttribute('cx', newEquilibrium.x);
      equilibriumNew.setAttribute('cy', newEquilibrium.y);
      equilibriumNew.style.display = 'block';
      this.updateNewProjection(newEquilibrium);
    } else if (scenario.type === 'AS') {
      // Show shifted AS curve
      asShifted.style.display = 'block';
      const newAsPath = this.generateASPath(scenario.asShift);
      asShifted.setAttribute('d', newAsPath);
      
      // Calculate new equilibrium via curve intersection (original AD vs shifted AS)
      const newEquilibrium = this.findIntersection(0, scenario.asShift);
      equilibriumNew.setAttribute('cx', newEquilibrium.x);
      equilibriumNew.setAttribute('cy', newEquilibrium.y);
      equilibriumNew.style.display = 'block';
      this.updateNewProjection(newEquilibrium);
    }

    // Add animation
    this.animateCurveShift();
  }

  generateADPath(shift = 0) {
    const { p0, p1 } = this.getADPoints(shift);
    return `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`;
  }

  generateASPath(shift = 0) {
    const { p0, p1 } = this.getASPoints(shift);
    return `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`;
  }

  getADPoints(shift = 0) {
    const scaledShift = this.getShiftWithinBounds(this.baseAD, shift);
    return {
      p0: { x: this.baseAD.p0.x + scaledShift, y: this.baseAD.p0.y },
      p1: { x: this.baseAD.p1.x + scaledShift, y: this.baseAD.p1.y }
    };
  }

  getASPoints(shift = 0) {
    const scaledShift = this.getShiftWithinBounds(this.baseAS, shift);
    return {
      p0: { x: this.baseAS.p0.x + scaledShift, y: this.baseAS.p0.y },
      p1: { x: this.baseAS.p1.x + scaledShift, y: this.baseAS.p1.y }
    };
  }

  findIntersection(adShift = 0, asShift = 0) {
    // Intersection of two lines defined by their endpoints
    const ad = this.getADPoints(adShift);
    const as = this.getASPoints(asShift);

    const x1 = ad.p0.x;
    const y1 = ad.p0.y;
    const x2 = ad.p1.x;
    const y2 = ad.p1.y;

    const x3 = as.p0.x;
    const y3 = as.p0.y;
    const x4 = as.p1.x;
    const y4 = as.p1.y;

    const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

    if (denom === 0) {
      // Parallel lines fallback: return midpoint between AD start and AS start
      return { x: (x1 + x3) / 2, y: (y1 + y3) / 2 };
    }

    const px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / denom;
    const py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / denom;

    return { x: px, y: py };
  }

  getScaledShift(rawShift = 0) {
    // Spread shifts a bit more visually; pull inward (leftward) shifts farther for clarity
    const factorIncrease = 3.0;
    const factorDecrease = 3.2;
    const factor = rawShift < 0 ? factorDecrease : factorIncrease;
    return rawShift * factor;
  }

  getShiftWithinBounds(baseLine, rawShift = 0) {
    // Keep the whole line parallel and within bounds
    const scaledShift = this.getScaledShift(rawShift);
    const { minX, maxX } = this.shiftBounds;
    const lowerLimit = Math.max(minX - baseLine.p0.x, minX - baseLine.p1.x);
    const upperLimit = Math.min(maxX - baseLine.p0.x, maxX - baseLine.p1.x);
    const boundedShift = Math.min(Math.max(scaledShift, lowerLimit), upperLimit);
    return boundedShift;
  }

  updateBaseCurves() {
    // Ensure base (original) curves are straight lines and consistent with clamping
    const adOriginal = document.getElementById('adOriginal');
    const asOriginal = document.getElementById('asOriginal');
    if (adOriginal) adOriginal.setAttribute('d', this.generateADPath(0));
    if (asOriginal) asOriginal.setAttribute('d', this.generateASPath(0));
  }

  setupBaseEquilibrium() {
    // Compute and set the baseline equilibrium plus its projections
    this.baseEquilibrium = this.findIntersection(0, 0);
    const equilibriumOriginal = document.getElementById('equilibriumOriginal');
    equilibriumOriginal.setAttribute('cx', this.baseEquilibrium.x);
    equilibriumOriginal.setAttribute('cy', this.baseEquilibrium.y);
    this.updateOriginalProjection(this.baseEquilibrium);
  }

  updateOriginalProjection(point) {
    this.updateProjection(point, '1');
  }

  updateNewProjection(point) {
    // Show and position P2/Y2 elements
    document.getElementById('p2Line').style.display = 'block';
    document.getElementById('y2Line').style.display = 'block';
    document.getElementById('p2Label').style.display = 'block';
    document.getElementById('y2Label').style.display = 'block';
    this.updateProjection(point, '2');
  }

  updateProjection(point, suffix) {
    const yAxisX = 50;
    const xAxisY = 350;

    const pLine = document.getElementById(`p${suffix}Line`);
    const yLine = document.getElementById(`y${suffix}Line`);
    const pLabel = document.getElementById(`p${suffix}Label`);
    const yLabel = document.getElementById(`y${suffix}Label`);

    if (!pLine || !yLine || !pLabel || !yLabel) return;

    // Horizontal line to price axis (y-axis)
    pLine.setAttribute('x1', yAxisX);
    pLine.setAttribute('y1', point.y);
    pLine.setAttribute('x2', point.x);
    pLine.setAttribute('y2', point.y);

    // Vertical line to output axis (x-axis)
    yLine.setAttribute('x1', point.x);
    yLine.setAttribute('y1', point.y);
    yLine.setAttribute('x2', point.x);
    yLine.setAttribute('y2', xAxisY);

    // Labels next to axes
    pLabel.setAttribute('x', yAxisX - 8);
    pLabel.setAttribute('y', point.y);

    yLabel.setAttribute('x', point.x);
    yLabel.setAttribute('y', xAxisY + 15);
  }

  animateCurveShift() {
    const shiftedCurves = document.querySelectorAll('.curve-shifted[style*="block"]');
    const newEquilibrium = document.getElementById('equilibriumNew');

    shiftedCurves.forEach(curve => {
      curve.style.opacity = '0';
      curve.style.transform = 'scale(0.8)';
      
      setTimeout(() => {
        curve.style.transition = 'all 0.5s ease-out';
        curve.style.opacity = '1';
        curve.style.transform = 'scale(1)';
      }, 100);
    });

    if (newEquilibrium.style.display === 'block') {
      newEquilibrium.style.opacity = '0';
      newEquilibrium.style.transform = 'scale(0)';
      
      setTimeout(() => {
        newEquilibrium.style.transition = 'all 0.4s ease-out';
        newEquilibrium.style.opacity = '1';
        newEquilibrium.style.transform = 'scale(1)';
      }, 300);
    }
  }

  updateInfoPanel(scenario) {
    const infoPanel = document.getElementById('scenarioInfo');
    infoPanel.innerHTML = `
      <p><strong>${scenario.title}</strong></p>
      <p>${scenario.description}</p>
      <p><em>Curve affected: ${scenario.type} shifts ${scenario.direction === 'increase' ? 'rightward' : 'leftward'}</em></p>
    `;
  }

  resetDiagram() {
    // Hide all shifted elements
    document.getElementById('adShifted').style.display = 'none';
    document.getElementById('asShifted').style.display = 'none';
    document.getElementById('equilibriumNew').style.display = 'none';
    document.getElementById('p2Line').style.display = 'none';
    document.getElementById('y2Line').style.display = 'none';
    document.getElementById('p2Label').style.display = 'none';
    document.getElementById('y2Label').style.display = 'none';

    // Reset info panel
    document.getElementById('scenarioInfo').innerHTML = `
      <p><strong>Baseline Economy</strong></p>
      <p>The economy is in equilibrium where Aggregate Demand (AD) intersects with Aggregate Supply (AS).</p>
      <p><em>Select a scenario above to see how economic events affect the curves.</em></p>
    `;

    this.currentScenario = null;
  }

  updateActiveButton(activeBtn) {
    // Remove active class from all buttons
    document.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    // Add active class to clicked button
    activeBtn.classList.add('active');
  }

  clearActiveButtons() {
    document.querySelectorAll('.scenario-btn').forEach(btn => {
      btn.classList.remove('active');
    });
  }
}

// Initialize the diagram when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ADASdiagram();
});
