package com.TuraTrip.backend.services;

import com.TuraTrip.backend.configs.JwtUtils;
import com.TuraTrip.backend.dtos.response.UsuarioResponse;
import com.TuraTrip.backend.mappers.UsuarioMapper;
import com.TuraTrip.backend.models.Usuario;
import com.TuraTrip.backend.repositories.RolRepository;
import com.TuraTrip.backend.repositories.TokenRepository;
import com.TuraTrip.backend.repositories.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@ExtendWith(MockitoExtension.class)
class UsuarioGoogleProfileTest {

    @Mock private UsuarioRepository usuarioRepository;
    @Mock private RolRepository rolRepository;
    @Mock private TokenRepository tokenRepository;
    @Mock private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    @Mock private UsuarioMapper usuarioMapper;
    @Mock private EmailService emailService;
    @Mock private JwtUtils jwtUtils;

    private UsuarioServiceImpl usuarioService;
    private MockRestServiceServer googleServer;

    @BeforeEach
    void setUp() {
        usuarioService = new UsuarioServiceImpl(
                usuarioRepository, rolRepository, tokenRepository, passwordEncoder, usuarioMapper, emailService, jwtUtils);
        RestTemplate restTemplate = (RestTemplate) ReflectionTestUtils.getField(usuarioService, "restTemplate");
        googleServer = MockRestServiceServer.createServer(restTemplate);
        ReflectionTestUtils.setField(usuarioService, "googleClientId", "test-client");
    }

    @Test
    void conservaNombreYFotoPersonalizadosEnIniciosPosterioresConGoogle() {
        Usuario usuario = Usuario.builder()
                .id(10L)
                .nombre("Empresa personalizada")
                .correo("empresa@example.com")
                .fotoPerfil("perfiles/logo-empresa.png")
                .habilitado(true)
                .build();
        long expiracion = System.currentTimeMillis() / 1000 + 300;
        String respuestaGoogle = """
                {
                  "email": "empresa@example.com",
                  "email_verified": "true",
                  "name": "Nombre de Google",
                  "picture": "https://example.com/google-profile.jpg",
                  "aud": "test-client",
                  "iss": "https://accounts.google.com",
                  "exp": "%d"
                }
                """.formatted(expiracion);

        googleServer.expect(requestTo("https://oauth2.googleapis.com/tokeninfo?id_token=valid-token"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(respuestaGoogle, MediaType.APPLICATION_JSON));
        when(usuarioRepository.findByCorreo("empresa@example.com")).thenReturn(Optional.of(usuario));
        when(usuarioRepository.save(usuario)).thenReturn(usuario);
        when(jwtUtils.generateToken(usuario)).thenReturn("jwt");
        when(usuarioMapper.toResponse(usuario)).thenReturn(
                new UsuarioResponse(10L, usuario.getNombre(), usuario.getCorreo(), true, java.util.Set.of(), null,
                        usuario.getFotoPerfil()));

        usuarioService.autenticarConGoogle("valid-token");

        googleServer.verify();
        assertEquals("Empresa personalizada", usuario.getNombre());
        assertEquals("perfiles/logo-empresa.png", usuario.getFotoPerfil());
        verify(usuarioRepository).save(usuario);
    }
}
