class Cone {
    constructor() {
        this.type = 'cone';
        this.color = [1.0, 1.0, 1.0, 1.0];
        this.matrix = new Matrix4();
    }

    render(color) {
        var rgba = color || this.color;
        
        gl.uniform4f(u_FragColor, rgba[0], rgba[1], rgba[2], rgba[3]);
        gl.uniformMatrix4fv(u_ModelMatrix, false, this.matrix.elements);

        // Cone made of 4 triangles
        drawTriangle3D([0.0, 0.5, 0.0,   -0.4, -0.5, 0.4,   0.4, -0.5, 0.4]);
        drawTriangle3D([0.0, 0.5, 0.0,    0.4, -0.5, 0.4,   0.4, -0.5, -0.4]);
        drawTriangle3D([0.0, 0.5, 0.0,    0.4, -0.5, -0.4,  -0.4, -0.5, -0.4]);
        drawTriangle3D([0.0, 0.5, 0.0,   -0.4, -0.5, -0.4,  -0.4, -0.5, 0.4]);
    }
}