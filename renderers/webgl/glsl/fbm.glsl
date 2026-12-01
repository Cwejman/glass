// fbm, as the GPU writes it: Noise at five scales, each finer and fainter, so it has grain within its flow, as matter has.
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++){ s += a*noise(p); p = p*2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s/0.97; }
