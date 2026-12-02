// Curvatura del fish-eye (MenuScreen la usa también para corregir el ratón)
const crtFishEyeStrength = 0.25;

const televisionShader = `
float hash(vec2 p)
{
    p = fract(p * .3197);
    return fract(1. + sin(51. * p.x + 73. * p.y) * 13753.3);
}

void mainImage(out vec4 c, vec2 p)
{
    // Coordenadas normalizadas (0–1)
    vec2 uv = p / iResolution.xy;

    // Centrar
    vec2 centered = uv - 0.5;

    // ----- Fish-eye -----
    float strength = ${crtFishEyeStrength.toFixed(3)}; // mayor valor = más curva
    float r = length(centered);
    float theta = atan(centered.y, centered.x);
    float r2 = r / (1.0 - strength * r * r);
    vec2 distorted = r2 * vec2(cos(theta), sin(theta)) + 0.5;
    // fuera del rango: negro
    if (distorted.x < 0.0 || distorted.x > 1.0 || distorted.y < 0.0 || distorted.y > 1.0)
    {
        c = vec4(0.0);
        return;
    }

    // Muestra color base desde la textura
    c = texture(iChannel0, distorted);

    // ----- Static noise -----
    const float staticAlpha = .1;
    const float staticScale = .002;
    c += staticAlpha * hash(floor(uv / staticScale) + mod(iTime * 500., 1e3));

    // ----- Scan lines -----
    const float scanlineScale = 2.;
    const float scanlineAlpha = .3;
    c *= 1. - scanlineAlpha * cos(uv.y * 2. * iResolution.y / scanlineScale);

    // ----- Bloom simple -----
    const float blurSize = .002;
    const float bloomIntensity = .2;
    vec4 bloom = vec4(0);
    bloom += texture(iChannel0, distorted + vec2(-2.*blurSize, 0)) * .12;
    bloom += texture(iChannel0, distorted + vec2(   -blurSize, 0)) * .24;
    bloom += texture(iChannel0, distorted)                         * .28;
    bloom += texture(iChannel0, distorted + vec2(    blurSize, 0)) * .24;
    bloom += texture(iChannel0, distorted + vec2( 2.*blurSize, 0)) * .12;
    bloom += texture(iChannel0, distorted + vec2(0, -2.*blurSize)) * .12;
    bloom += texture(iChannel0, distorted + vec2(0,    -blurSize)) * .24;
    bloom += texture(iChannel0, distorted)                         * .28;
    bloom += texture(iChannel0, distorted + vec2(0,     blurSize)) * .24;
    bloom += texture(iChannel0, distorted + vec2(0,  2.*blurSize)) * .12;
    c += bloom * bloomIntensity;
}
`;
