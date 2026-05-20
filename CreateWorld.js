// ColoredPoint.js (c) 2012 matsuda
// Vertex shader program
var VSHADER_SOURCE = 
    'precision mediump float;\n' +
    'attribute vec4 a_Position;\n' +
    'attribute vec2 a_UV;\n' +
    'attribute vec3 a_Normal;\n' +
    'varying vec2 v_UV;\n' +
    'varying vec3 v_Normal;\n' +
    'varying vec4 v_VertPos;\n' +
    'uniform mat4 u_ModelMatrix;\n' +
    'uniform mat4 u_NormalMatrix;\n' +
    'uniform mat4 u_GlobalRotateMatrix;\n' +
    'uniform mat4 u_ViewMatrix;\n' +
    'uniform mat4 u_ProjectionMatrix;\n' +
    'void main() {\n' +
    '    gl_Position = u_ProjectionMatrix * u_ViewMatrix * u_GlobalRotateMatrix * u_ModelMatrix * a_Position;\n' +
    '    v_UV = a_UV;\n' +
//    '    v_Normal = normalize(vec3(u_NormalMatrix * vec4(a_Normal, 1.0)));\n' +
    '    v_Normal = normalize(a_Normal);\n' +
    '    v_VertPos = u_ModelMatrix * a_Position;\n' +
    '}\n';

// Fragment shader program
var FSHADER_SOURCE =
  'precision mediump float;\n' +
  'varying vec2 v_UV;\n' +
  'varying vec3 v_Normal;\n' +
  'uniform vec4 u_FragColor;\n' +  
  'uniform sampler2D u_Sampler0;\n' +
  'uniform sampler2D u_Sampler1;\n' +
  'uniform sampler2D u_Sampler2;\n' +
  'uniform int u_whichTexture;\n' +
  'uniform vec3 u_lightPos;\n' +
  'uniform vec3 u_lightColor;\n' +
  'uniform vec3 u_cameraPos;\n' +
  'uniform vec3 u_spotPos;\n' +
  'uniform bool u_spotOn;\n' +
  'varying vec4 v_VertPos;\n' +
  'uniform bool u_lightOn;\n' +
  'void main() {\n' +
  'vec4 originalColor;\n' +

  '  if (u_whichTexture == -3) {\n' +
  '    originalColor = vec4((v_Normal+1.0)/2.0, 1.0);\n' +

  '  } else if (u_whichTexture == -2) {\n' +
  '    originalColor = u_FragColor;\n' +

  '  } else if (u_whichTexture == -1) {\n' +
  '    originalColor = vec4(v_UV, 1.0, 1.0);\n' +

  '  } else if (u_whichTexture == 0) {\n' +
  '    originalColor = texture2D(u_Sampler0, v_UV);\n' +

  '  } else if (u_whichTexture == 1) {\n' +
  '    originalColor = texture2D(u_Sampler1, v_UV);\n' +

  '  } else if (u_whichTexture == 2) {\n' +
  '    originalColor = texture2D(u_Sampler2, v_UV);\n' +

  '  } else {\n' +
  '    originalColor = vec4(1.0, 0.2, 0.2, 1.0);\n' +
  '  }\n' +

  '  vec3 lightVector = u_lightPos - vec3(v_VertPos);\n' +
  '  float r=length(lightVector);\n' +

//  '  if(r<1.0){\n' +
//  '    gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0);\n' +
//  '  } else if (r<2.0){ \n' +
//  '    gl_FragColor = vec4(0.0, 1.0, 0.0, 1.0);\n' +
//  '  }\n' +
//  '  gl_FragColor = vec4(vec3(gl_FragColor)/(r*r),1);\n' +

    // N dot L
  '  vec3 L = normalize(lightVector);\n' +
  '  vec3 N = normalize(v_Normal);\n' +
  '  float nDotL = max(dot(N, L), 0.0);\n' +

    // Reflection
  '  vec3 R = reflect(-L, N);\n' +
  
    // eye
  '  vec3 E = normalize(u_cameraPos-vec3(v_VertPos));\n' +

    // specular
  '  float specular = pow(max(dot(E, R), 0.0), 10.0);\n' +

  '  vec3 diffuse = vec3(nDotL) * u_lightColor;\n'+
  '  vec3 ambient = vec3(originalColor) * 0.2;\n' +
  '  vec3 specularComponent = vec3(specular) * u_lightColor;\n' +

  '  if (u_spotOn) {\n' +
  '    vec3 spotVector = u_spotPos - vec3(v_VertPos);\n' +
  '    float spotDistance = length(spotVector);\n' +
  '    // Just add brightness based on distance\n' +
  '    float brightness = 2.0 / (1.0 + spotDistance);\n' +
  '    diffuse += vec3(originalColor) * brightness * u_lightColor * 2.0;\n' +
  '    specularComponent += vec3(specular) * brightness *u_lightColor * 2.0;\n' +
  '  }\n' +

  '  if (u_lightOn) {\n' +
  '     if (u_whichTexture == 0) {\n' +
  '         gl_FragColor = vec4(specularComponent + diffuse + ambient, 1.0);\n' +
  '     } else {\n' +
  '         gl_FragColor = vec4(diffuse + ambient, 1.0);\n' +
  '     }\n' +
  '  } else {\n' +
  '    gl_FragColor = originalColor;\n' +
  '  }\n' +
  '}\n';
  


// Global variables
let canvas;
let gl;
let a_Position;
let a_UV;
let u_FragColor;
let u_Size;
let u_ModelMatrix;
let u_ProjectionMatrix;
let u_ViewMatrix;
let u_GlobalRotateMatrix;
let u_Sampler0;
let u_whichTexture;
let g_camera;
let g_mouseEnabled = false;
let g_MouseX = 0;
let g_MouseY = 0;
let g_yaw = -90;
let g_pitch = 0;
let g_score = 0;
let g_goldX = 43;
let g_goldZ = 37;
let g_animals = []
let a_Normal;  
let u_lightPos;
let u_cameraPos;
let u_lightOn;
let u_NormalMatrix;
let u_lightColor;
let u_spotPos;
let u_spotOn;
let g_model;


function setupWebGL() {
    // Retrieve <canvas> element
    canvas = document.getElementById('webgl');

    // Get the rendering context for WebGL
    // gl = getWebGLContext(canvas);
    gl = canvas.getContext("webgl", {preserveDrawingBuffer: true});
    if (!gl) {
        console.log('Failed to get the rendering context for WebGL');
        return;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE); 
}

function connectVariablesToGLSL() {
    // Initialize shaders
    if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
        console.log('Failed to intialize shaders.');
        return;
    }

    // // Get the storage location of a_Position
    a_Position = gl.getAttribLocation(gl.program, 'a_Position');
    if (a_Position < 0) {
        console.log('Failed to get the storage location of a_Position');
        return;
    }

    // Get the storage location of a_UV
    a_UV = gl.getAttribLocation(gl.program, 'a_UV');
    if (a_UV < 0) {
        console.log('Failed to get the storage location of a_UV');
        return;
    }

    // Get the storage location of a Postiion
    a_Normal = gl.getAttribLocation(gl.program, 'a_Normal');
    if (a_Normal < 0) {
        console.log('Failed to get the storage location of a_Normal');
        return;
    }

    // Get the storage location of u_whichTexture
    u_whichTexture = gl.getUniformLocation(gl.program, 'u_whichTexture');
    if (!u_whichTexture) {
        console.log('Failed to get the storage location of u_whichTexture');
        return;
    }

    // Get the storage location of u_FragColor
    u_FragColor = gl.getUniformLocation(gl.program, 'u_FragColor');
    if (!u_FragColor) {
        console.log('Failed to get the storage location of u_FragColor');
        return;
    }

    u_lightPos = gl.getUniformLocation(gl.program, 'u_lightPos');
    if (!u_lightPos) {
        console.log('Failed to get the storage location of u_lightPos');
        return;
    }

    // Get the storage location of u_ModelMatrix
    u_ModelMatrix = gl.getUniformLocation(gl.program, 'u_ModelMatrix');
    if (!u_ModelMatrix) {
        console.log('Failed to get the storage location of u_ModelMatrix');
        return;
    }

    // Get the storage location of u_ViewMatrix
    u_GlobalRotateMatrix = gl.getUniformLocation(gl.program, 'u_GlobalRotateMatrix');
    if (!u_GlobalRotateMatrix) {
        console.log('Failed to get the storage location of u_GlobalRotateMatrix');
        return;
    }

    // Get the storage location of u_ViewMatrix
    u_ViewMatrix = gl.getUniformLocation(gl.program, 'u_ViewMatrix');
    if (!u_ViewMatrix) {
        console.log('Failed to get the storage location of u_ViewMatrix');
        return;
    }

    // Get the storage location of u_ProjectionMatrix
    u_ProjectionMatrix = gl.getUniformLocation(gl.program, 'u_ProjectionMatrix');
    if (!u_ProjectionMatrix) {
        console.log('Failed to get the storage location of u_ProjectionMatrix');
        return;
    }
    
    // Get the storage location of u_Sampler0
    u_Sampler0 = gl.getUniformLocation(gl.program, 'u_Sampler0');
    if (!u_Sampler0) {
        console.log('Failed to get the storage location of u_Sampler0');
        return;
    }

    u_lightOn = gl.getUniformLocation(gl.program, 'u_lightOn');
    if (!u_lightOn) {
        console.log('Failed to get the storage location of u_lightOn');
        return;
    }

    u_cameraPos = gl.getUniformLocation(gl.program, 'u_cameraPos');
    if (!u_cameraPos) {
        console.log('Failed to get the storage location of u_cameraPos');
        return;
    }

    u_lightColor = gl.getUniformLocation(gl.program, 'u_lightColor');
    if (!u_lightColor) {
        console.log('Failed to get the storage location of u_lightColor');
        return;
    }

    u_spotOn = gl.getUniformLocation(gl.program, 'u_spotOn');
    if (!u_spotOn) {
        console.log('Failed to get the storage location of u_spotOn');
        return;
    }

    u_spotPos = gl.getUniformLocation(gl.program, 'u_spotPos');
    if (!u_spotPos) {
        console.log('Failed to get the storage location of u_spotPos');
        return;
    }


    // Set an initial value for this matrix to identity
    var identityM = new Matrix4();
    gl.uniformMatrix4fv(u_ModelMatrix, false, identityM.elements);
}

// Constants
const POINT = 0;
const TRIANGLE = 1;
const CIRCLE = 2;

// Global related to UI elements
let g_selectedColor = [1.0, 1.0, 1.0, 1.0]; // The initial color is white
let g_selectedSize = 5.0; // The initial size of a point is 5.0
let g_selectedType = POINT;
let g_globalAngle = 0; // The initial rotation angle of the entire scene
let g_yellowAngle = 0; // The initial rotation angle of the yellow
let g_magentaAngle = 0; // The initial rotation angle of the magenta
let g_yellowAnimation = false; // The initial state of the yellow animation
let g_magentaAnimation = false; // The initial state of the magenta animation
let g_normalOn = false; // The initial state of the normal visualization
let g_lightPos = [42, 5, 35];
let g_lightOn = false;
let g_lightColor = [1, 1, 1];
let g_spotOn = false;
let g_spotPos = [42, 6, 35];

function addActionsForHtmlUI() {
    // Button Events
    document.getElementById('yellowOnButton').onclick = function() { g_yellowAnimation = true; };
    document.getElementById('yellowOffButton').onclick = function() { g_yellowAnimation = false; };
    document.getElementById('magentaOnButton').onclick = function() { g_magentaAnimation = true; };
    document.getElementById('magentaOffButton').onclick = function() { g_magentaAnimation = false; };

    document.getElementById('normalOn').onclick = function() { 
        g_normalOn = true; 
        renderAllShapes();
    };
    document.getElementById('normalOff').onclick = function() { 
        g_normalOn = false; 
        renderAllShapes();
    };
    document.getElementById('lightOnButton').onclick = function() { 
        g_lightOn = false; 
        renderAllShapes();
    };
    document.getElementById('lightOffButton').onclick = function() { 
        g_lightOn = true; 
        renderAllShapes();
    };
    document.getElementById('spotOnButton').onclick = function() { 
        g_spotOn = true; 
        renderAllShapes();
    };
    document.getElementById('spotOffButton').onclick = function() { 
        g_spotOn = false; 
        renderAllShapes();
    };

    // Color Slider Events
    document.getElementById('yellowSlide').addEventListener('input', function(e) { 
         g_yellowAngle = e.target.value; 
         renderAllShapes();
    });
    document.getElementById('magentaSlide').addEventListener('input', function(e) { 
         g_magentaAngle = e.target.value; 
         renderAllShapes();
    });

    document.getElementById('lightSlideX').addEventListener('input', function(e) {
        g_lightPos[0] = parseFloat(this.value);
        renderAllShapes();
    });
    document.getElementById('lightSlideY').addEventListener('input', function(e) {
        g_lightPos[1] = parseFloat(this.value);
        renderAllShapes();
    });
    document.getElementById('lightSlideZ').addEventListener('input', function(e) {
        g_lightPos[2] = parseFloat(this.value);
        renderAllShapes();
    });

    document.getElementById('lightSlideR').addEventListener('input', function(e) {
        g_lightColor[0] = this.value / 100;
        console.log("Light Color:", g_lightColor); 
        renderAllShapes();
    });
    document.getElementById('lightSlideG').addEventListener('input', function(e) {
        g_lightColor[1] = this.value / 100;
        renderAllShapes();
    });
    document.getElementById('lightSlideB').addEventListener('input', function(e) {
        g_lightColor[2] = this.value / 100;
        renderAllShapes();
    });
    
    document.getElementById('spotSlideX').addEventListener('input', function(e) {
        g_spotPos[0] = parseFloat(e.target.value);
        renderAllShapes();
    });
    document.getElementById('spotSlideY').addEventListener('input', function(e) {
        g_spotPos[1] = parseFloat(e.target.value);
        renderAllShapes();
    });
    document.getElementById('spotSlideZ').addEventListener('input', function(e) {
        g_spotPos[2] = parseFloat(e.target.value);
        renderAllShapes();
    });

    // Size Slider Event
    // document.getElementById('angleSlide').addEventListener('input', function(e) {
    //     g_globalAngle = e.target.value;
    //     renderAllShapes();
    // });
}

function initTextures() {
    var brickImage = new Image();
    brickImage.onload = function() { sendImageToTexture(brickImage, 0, 'u_Sampler0'); }
    brickImage.src = 'Texture/brick.jpg';

    var skyImage = new Image();
    skyImage.onload = function() { sendImageToTexture(skyImage, 1, 'u_Sampler1'); }
    skyImage.src = 'Texture/sky.jpg';

    var grassImage = new Image();
    grassImage.onload = function() { sendImageToTexture(grassImage, 2, 'u_Sampler2'); }
    grassImage.src = 'Texture/grass.jpg';

    return true;
}

function sendImageToTexture(image, unit, samplerName) {
    var texture = gl.createTexture();   // Create a texture object
    if (!texture) {
        console.log('Failed to create the texture object');
        return false;
    }

    gl.activeTexture(gl.TEXTURE0 + unit); // Enable texture unit0
    gl.bindTexture(gl.TEXTURE_2D, texture); // Bind the texture object to the target
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); // Flip the image's y axis
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); // Set the texture parameters
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);  // Add this
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image); // Set the texture image

    var samplerLocation = gl.getUniformLocation(gl.program, samplerName);
    gl.uniform1i(samplerLocation, unit); // Set the texture unit 0 to the sampler

    console.log('finished loadTexture');
}

function main() {

    // Set up canvas and gl variable
    setupWebGL();
    // Set up GLSL shader programs and connect GLSL variables
    connectVariablesToGLSL();

    // Set up actions for the HTML UI elements
    addActionsForHtmlUI();

    let isDragging = false;
    let lastX = 0, lastY = 0;

    canvas.onmousedown = function(e) {
        // click(e);
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
    };

    window.onmousemove = function(e) {
        if (!isDragging) return;
        let dx = e.clientX - lastX;
        g_globalAngle += dx * 0.5;
        lastX = e.clientX;
        renderAllShapes();
    };

    window.onmouseup = function() {
        isDragging = false;
    };

    document.onkeydown = keydown;

    initTextures();
    initMap();
    initAnimals();

    canvas.onclick = function() {
        canvas.requestPointerLock();
    }

    document.addEventListener('mousemove', function(e) {
        if (document.pointerLockElement === canvas) {
            g_camera.rotateMouse(e.movementX, e.movementY);
            renderAllShapes();
        }
    });

    g_camera = new Camera();

    // Specify the color for clearing <canvas>
    gl.clearColor(0.0, 0.0, 0.0, 1.0);

    // Clear <canvas>
    // gl.clear(gl.COLOR_BUFFER_BIT);
    // renderAllShapes();
    requestAnimationFrame(tick);

    // Instead of loading an OBJ, create a simple triangle model
    // Load the actual ring OBJ
    g_model = new Model();
    g_model.loadOBJ('models/Triangle.obj', function() {
        console.log('Triangle loaded with', g_model.vertices.length, 'vertices');
        g_model.color = [1.0, 0.5, 0.0, 1.0];
        g_model.textureNum = -2;
        console.log('Triangle ready to render');
    });
}


var g_shapesList = []; // The array for the shapes that have been drawn

function click(ev) {

    // Check for Shift+Click for poke animation
    if (ev.shiftKey) {
        // Trigger poke animation
        g_armAngle = 60;
        setTimeout(() => {
            if (!g_armAnimation) g_armAngle = 0;
        }, 500);
        return;
    }
    

    // Extract the event click and return it in WebGL coordinates
    let [x, y] = convertCoordinatesEventToGL(ev);

    // Create and store the new point
    let point;
    if (g_selectedType == POINT) {
        point = new Point();
    } else if (g_selectedType == TRIANGLE) {
        point = new Triangle();
    } else if (g_selectedType == CIRCLE) {
        point = new Circle();
    }

    point.position = [x, y];
    point.color = g_selectedColor.slice();
    point.size = g_selectedSize;
    g_shapesList.push(point);

    saveState();
    // Draw every shape that is supposed to be in the canvas
    renderAllShapes();
}

var g_startTime = performance.now()/1000.0;
var g_seconds = performance.now()/1000.0 - g_startTime;

function tick() {
    g_seconds = performance.now()/1000.0 - g_startTime;
    updateAnimationAngles();
    renderAllShapes();
    requestAnimationFrame(tick);
}

function updateAnimationAngles() {
    if (g_yellowAnimation) {
        g_yellowAngle = (45*Math.sin(g_seconds));
    }

    if (g_magentaAnimation) {
        g_magentaAngle = (45*Math.sin(3*g_seconds));
    }

    g_lightPos[0] = 42 + Math.cos(g_seconds) * 10;
}

function keydown(ev) {
    if (ev.keyCode == 68) { // D key
        g_camera.right();
    } else
    if (ev.keyCode == 65) { // A Key
        g_camera.left();
    }
    if (ev.keyCode == 87) { // W key
        g_camera.forward();
    }
    if (ev.keyCode == 83) { // S key
        g_camera.back();
    }
    if (ev.keyCode == 81) { // Q key
        g_camera.panLeft();
    }
    if (ev.keyCode == 69) { // E key
        g_camera.panRight();
    }
    if (ev.keyCode == 66) { // B key
        addBlockInFront();
    }
    if (ev.keyCode == 86) { // V key
        removeBlockInFront();
    }
    renderAllShapes();
    console.log(ev.keyCode);
}

function addBlockInFront() {
    var f = new Vector3();
    f.set(g_camera.at);
    f.sub(g_camera.eye);
    f.normalize();

    var blockX = Math.round(g_camera.eye.elements[0] + f.elements[0] * 2);
    var blockY = Math.round(g_camera.eye.elements[1] + f.elements[1] * 2);
    var blockZ = Math.round(g_camera.eye.elements[2] + f.elements[2] * 2);

    // Convert world position to map coordinates (walls are at +25 offset)
    var mapX = blockX - 25;
    var mapZ = blockZ - 25;

    if (mapX >= 0 && mapX < 32 && mapZ >= 0 && mapZ < 32) {
        if (g_map[mapX][mapZ] < 4) {  // Max height 4
            g_map[mapX][mapZ]++;  // Increase height
            console.log("Added block at map position", mapX, mapZ, "new height:", g_map[mapX][mapZ]);
        }
    }
}

function removeBlockInFront() {
    var f = new Vector3();
    f.set(g_camera.at);
    f.sub(g_camera.eye);
    f.normalize();

    var blockX = Math.round(g_camera.eye.elements[0] + f.elements[0] * 2);
    var blockZ = Math.round(g_camera.eye.elements[2] + f.elements[2] * 2);

    // Convert world position to map coordinates (walls are at +25 offset)
    var mapX = blockX - 25;
    var mapZ = blockZ - 25;

    if (mapX >= 0 && mapX < 32 && mapZ >= 0 && mapZ < 32) {
        if (g_map[mapX][mapZ] > 0) {
            g_map[mapX][mapZ]--;  // Decrease height
            console.log("Removed block at map position", mapX, mapZ, "new height:", g_map[mapX][mapZ]);
        }
    }
}

var g_map = [];

function initMap() {
    for (var i = 0; i < 32; i++) {
        g_map[i] = [];
        for (var j = 0; j < 32; j++) {
            if (i == 0 || i == 31 || j == 0 || j == 31) {
                g_map[i][j] = 3; // Wall
            }
            else if ((i > 10 && i < 22) && (j > 10 && j < 22)) {
                if (i == 11 || i == 21 || j == 11 || j == 21) {
                    g_map[i][j] = 2; // Inner wall
                } else {
                    g_map[i][j] = 0; // Empty space
                }
            }
            else if (Math.random() < 0.08) {
                g_map[i][j] = 1; // Ground
            }
            else if ((i == 15 || i == 16) && (j == 15 || j == 16)) {
                g_map[i][j] = 4; // Special center area
            }
            else {
                g_map[i][j] = 0; // Empty space
            }
        }
    }
}

function drawMap() {
    for (var x = 0; x < 32; x++) {
        for (var z = 0; z < 32; z++) {
            var height = g_map[x][z];
            if (height > 0) {
                for (var y = 0; y < height; y++) {
                    var wall = new Cube();
                    wall.textureNum = 0;
                    wall.matrix = new Matrix4();
                    wall.matrix.translate(x + 25, y + 0.5, z + 25);
                    wall.renderfaster();
                }
            }
        }
    }
}

function initAnimals() {
    g_animals.push({ x: 45, z: 38, color: [0.6, 0.4, 0.2, 1.0] })
    g_animals.push({ x: 43, z: 42, color: [0.7, 0.5, 0.3, 1.0] })
    g_animals.push({ x: 48, z: 41, color: [0.5, 0.3, 0.1, 1.0] })
    g_animals.push({ x: 40, z: 44, color: [0.8, 0.6, 0.4, 1.0] });
    g_animals.push({ x: 46, z: 36, color: [0.6, 0.5, 0.2, 1.0] });
}

// Draw every shape that is supposed to be in the canvas
function renderAllShapes() {
    // Check the time at the start of this function
    var startTime = performance.now();

    // Pass the projection matrix
    var projMat=new Matrix4();
    projMat.setPerspective(50, 1*canvas.width/canvas.height, 1, 100);
    gl.uniformMatrix4fv(u_ProjectionMatrix, false, projMat.elements);

    // Pass the view matrix
    var viewMat=new Matrix4();
    viewMat.setLookAt(
        g_camera.eye.elements[0], g_camera.eye.elements[1], g_camera.eye.elements[2],
        g_camera.at.elements[0], g_camera.at.elements[1], g_camera.at.elements[2],
        g_camera.up.elements[0], g_camera.up.elements[1], g_camera.up.elements[2]
    );
    // viewMat.setLookAt(0, 0, 3, 0, 0, -100, 0, 1, 0);
    gl.uniformMatrix4fv(u_ViewMatrix, false, viewMat.elements);

    // Pass the matrix to u_GlobalRotateMatrix variable
    var globalRotMat = new Matrix4().rotate(0, 0, 1, 0);
    gl.uniformMatrix4fv(u_GlobalRotateMatrix, false, globalRotMat.elements);

    gl.uniform3f(u_lightPos, g_lightPos[0], g_lightPos[1], g_lightPos[2]);
    gl.uniform3f(u_cameraPos, g_camera.eye.elements[0], g_camera.eye.elements[1], g_camera.eye.elements[2]);
    gl.uniform1i(u_lightOn, g_lightOn);
    gl.uniform3f(u_lightColor, g_lightColor[0], g_lightColor[1], g_lightColor[2]);
    gl.uniform1i(u_spotOn, g_spotOn);
    gl.uniform3f(u_spotPos, g_spotPos[0], g_spotPos[1], g_spotPos[2]);

    // Clear <canvas>
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // drawMap();  
    
    // Draw the sky
    var sky = new Cube();
    sky.textureNum = 1; 
    sky.matrix = new Matrix4();
    if (g_normalOn) sky.textureNum = -3;
    sky.matrix.scale(35, 35, 35);
    sky.matrix.translate(0.67, 0, 0.66);
    sky.render();

    // Draw the body cube
    var body = new Cube();
    body.color = [1.0, 0.0, 0.0, 1.0];
    if (g_normalOn) body.textureNum = -3;
    body.matrix.setTranslate(42.25, 0.5, 40.30);
    body.matrix.rotate(-5, 1, 0, 0);
    body.matrix.scale(-0.5, 0.3, 0.5);
    body.normalMatrix.setInverseOf(body.matrix).transpose();
    body.render();

    // Yellow arm
    var yellowArm = new Cube();
    if (g_normalOn) yellowArm.textureNum = -3;
    yellowArm.color = [1.0, 1.0, 0.0 , 1.0];
    yellowArm.matrix.setTranslate(42.0, 0.5, 40.25);
    yellowArm.matrix.rotate(-5, 1, 0, 0);
    yellowArm.matrix.rotate(-g_yellowAngle, 0, 0, 1);
    var yellowCoordinatesMat=new Matrix4(yellowArm.matrix);
    yellowArm.matrix.scale(0.25, 0.7, 0.5);
    yellowArm.matrix.translate(-0.5, 0.2, 0.0);
    yellowArm.normalMatrix.setInverseOf(yellowArm.matrix).transpose();
    yellowArm.render();

    // Magenta box
    var magenta = new Cube();
    magenta.color = [1.0, 0.0, 1.0, 1.0];
    if (g_normalOn) magenta.textureNum = -3;
    magenta.matrix = yellowCoordinatesMat;
    magenta.matrix.translate(0.0, 0.65, 0.0);
    magenta.matrix.rotate(g_magentaAngle, 0, 0, 1);
    magenta.matrix.scale(0.3, 0.3, 0.3);
    magenta.matrix.translate(-0.5, 0.4, -0.001);
    magenta.render();

    // Ground plane
    var ground = new Cube();
    ground.textureNum = 2; 
    ground.matrix = new Matrix4();
    ground.matrix.translate(23.5, 0, 23);
    ground.matrix.scale(35, 0.5 + Math.sin(Date.now() * 0.001) * 0.2, 35);
    ground.render();

    // Animal
    for (var i = 0; i < g_animals.length; i++) {
        var animal = new Cube();
        animal.color = g_animals[i].color
        animal.textureNum = -2;
        animal.matrix = new Matrix4();
        animal.matrix.translate(g_animals[i].x, 0.3, g_animals[i].z);
        animal.matrix.scale(0.5, 0.5, 0.5);
        animal.render();
    }

    // Gold collectible
    var gold = new Cube();
    gold.color = [1.0, 0.8, 0.0, 1.0];
    gold.textureNum = -2;
    gold.matrix = new Matrix4();
    gold.matrix.translate(g_goldX, 0.5, g_goldZ);
    gold.matrix.scale(0.4, 0.4, 0.4);
    gold.render();

    // Sphere
    var sphere = new Sphere();
    sphere.color = [1.0, 0.0, 0.0, 1.0];
    sphere.matrix = new Matrix4();
    sphere.matrix.setTranslate(42, 2, 35);
    sphere.matrix.scale(1.5, 1.5, 1.5);
    sphere.render();

    // Light
    var light = new Cube();
    light.color = [1, 1, 0, 1];
    light.textureNum = -2;
    light.matrix = new Matrix4();
    light.matrix.setTranslate(g_lightPos[0], g_lightPos[1], g_lightPos[2]);
    light.matrix.scale(0.3, 0.3, 0.3);
    light.render();

    // Spotlight 
    var spotMarker = new Cube();
    spotMarker.color = [0.0, 1.0, 1.0, 1.0]; 
    spotMarker.textureNum = -2;
    spotMarker.matrix = new Matrix4();
    spotMarker.matrix.setTranslate(g_spotPos[0], g_spotPos[1], g_spotPos[2]);
    spotMarker.matrix.scale(0.25, 0.25, 0.25);
    spotMarker.render();


    if (g_model && g_model.vertices && g_model.vertices.length > 0) {
        var modelMat = new Matrix4();
        // Start with identity (same as triangle)
        // Then add scale
        modelMat.scale(10, 10, 10);  // Try different scales: 1, 5, 10, 100
        modelMat.setTranslate(44, 2.5, 37);
        
        gl.uniformMatrix4fv(u_ModelMatrix, false, modelMat.elements);
        gl.uniformMatrix4fv(u_NormalMatrix, false, modelMat.elements);
        gl.uniform1i(u_whichTexture, -2);
        gl.uniform4f(u_FragColor, 1.0, 0.8, 0.2, 1.0);  // Bright red
        gl.uniform1i(u_lightOn, g_lightOn);
        
        gl.bindBuffer(gl.ARRAY_BUFFER, g_model.vertexBuffer);
        gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(a_Position);
        
        gl.drawArrays(gl.TRIANGLES, 0, g_model.vertices.length / 3);
    }

    // Check if player collected the gold
    var playerX = g_camera.eye.elements[0];
    var playerZ = g_camera.eye.elements[2];
    var dist = Math.hypot(playerX - g_goldX, playerZ - g_goldZ);
    if (dist < 1) {
        g_score++;
        console.log("Score: " + g_score);
        document.getElementById('score').innerHTML = "Score: " + g_score;
        g_goldX = 30 + Math.random() * 25;
        g_goldZ = 30 + Math.random() * 25;
    }

    // Check the time at the end of this function and show on web page
    var duration = performance.now() - startTime;
    sendTextToHTML(" ms: " + Math.floor(duration) + " fps: " + Math.floor(10000/duration)/10, "performance");
}

// Set the text of a HTML element
function sendTextToHTML(text, htmlID) {
    var htmlElm = document.getElementById(htmlID);
    if (!htmlElm) {
        console.log("Failed to get " + htmlID + " from HTML");
        return;
    }
    htmlElm.innerHTML = text;
}