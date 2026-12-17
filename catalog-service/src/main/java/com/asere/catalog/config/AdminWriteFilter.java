package com.asere.catalog.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.SecretKey;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Protege la escritura del catálogo: crear / editar / borrar productos y servicios
 * requiere un JWT válido (emitido por user-service) con rol ADMIN.
 * Las lecturas (GET) siguen siendo públicas.
 */
@Component
public class AdminWriteFilter extends OncePerRequestFilter {

    @Value("${jwt.secret}")
    private String secret;

    private SecretKey key() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String m = request.getMethod();
        String uri = request.getRequestURI();
        boolean isWrite = m.equals("POST") || m.equals("PUT") || m.equals("PATCH") || m.equals("DELETE");
        boolean isCatalog = uri.startsWith("/api/products") || uri.startsWith("/api/services");
        return !(isWrite && isCatalog);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            deny(response, 401, "Debes iniciar sesión como administrador");
            return;
        }
        try {
            Claims claims = Jwts.parser().verifyWith(key()).build()
                    .parseSignedClaims(header.substring(7)).getPayload();
            if (!"ADMIN".equals(claims.get("role"))) {
                deny(response, 403, "Solo el rol ADMIN puede modificar el catálogo");
                return;
            }
        } catch (Exception e) {
            deny(response, 401, "Token inválido o expirado");
            return;
        }
        chain.doFilter(request, response);
    }

    private void deny(HttpServletResponse response, int status, String msg) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"error\":\"" + msg + "\"}");
    }
}
