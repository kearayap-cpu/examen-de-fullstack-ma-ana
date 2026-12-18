package com.asere.booking.util;

/** Validación y normalización de RUT chileno (módulo 11). */
public final class RutUtil {

    private RutUtil() {}

    /**
     * Devuelve el RUT normalizado ("12345678-5", sin puntos y con DV en mayúscula)
     * o null si el formato o el dígito verificador son inválidos.
     */
    public static String normalize(String raw) {
        if (raw == null) return null;
        String clean = raw.replace(".", "").replace("-", "").replace(" ", "").toUpperCase();
        if (!clean.matches("\\d{7,8}[0-9K]")) return null;

        String body = clean.substring(0, clean.length() - 1);
        char dv = clean.charAt(clean.length() - 1);
        if (computeDv(body) != dv) return null;
        return body + "-" + dv;
    }

    private static char computeDv(String body) {
        int sum = 0;
        int mul = 2;
        for (int i = body.length() - 1; i >= 0; i--) {
            sum += (body.charAt(i) - '0') * mul;
            mul = (mul == 7) ? 2 : mul + 1;
        }
        int res = 11 - (sum % 11);
        if (res == 11) return '0';
        if (res == 10) return 'K';
        return (char) ('0' + res);
    }
}
