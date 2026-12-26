package com.blendah.backend.security;

import com.blendah.backend.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtService jwtService,
            TokenBlocklist tokenBlocklist,
            UserRepository userRepository) throws Exception {

        http
            .csrf(csrf -> csrf.disable())              // stateless token API, no cookies
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())
            .authorizeHttpRequests(auth -> {
                // Public
                auth.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll();
                auth.requestMatchers("/error", "/api/health", "/api/health/**").permitAll();
                auth.requestMatchers(HttpMethod.POST,
                        "/api/auth/register", "/api/auth/login", "/api/auth/admin/login").permitAll();
                auth.requestMatchers(HttpMethod.GET, "/api/store/**").permitAll();

                // Admin Portal only
                auth.requestMatchers("/api/admin/**").hasRole("ADMIN");
                auth.requestMatchers("/api/mini-apps", "/api/mini-apps/**").hasRole("ADMIN");

                // Everything else needs a logged-in user
                auth.anyRequest().authenticated();
            })
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, e) -> {
                    Object reason = request.getAttribute(JwtAuthFilter.AUTH_ERROR_ATTRIBUTE);
                    SecurityErrorWriter.write(response, HttpServletResponse.SC_UNAUTHORIZED,
                            reason != null ? reason.toString() : "Please log in to continue.");
                })
                .accessDeniedHandler((request, response, e) ->
                    SecurityErrorWriter.write(response, HttpServletResponse.SC_FORBIDDEN,
                            "You do not have permission to do this."))
            )
            .addFilterBefore(new JwtAuthFilter(jwtService, tokenBlocklist, userRepository),
                    UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** Lets Expo web / browser clients call the API. Native apps don't need CORS. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
