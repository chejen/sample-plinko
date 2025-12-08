const GAME_WIDTH = 360;
const GAME_HEIGHT = 640;
const WALL_WIDTH = 10;
const BUCKET_COUNT = 16;
const BUCKET_HEIGHT = 40;
const DIVIDER_WIDTH = 2;
const GROUND_HEIGHT = 10;
const GROUND_COLOR = 'white';

// module aliases
var Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    World = Matter.World,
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
      background: '#ccc'
    }
});

function createGround() {
  const ground = Bodies.rectangle(
    GAME_WIDTH / 2,
    GAME_HEIGHT - GROUND_HEIGHT / 2,
    GAME_WIDTH,
    GROUND_HEIGHT,
    { isStatic: true, isSensor: true, render: { fillStyle: GROUND_COLOR } }
  );

  World.add(world, ground);
}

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
  const bucketWidth =
    Math.ceil((GAME_WIDTH - WALL_WIDTH * 2 - DIVIDER_WIDTH * (BUCKET_COUNT - 1)) / BUCKET_COUNT);
  const bucketY = GAME_HEIGHT - BUCKET_HEIGHT / 2;

  for (let i = 0; i < BUCKET_COUNT; i++) {
    const bucketX = WALL_WIDTH + (i + 1) * bucketWidth + DIVIDER_WIDTH / 2;
    const divider = Bodies.rectangle(bucketX, bucketY, DIVIDER_WIDTH, BUCKET_HEIGHT, {
      isStatic: true,
      render: {
        fillStyle: GROUND_COLOR
      },
      label: `bucket_divider_${i}`
    });
    World.add(world, divider);
  }
}

createGround();
createWalls();
createBuckets();

// run the renderer
Render.run(render);

// create runner
var runner = Runner.create();

// run the engine
Runner.run(runner, engine);
