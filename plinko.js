const GAME_WIDTH = 360;
const GAME_HEIGHT = 640;
const GROUND_HEIGHT = 30;

// module aliases
var Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    Composite = Matter.Composite;

// create an engine
var engine = Engine.create();

// create a renderer
var render = Render.create({
    canvas: document.getElementById('board'),
    engine,
    options: {
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      wireframes: false,
      background: '#777'
    }
});

// create two boxes and a ground
var boxA = Bodies.rectangle(140, 200, 80, 80);
var boxB = Bodies.rectangle(145, 50, 80, 80);
var ground = Bodies.rectangle(
  GAME_WIDTH / 2,
  GAME_HEIGHT - GROUND_HEIGHT / 2,
  GAME_WIDTH,
  GROUND_HEIGHT,
  { isStatic: true }
);

// add all of the bodies to the world
Composite.add(engine.world, [boxA, boxB, ground]);

// run the renderer
Render.run(render);

// create runner
var runner = Runner.create();

// run the engine
Runner.run(runner, engine);
