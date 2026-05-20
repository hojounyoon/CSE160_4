class Model {
    constructor() {
        this.vertices = [];
        this.normals = [];
        this.uvs = [];
        this.indices = [];
        this.matrix = new Matrix4();
        this.textureNum = -2;
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.normalMatrix = new Matrix4();
    }

    loadOBJ(filename, callback) {
        fetch(filename)
            .then(response => response.text())
            .then(text => {
                this.parseOBJ(text);
                this.setupBuffers();
                if (callback) callback();
            })
            .catch(error => console.log('Error loading OBJ:', error));
    }

    parseOBJ(text) {
        const lines = text.split('\n');
        const verts = [];
        const norms = [];
        const uvs = [];

        console.log("Total lines in OBJ:", lines.length);
        
        for (let line of lines) {
            const parts = line.trim().split(/\s+/);
            if (parts.length === 0) continue;
            
            if (parts[0] === 'v') {
                // Vertex position
                verts.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]));
            } else if (parts[0] === 'vn') {
                // Vertex normal
                norms.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]));
            } else if (parts[0] === 'vt') {
                // Texture coordinate
                uvs.push(parseFloat(parts[1]), parseFloat(parts[2]));
            } else if (parts[0] === 'f') {
                // Face (triangulate - assuming triangles)
                for (let i = 1; i <= 3; i++) {
                    const indices = parts[i].split('/');
                    const vertIdx = parseInt(indices[0]) - 1;
                    this.vertices.push(verts[vertIdx*3], verts[vertIdx*3+1], verts[vertIdx*3+2]);
                    
                    if (uvs.length > 0 && indices[1]) {
                        const uvIdx = parseInt(indices[1]) - 1;
                        this.uvs.push(uvs[uvIdx*2], uvs[uvIdx*2+1]);
                    }
                    
                    if (norms.length > 0 && indices[2]) {
                        const normIdx = parseInt(indices[2]) - 1;
                        this.normals.push(norms[normIdx*3], norms[normIdx*3+1], norms[normIdx*3+2]);
                    }
                }
            }
        }

        console.log("Vertices found:", verts.length / 3);
        console.log("Faces processed:", this.vertices.length / 3);
        
        // If no normals in OBJ, generate flat normals
        if (this.normals.length === 0 && this.vertices.length > 0) {
            this.generateNormals();
        }
    }
    
    generateNormals() {
        // Generate face normals
        for (let i = 0; i < this.vertices.length; i += 9) {
            const v1 = [this.vertices[i], this.vertices[i+1], this.vertices[i+2]];
            const v2 = [this.vertices[i+3], this.vertices[i+4], this.vertices[i+5]];
            const v3 = [this.vertices[i+6], this.vertices[i+7], this.vertices[i+8]];
            
            const edge1 = [v2[0]-v1[0], v2[1]-v1[1], v2[2]-v1[2]];
            const edge2 = [v3[0]-v1[0], v3[1]-v1[1], v3[2]-v1[2]];
            
            // Cross product
            const normal = [
                edge1[1]*edge2[2] - edge1[2]*edge2[1],
                edge1[2]*edge2[0] - edge1[0]*edge2[2],
                edge1[0]*edge2[1] - edge1[1]*edge2[0]
            ];
            
            // Normalize
            const len = Math.sqrt(normal[0]*normal[0] + normal[1]*normal[1] + normal[2]*normal[2]);
            if (len > 0) {
                normal[0] /= len;
                normal[1] /= len;
                normal[2] /= len;
            } else {
                normal[0] = 0;
                normal[1] = 1;
                normal[2] = 0;
            }
            
            for (let j = 0; j < 3; j++) {
                this.normals.push(normal[0], normal[1], normal[2]);
            }
        }
    }

    setupBuffers() {
        this.vertexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.vertices), gl.STATIC_DRAW);
        
        this.normalBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.normals), gl.STATIC_DRAW);
        
        if (this.uvs.length > 0) {
            this.uvBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.uvs), gl.STATIC_DRAW);
        }
    }

    render() {
        console.log("=== RENDER CALLED ===");
        console.log("Vertices count:", this.vertices.length);
        console.log("Vertex buffer:", this.vertexBuffer);
        
        if (this.vertices.length === 0) {
            console.warn("No vertices to render");
            return;
        }
        gl.uniform1i(u_whichTexture, this.textureNum);
        gl.uniform4f(u_FragColor, this.color[0], this.color[1], this.color[2], this.color[3]);
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);
        
        // Calculate and set normal matrix
        this.normalMatrix.setInverseOf(this.matrix).transpose();
        gl.uniformMatrix4fv(u_NormalMatrix, false, this.normalMatrix.elements);
        
        // Bind vertex buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(a_Position);
        
        // Bind normal buffer
        if (this.normalBuffer) {
            gl.bindBuffer(gl.ARRAY_BUFFER, this.normalBuffer);
            gl.vertexAttribPointer(a_Normal, 3, gl.FLOAT, false, 0, 0);
            gl.enableVertexAttribArray(a_Normal);
        }
        
        // Draw
        gl.drawArrays(gl.TRIANGLES, 0, this.vertices.length / 3);
    }
}