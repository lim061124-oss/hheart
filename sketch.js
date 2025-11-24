let noise, env, reverb;
let randomTime = 0;

let systems = [];

function setup() {
  createCanvas(1200, 800); 

  systems.push(new ParticleSystem(createVector(width/2, height/2)));

  noise = new p5.Noise();
  env = new p5.Envelope(0,0.05,0.2,0.05);
  reverb = new p5.Reverb();
  noise.disconnect();
  noise.connect(env);
  env.disconnect();
  env.connect(reverb);

  let cnv = createCanvas(1200,800);
  cnv.mousePressed(playHeartbeat);
}

class Particle {
  constructor(position, mass = 1) {
    this.position = position.copy();
    this.velocity = createVector(random(-1,1), random(-1,0));
    this.acceleration = createVector(0,0);
    this.mass = mass;
    this.size = this.mass * 8;
    this.color = color(255,255,255);
  }

  applyForce(force) {
    let f = p5.Vector.div(force, this.mass);
    this.acceleration.add(f);
  }

  update() {
    this.velocity.add(this.acceleration);
    this.position.add(this.velocity);
    this.acceleration.mult(0);
  }

  display() {
    fill(this.color);
    noStroke();
    ellipse(this.position.x, this.position.y, this.size, this.size);
  }
}

class HeartbeatParticle extends Particle {
  constructor(position, mass=1) {
    super(position,mass);
    this.color = color(255, random(50,150), random(50,150),200);
    this.maxSize = this.size * 1.5;
  }

  update() {
    super.update();
    this.velocity.y += sin(frameCount*0.2)*0.1;
    this.size = lerp(this.size, this.maxSize, 0.05); 
  }
}

class ParticleSystem {
  constructor(origin) {
    this.origin = origin.copy();
    this.particles = [];
    this.forces = [];
  }

  addParticle() {
    this.particles.push(new HeartbeatParticle(this.origin, random(1,3)));
  }

  addForce(force) {
    this.forces.push(force.copy());
  }

  run() {
    for(let i=this.particles.length-1;i>=0;i--){
      let p = this.particles[i];
      for(let f of this.forces) p.applyForce(f);
      p.update();
      p.display();
      if(p.position.y>height) this.particles.splice(i,1);
    }
    this.forces = [];
  }
}

function playHeartbeat() {
  noise.start();
  randomTime = random(0.1,0.5);
  reverb.set(randomTime);
  env.play();

  let burst = createVector(0,-2);
  for(let sys of systems){
    sys.addForce(burst);
  }
}

function draw() {
  background(30,0,0);
  let gravity = createVector(0,0.05);

  for(let sys of systems){
    sys.addParticle();  
    sys.addForce(gravity); 
    sys.run();
  }

  textSize(20);
  fill(255);
  textAlign(CENTER);
  text("click to play heartbeat", width/2, 40);
}
