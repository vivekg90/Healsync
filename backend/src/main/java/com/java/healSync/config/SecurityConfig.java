package com.java.healSync.config;

import com.java.healSync.config.filter.JwtAuthFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter, UserDetailsService userDetailsService) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Public auth & discovery endpoints
                        .requestMatchers("/auth/login", "/auth/registration").permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/specializations/all",
                                "/hospitals/all",
                                "/hospitals/{id}",
                                "/doctors/public/**",
                                "/doctors/{id}",
                                "/reviews/doctor/**",
                                "/api/ambulances/available/**"
                        ).permitAll()
                        .requestMatchers(HttpMethod.POST, "/appointments/get-filtered-time", "/appointments/check-availability").permitAll()

                        // Patient + Admin endpoints
                        .requestMatchers(
                                "/patients/**",
                                "/appointments/create",
                                "/appointments/patient/**",
                                "/appointments/update/**",
                                "/auth/appointments/delete/**",
                                "/reviews/add",
                                "/api/payments/**",
                                "/api/ambulances/book"
                        ).hasAnyRole("PATIENT", "ADMIN")

                        // Doctor + Admin endpoints
                        .requestMatchers(
                                "/doctors/update/**",
                                "/appointments/doctor/**",
                                "/appointments/update-status/**",
                                "/appointments/doctor-load/**"
                        ).hasAnyRole("DOCTOR", "ADMIN")

                        // Admin-only endpoints
                        .requestMatchers(
                                "/auth/all",
                                "/auth/delete/**",
                                "/auth/update/**",
                                "/auth/appointments/**",
                                "/doctors/verify/**",
                                "/doctors/all",
                                "/hospitals/add",
                                "/hospitals/update/**",
                                "/hospitals/delete/**",
                                "/hospitals/*/images/**",
                                "/specializations/add",
                                "/specializations/update/**",
                                "/specializations/delete/**",
                                "/api/ambulances/add",
                                "/api/ambulances/all",
                                "/appointments/doctors-availability-summary"
                        ).hasRole("ADMIN")

                        // Any logged-in user (profile lookup, image upload)
                        .anyRequest().authenticated()
                )
                .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.setAllowedOrigins(Arrays.asList(
                frontendUrl,
                "http://localhost:5173",
                "http://localhost:3000"
        ));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}