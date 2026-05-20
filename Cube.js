class Cube {
    constructor() {
        this.type = 'cube';
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.matrix = new Matrix4();
        this.normalMatrix = new Matrix4();
        this.textureNum = -2; // -2 = solid color, 0+ = texture
        this.cubeVerts32 = new Float32Array([
            // Front face
            0, 0, 0,   1, 1, 0,   1, 0, 0,
            0, 0, 0,   0, 1, 0,   1, 1, 0,

            // Top face
            0, 1, 0,   0, 1, 1,   1, 1, 1,
            0, 1, 0,   1, 1, 1,   1, 1, 0,

            // Right face
            1, 1, 0,   1, 1, 1,   1, 0, 0,
            1, 0, 0,   1, 1, 1,   1, 0, 1,

            // Left face
            0, 1, 0,   0, 1, 1,   0, 0, 0,
            0, 0, 0,   0, 1, 1,   0, 0, 1,

            // Bottom face     
            0, 0, 0,   0, 0, 1,   1, 0, 1,
            0, 0, 0,   1, 0, 1,   1, 0, 0,
            
            // Back face    
            0, 0, 1,   1, 1, 1,   1, 0, 1,
            0, 0, 1,   0, 1, 1,   1, 1, 1
        ]);
        this.cubeVerts = [
            // Front face
            0, 0, 0,   1, 1, 0,   1, 0, 0,
            0, 0, 0,   0, 1, 0,   1, 1, 0,

            // Top face
            0, 1, 0,   0, 1, 1,   1, 1, 1,
            0, 1, 0,   1, 1, 1,   1, 1, 0,

            // Right face
            1, 1, 0,   1, 1, 1,   1, 0, 0,
            1, 0, 0,   1, 1, 1,   1, 0, 1,

            // Left face
            0, 1, 0,   0, 1, 1,   0, 0, 0,
            0, 0, 0,   0, 1, 1,   0, 0, 1,

            // Bottom face     
            0, 0, 0,   0, 0, 1,   1, 0, 1,
            0, 0, 0,   1, 0, 1,   1, 0, 0,
            
            // Back face    
            0, 0, 1,   1, 1, 1,   1, 0, 1,
            0, 0, 1,   0, 1, 1,   1, 1, 1
        ]; 
    }

    render() {
        var rgba = this.color;

        // Set which texture to use (-2 means use solid color)
        gl.uniform1i(u_whichTexture, this.textureNum);
        
        // Pass the color (used if textureNum == -2)
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // Pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);
        gl.uniformMatrix4fv(u_NormalMatrix, false, this.normalMatrix.elements);

        // Front of cube
        drawTriangle3DUVNormal(
            [0,0,0, 1,1,0, 1,0,0],
            [0,0, 1,1, 1,0],
            [0,0,-1, 0,0,-1, 0,0,-1]
        )

        drawTriangle3DUVNormal([0,0,0, 0,1,0, 1,1,0], [0,0, 0,1, 1,1], [0,0,-1, 0,0,-1, 0,0,-1]);

        // Top of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.9, rgba[1]*0.9, rgba[2]*0.9, rgba[3]);
        drawTriangle3DUVNormal([0,1,0, 0,1,1, 1,1,1], [0,0, 0,1, 1,1], [0,1,0, 0,1,0, 0,1,0]);
        drawTriangle3DUVNormal([0,1,0, 1,1,1, 1,1,0], [0,0, 1,1, 1,0], [0,1,0, 0,1,0, 0,1,0]);

        // Pass the color of a point to u_FragColor uniform variable
        // gl.uniform4f(u_FragColor, rgba[0]*0.8, rgba[1]*0.8, rgba[2]*0.8, rgba[3]);

        // Right of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.8, rgba[1]*0.8, rgba[2]*0.8, rgba[3]);
        drawTriangle3DUVNormal([1,1,0, 1,1,1, 1,0,0], [0,0, 0,1, 1,1], [1,0,0, 1,0,0, 1,0,0]);
        drawTriangle3DUVNormal([1,0,0, 1,1,1, 1,0,1], [0,0, 1,1, 1,0], [1,0,0, 1,0,0, 1,0,0]);
        
        // Left of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.7, rgba[1]*0.7, rgba[2]*0.7, rgba[3]);
        drawTriangle3DUVNormal([0,1,0, 0,1,1, 0,0,0], [0,0, 0,1, 1,1], [-1,0,0, -1,0,0, -1,0,0]);
        drawTriangle3DUVNormal([0,0,0, 0,1,1, 0,0,1], [0,0, 1,1, 1,0], [-1,0,0, -1,0,0, -1,0,0]);

        // Botom of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.6, rgba[1]*0.6, rgba[2]*0.6, rgba[3]);
        drawTriangle3DUVNormal([0,0,0, 0,0,1, 1,0,1], [0,0, 0,1, 1,1], [0,-1,0, 0,-1,0, 0,-1,0]);
        drawTriangle3DUVNormal([0,0,0, 1,0,1, 1,0,0], [0,0, 1,1, 1,0], [0,-1,0, 0,-1,0, 0,-1,0]);

        // Back of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.5, rgba[1]*0.5, rgba[2]*0.5, rgba[3]);
        drawTriangle3DUVNormal([0,0,1, 1,1,1, 1,0,1], [0,0, 0,1, 1,1], [0,0,1, 0,0,1, 0,0,1]);
        drawTriangle3DUVNormal([0,0,1, 0,1,1, 1,1,1], [0,0, 1,1, 1,0], [0,0,1, 0,0,1, 0,0,1]);
    }

    renderfast() {
        var rgba = this.color;

        // Set which texture to use (-2 means use solid color)
        gl.uniform1i(u_whichTexture, -2);
        
        // Pass the color (used if textureNum == -2)
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // Pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        var allverts = [];

        // FRONT FACE (z = 0) - Full brightness
        allverts=allverts.concat([0,0,0, 1,1,0, 1,0,0]);
        allverts=allverts.concat([0,0,0, 0,1,0, 1,1,0]);

        // Top of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.9, rgba[1]*0.9, rgba[2]*0.9, rgba[3]);
        allverts=allverts.concat([0,1,0, 0,1,1, 1,1,1]);
        allverts=allverts.concat([0,1,0, 1,1,1, 1,1,0]);

        // Right face of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.8, rgba[1]*0.8, rgba[2]*0.8, rgba[3]);
        allverts=allverts.concat([1,1,0, 1,1,1, 1,0,0]);
        allverts=allverts.concat([1,0,0, 1,1,1, 1,0,1]);
        
        // Left of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.7, rgba[1]*0.7, rgba[2]*0.7, rgba[3]);
        allverts=allverts.concat([0,1,0, 0,1,1, 0,0,0]);
        allverts=allverts.concat([0,0,0, 0,1,1, 0,0,1]);

        // Botom of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.6, rgba[1]*0.6, rgba[2]*0.6, rgba[3]);
        allverts=allverts.concat([0,0,0, 0,0,1, 1,0,1]);
        allverts=allverts.concat([0,0,0, 1,0,1, 1,0,0]);

        // Back of cube
        // gl.uniform4f(u_FragColor, rgba[0]*0.5, rgba[1]*0.5, rgba[2]*0.5, rgba[3]);
        allverts=allverts.concat([0,0,1, 1,1,1, 1,0,1]);
        allverts=allverts.concat([0,0,1, 0,1,1, 1,1,1]);
        drawTriangle3D(allverts);
    }

    renderfaster() {
        var rgba = this.color;

        // Set which texture to use
        gl.uniform1i(u_whichTexture, this.textureNum);
        
        // Pass the color (used if textureNum == -2)
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);

        // Pass the matrix
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        

        var allVerts = [];
        var allUVs = [];
        
        // FRONT FACE
        allVerts = allVerts.concat([0,0,0, 1,1,0, 1,0,0]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        allVerts = allVerts.concat([0,0,0, 0,1,0, 1,1,0]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        
        // TOP FACE
        allVerts = allVerts.concat([0,1,0, 0,1,1, 1,1,1]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        allVerts = allVerts.concat([0,1,0, 1,1,1, 1,1,0]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        
        // RIGHT FACE
        allVerts = allVerts.concat([1,0,0, 1,1,1, 1,1,0]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        allVerts = allVerts.concat([1,0,0, 1,0,1, 1,1,1]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        
        // LEFT FACE
        allVerts = allVerts.concat([0,1,0, 0,1,1, 0,0,0]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        allVerts = allVerts.concat([0,0,0, 0,1,1, 0,0,1]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        
        // BOTTOM FACE
        allVerts = allVerts.concat([0,0,0, 0,0,1, 1,0,1]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        allVerts = allVerts.concat([0,0,0, 1,0,1, 1,0,0]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        
        // BACK FACE
        allVerts = allVerts.concat([0,0,1, 1,1,1, 1,0,1]);
        allUVs = allUVs.concat([0,0, 1,1, 1,0]);
        allVerts = allVerts.concat([0,0,1, 0,1,1, 1,1,1]);
        allUVs = allUVs.concat([0,0, 0,1, 1,1]);
        
        // Create vertex buffer
        var vertexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allVerts), gl.STATIC_DRAW);
        gl.vertexAttribPointer(a_Position, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(a_Position);
        
        // Create UV buffer
        var uvBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allUVs), gl.STATIC_DRAW);
        gl.vertexAttribPointer(a_UV, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(a_UV);
        
        // Draw all at once
        gl.drawArrays(gl.TRIANGLES, 0, allVerts.length / 3);
    }
}