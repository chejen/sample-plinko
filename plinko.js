const GAME_WIDTH = 360;
const GAME_HEIGHT = 640;
const CONTROLS_HEIGHT = 80;
const WALL_WIDTH = 10;
const BUCKET_COUNT = 16;
const BUCKET_HEIGHT = 40;
const BUCKET_SENSOR_HEIGHT = 6;
const DIVIDER_WIDTH = 2;
const GROUND_HEIGHT = 10;
const GROUND_COLOR = 'white';
const BUCKET_WIDTH =
  Math.ceil((GAME_WIDTH - WALL_WIDTH * 2 - DIVIDER_WIDTH * (BUCKET_COUNT - 1)) / BUCKET_COUNT);
const LARGE_PEG_RADIUS = 35;
const SMALL_PEG_RADIUS = 5;
const BALL_RADIUS = 8;
const toRemove = [];
const simulationMap = new Map();
let simulationResults = [];
let largePegRestitution = 0.6;
let smallPegRestitution = 0.4;
let gravity = 1;
let isSimulating = false;

// module aliases
var Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    World = Matter.World,
    Events = Matter.Events,
    Composite = Matter.Composite;

// create an engine
var engine = Engine.create();
var world = engine.world;

// create a renderer
var render = Render.create({
    canvas: document.getElementById('board'),
    engine,
    options: {
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      wireframes: false,
      background: '#71b143'
    }
});

function createWalls() {
  const wallOptions = {
    isStatic: true,
    friction: 0,
    restitution: 0.3,
    render: {
      fillStyle: '#696a94'
    }
  };

  const leftWall = Bodies.rectangle(
    WALL_WIDTH / 2, GAME_HEIGHT / 2, WALL_WIDTH, GAME_HEIGHT, wallOptions
  );
  const rightWall = Bodies.rectangle(
    GAME_WIDTH - WALL_WIDTH / 2, GAME_HEIGHT / 2, WALL_WIDTH, GAME_HEIGHT, wallOptions
  );

  World.add(world, [leftWall, rightWall]);
}

function createBuckets() {
  const sensorY = GAME_HEIGHT - CONTROLS_HEIGHT - BUCKET_SENSOR_HEIGHT / 2;
  const dividerY = GAME_HEIGHT - CONTROLS_HEIGHT - BUCKET_HEIGHT / 2;
  let lastDividerX = WALL_WIDTH;

  for (let i = 0; i <= BUCKET_COUNT; i++) {
    const dividerX = WALL_WIDTH + (i + 1) * BUCKET_WIDTH + DIVIDER_WIDTH / 2;
    const divider = i === BUCKET_COUNT ? null : Bodies.rectangle(dividerX, dividerY, DIVIDER_WIDTH, BUCKET_HEIGHT, {
      isStatic: true,
      render: {
        fillStyle: GROUND_COLOR
      },
      label: `bucket_divider_${i}`
    });

    const DEBUG_PADDING = 2;
    const sensorX = (lastDividerX + dividerX) / 2 + DIVIDER_WIDTH / 2;
    const sensor = Bodies.rectangle(
      sensorX - DIVIDER_WIDTH / 2,
      sensorY,
      BUCKET_WIDTH - (i === 0 ? 0 : DIVIDER_WIDTH) - DEBUG_PADDING,
      BUCKET_SENSOR_HEIGHT,
      {
        isStatic: true,
        isSensor: true,
        render: {
          // visible: false,
          fillStyle: GROUND_COLOR
        },
        label: `bucket_sensor_${i}`,
        bucketIndex: i
      }
    );
    lastDividerX = dividerX;

    World.add(world, i === BUCKET_COUNT ? [sensor] : [sensor, divider]);
  }
}

function addBucketLabels() {
  const ctx = render.context;

  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#777';

  for (let i = 0; i <= BUCKET_COUNT; i++) {
    const x = WALL_WIDTH + (BUCKET_WIDTH) * i + BUCKET_WIDTH / 2;
    const y = GAME_HEIGHT - CONTROLS_HEIGHT - BUCKET_HEIGHT / 2;
    ctx.fillText((i + 1).toString(), x, y);
  }
}

function createPeg({ row, col, x, y, isLargePeg = false } = {}) {
  // No restitution for static bodies
  return Bodies.circle(x, y, isLargePeg ? LARGE_PEG_RADIUS : SMALL_PEG_RADIUS, {
    isStatic: true,
    mass: isLargePeg ? 50 : 1,
    render: {
      fillStyle: isLargePeg ? '#bbb' : '#eee'
    },
    label: `peg_${row}_${col}`,
    pegRow: row,
    pegCol: col,
    isLargePeg,
  });
}

function addPegs() {
  const top = 50;

  // 1st row
  for (let col = 0; col < 5; col++) {
    World.add(world, createPeg({
      row: 1,
      col: col + 1,
      x: GAME_WIDTH / 2 + (col - 2) * 60,
      y: top,
      isLargePeg: false
    }));
  }

  // 2nd row
  World.add(world, createPeg({
    row: 2,
    col: 1,
    x: 50,
    y: top + 75,
    isLargePeg: false
  }));
  World.add(world, createPeg({
    row: 2,
    col: 2,
    x: 125,
    y: top + 75,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 2,
    col: 3,
    x: 235,
    y: top + 75,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 2,
    col: 4,
    x: 310,
    y: top + 75,
    isLargePeg: false
  }));

  // 3rd row
  World.add(world, createPeg({
    row: 3,
    col: 1,
    x: 60,
    y: top + 160,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 3,
    col: 2,
    x: 120,
    y: top + 160,
    isLargePeg: false
  }));
  World.add(world, createPeg({
    row: 3,
    col: 3,
    x: 180,
    y: top + 160,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 3,
    col: 4,
    x: 240,
    y: top + 160,
    isLargePeg: false
  }));
  World.add(world, createPeg({
    row: 3,
    col: 5,
    x: 300,
    y: top + 160,
    isLargePeg: true
  }));

  // 4th row
  for (let col = 0; col < 8; col++) {
    World.add(world, createPeg({
      row: 4,
      col: col + 1,
      x: GAME_WIDTH / 2 + (col - 3.5) * 42,
      y: top + 235,
      isLargePeg: false
    }));
  }

  // 5th row
  for (let col = 0; col < 5; col++) {
    World.add(world, createPeg({
      row: 5,
      col: col + 1,
      x: GAME_WIDTH / 2 + (col - 2) * 60,
      y: top + 280,
      isLargePeg: false
    }));
  }

  // 6th row
  World.add(world, createPeg({
    row: 6,
    col: 1,
    x: 50,
    y: top + 350,
    isLargePeg: false
  }));
  World.add(world, createPeg({
    row: 6,
    col: 2,
    x: 125,
    y: top + 350,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 6,
    col: 3,
    x: 235,
    y: top + 350,
    isLargePeg: true
  }));
  World.add(world, createPeg({
    row: 6,
    col: 4,
    x: 310,
    y: top + 350,
    isLargePeg: false
  }));

  // 7th row
  for (let col = 0; col < 8; col++) {
    World.add(world, createPeg({
      row: 7,
      col: col + 1,
      x: GAME_WIDTH / 2 + (col - 3.5) * 42,
      y: top + 420,
      isLargePeg: false
    }));
  }
}

function dropBall(x) {
  const ball = Bodies.circle(x, 20, BALL_RADIUS, {
    restitution: 0.5,
    friction: 0,
    frictionAir: 0,
    frictionStatic: 0,
    density: 0.001,
    slop: 0.01,
    label: `ball_${Date.now()}`,
    render: { fillStyle: 'salmon' },
    ballLog: [{
      logType: 'start',
      timestamp: Date.now(),
      x: x,
    }],
  });
  World.add(world, ball);
}

createWalls();
createBuckets();
addPegs();

// run the renderer
Render.run(render);

// create runner
var runner = Runner.create();

// run the engine
Runner.run(runner, engine);

Events.on(render, 'afterRender', () => {
  addBucketLabels();
});

Events.on(engine, 'afterUpdate', () => {
  toRemove.forEach((body) => {
    World.remove(world, body);
  });
  toRemove.length = 0;
});

Events.on(engine, 'collisionStart', function(event) {
  const pairs = event.pairs;
  pairs.forEach(pair => {
    const { bodyA, bodyB } = pair;
    if (
      bodyA.label?.startsWith('bucket_sensor_') && bodyB.label?.startsWith('ball_') ||
      bodyA.label?.startsWith('ball_') && bodyB.label?.startsWith('bucket_sensor_')
    ) {
      const ball = bodyA.label?.startsWith('ball_') ? bodyA : bodyB;
      const bucketSensor = bodyA.label?.startsWith('bucket_sensor_') ? bodyA : bodyB;
      const card = document.createElement('div');
      const destinationBucket = bucketSensor.bucketIndex + 1;
      card.innerHTML = `
        <div class="log-card ${isSimulating ? 'simulation' : ''}">
          <div style="display: flex; align-items: center; gap: 5px; padding: 5px 0;">
            <span style="font-weight: bold; color: #71b143;">Starting X: ${ball.ballLog[0].x}</span>
            <span style="font-size: 12px;">(${largePegRestitution} | ${smallPegRestitution} | ${gravity})</span>
          </div>
          <div>
            ${ball.ballLog.filter(log => log.logType === 'peg_hit').map(log => `
              <span>${log.pegLabel}${log.isLargePeg ? ' (L)' : ' (s)'}</span>
            `).join('→')}
          </div>
          <div style="display: flex; align-items: center; gap: 5px; padding: 5px 0;">
            <span style="font-weight: bold; color: salmon">
              Destination bucket: ${destinationBucket}
            </span>
            <span style="font-size: 12px;"> (${Date.now() - ball.ballLog[0].timestamp} ms)</span>
          </div>
        </div>
      `;
      if (isSimulating) {
        simulationResults.push(card);
        simulationMap.set(
          destinationBucket,
          simulationMap.has(destinationBucket)
            ? [...simulationMap.get(destinationBucket), ball.ballLog[0].x]
            : [ball.ballLog[0].x]
        );
      } else {
        document.getElementById('path-log').prepend(card);
      }
      toRemove.push(ball);
    }

    if ((bodyA.label?.startsWith('peg_') && bodyB.label?.startsWith('ball_')) ||
        (bodyA.label?.startsWith('ball_') && bodyB.label?.startsWith('peg_'))) {
      if (bodyA.isLargePeg) {
        pair.restitution = largePegRestitution;
      } else {
        pair.restitution = smallPegRestitution;
      }
      const ball = bodyA.label?.startsWith('ball_') ? bodyA : bodyB;
      const peg = bodyA.label?.startsWith('peg_') ? bodyA : bodyB;
      ball.ballLog.push({
        logType: 'peg_hit',
        timestamp: Date.now(),
        pegLabel: peg.label,
        pegRow: peg.pegRow,
        pegCol: peg.pegCol,
        isLargePeg: peg.isLargePeg,
      });
    }
  });
});

document.getElementById('drop-button').addEventListener('click', () => {
  const dropPositionX = document.getElementById('ball-x-input');
  dropBall(parseInt(dropPositionX.value, 10));
});

document.getElementById('large-peg-restitution-input').addEventListener('input', (e) => {
  const value = parseFloat(e.target.value);
  document.getElementById('large-peg-restitution-value').textContent = value.toFixed(1);
  largePegRestitution = value;
});

document.getElementById('small-peg-restitution-input').addEventListener('input', (e) => {
  const value = parseFloat(e.target.value);
  document.getElementById('small-peg-restitution-value').textContent = value.toFixed(1);
  smallPegRestitution = value;
});

document.getElementById('gravity-input').addEventListener('input', (e) => {
  const value = parseFloat(e.target.value);
  document.getElementById('gravity-value').textContent = value.toFixed(1);
  engine.world.gravity.y = value;
  gravity = value;
});

document.getElementById('clear-path-log-button').addEventListener('click', () => {
  document.getElementById('path-log').innerHTML = '';
});

document.getElementById('simulation-button').addEventListener('click', async () => {
  if (isSimulating) return;

  isSimulating = true;
  document.getElementById('simulation-button').disabled = true;
  document.getElementById('simulation-button').textContent = 'Simulating...';
  simulationMap.clear();
  simulationResults = [];
  document.getElementById('simulation-bucket-results').innerHTML = '';
  document.getElementById('simulation-results').innerHTML = '';

  const step = parseInt(document.getElementById('simulation-step').value, 10);
  for (let i = 20; i <= 340; i += step) {
    dropBall(i, true);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  await new Promise(resolve => setTimeout(resolve, 1500));

  document.getElementById('simulation-bucket-results').innerHTML = Array.from(simulationMap.keys()).map(bucket => `
    <li>Bucket ${bucket} => ${simulationMap.get(bucket).join(', ')}</li>
  `).join('');
  document.getElementById('simulation-results').prepend(...simulationResults);
  document.getElementById('simulation-button').disabled = false;
  document.getElementById('simulation-button').textContent = 'Simulate';
  isSimulating = false;
});

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('large-peg-restitution-input').value = largePegRestitution;
  document.getElementById('large-peg-restitution-value').textContent = largePegRestitution.toFixed(1);
  document.getElementById('small-peg-restitution-input').value = smallPegRestitution;
  document.getElementById('small-peg-restitution-value').textContent = smallPegRestitution.toFixed(1);
  document.getElementById('gravity-input').value = gravity;
  document.getElementById('gravity-value').textContent = gravity.toFixed(1);
});
