// hash, as the GPU writes it: A number between 0 and 1 for a point of three numbers, the same for the same point and unlike its neighbours': chance, as a pure function.
float hash(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
