package com.asere.user.config;

import com.asere.user.enums.Role;
import com.asere.user.model.User;
import com.asere.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initUsers(UserRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (!repo.existsByEmail("admin@asere.cl")) {
                repo.save(User.builder()
                        .name("Administrador")
                        .email("admin@asere.cl")
                        .password(encoder.encode("admin123"))
                        .role(Role.ADMIN)
                        .build());
                System.out.println(">>> Usuario ADMIN creado: admin@asere.cl / admin123");
            }
            if (!repo.existsByEmail("vendedor@asere.cl")) {
                repo.save(User.builder()
                        .name("Vendedor Asere")
                        .email("vendedor@asere.cl")
                        .password(encoder.encode("vendedor123"))
                        .role(Role.VENDEDOR)
                        .build());
                System.out.println(">>> Usuario VENDEDOR creado: vendedor@asere.cl / vendedor123");
            }
        };
    }
}
