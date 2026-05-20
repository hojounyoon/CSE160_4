class Camera {
    constructor() {
        this.eye = new Vector3([42.25, 2, 45]);
        this.at = new Vector3([42.25, 2, 40.25]);
        this.up = new Vector3([0, 1, 0]);
    }

    forward() {
        var f = new Vector3();
        f.set(this.at);
        f.sub(this.eye);
        var len = f.magnitude();
        f.div(len);
        this.at.add(f);
        this.eye.add(f);
    }

    back() {
        var f = new Vector3();
        f.set(this.eye);
        f.sub(this.at);
        var len = f.magnitude();
        f.div(len);
        this.at.add(f);
        this.eye.add(f);
    }

    left() {
        var f = new Vector3();
        f.set(this.eye);
        f.sub(this.at);
        var len = f.magnitude();
        f.div(len);
        var s = Vector3.cross(f, this.up);
        var slen = s.magnitude();
        s.div(slen);
        this.at.add(s);
        this.eye.add(s);
    }

    right() {
        var f = new Vector3();
        f.set(this.at);
        f.sub(this.eye);
        var len = f.magnitude();
        f.div(len);
        var s = Vector3.cross(this.up, f);
        var slen = s.magnitude();
        s.div(slen);
        this.at.sub(s);
        this.eye.sub(s);
    }

    panLeft() {
        // Get the direction vector from eye to at
        var f = new Vector3();
        f.set(this.at);
        f.sub(this.eye);
        
        // Rotate around the up vector
        var rotationMatrix = new Matrix4();
        rotationMatrix.setRotate(5, this.up.elements[0], this.up.elements[1], this.up.elements[2]);
        
        // Apply rotation to the direction vector
        var f_prime = rotationMatrix.multiplyVector3(f);
        
        // Set new at position
        this.at = new Vector3();
        this.at.set(this.eye);
        this.at.add(f_prime);
    }

    panRight() {
        // Get the direction vector from eye to at
        var f = new Vector3();
        f.set(this.at);
        f.sub(this.eye);
        
        // Rotate around the up vector (negative angle)
        var rotationMatrix = new Matrix4();
        rotationMatrix.setRotate(-5, this.up.elements[0], this.up.elements[1], this.up.elements[2]);
        
        // Apply rotation to the direction vector
        var f_prime = rotationMatrix.multiplyVector3(f);
        
        // Set new at position
        this.at = new Vector3();
        this.at.set(this.eye);
        this.at.add(f_prime);
    }

    rotateMouse(deltaX, deltaY) {
        let sensitivity = 0.5;

        g_yaw += deltaX * sensitivity;

        g_pitch += deltaY * sensitivity;
        if (g_pitch > 89) g_pitch = 89;
        if (g_pitch < -89) g_pitch = -89;

        var direction = new Vector3([
            Math.cos(g_yaw * Math.PI / 180) * Math.cos(g_pitch * Math.PI / 180),
            Math.sin(g_pitch * Math.PI / 180),
            Math.sin(g_yaw * Math.PI / 180) * Math.cos(g_pitch * Math.PI / 180)
        ]); 
        direction.normalize();

        this.at = new Vector3();
        this.at.set(this.eye);
        this.at.add(direction);
    }
}