package com.TuraTrip.backend.controllers;

import com.TuraTrip.backend.dtos.request.GoogleLoginRequest;
import com.TuraTrip.backend.dtos.request.LoginRequest;
import com.TuraTrip.backend.dtos.request.RegistroRequest;
import com.TuraTrip.backend.dtos.response.AuthResponse;
import com.TuraTrip.backend.dtos.response.MensajeResponse;
import com.TuraTrip.backend.dtos.response.UsuarioResponse;
import com.TuraTrip.backend.exceptions.AccesoNoAutorizadoException;
import com.TuraTrip.backend.mappers.UsuarioMapper;
import com.TuraTrip.backend.models.Usuario;
import com.TuraTrip.backend.services.UsuarioActual;
import com.TuraTrip.backend.services.UsuarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UsuarioService usuarioService;
    private final UsuarioActual usuarioActual;
    private final UsuarioMapper usuarioMapper;

    /**
     * Valida la sesión vigente: exige un token Bearer válido (el filtro JWT corre en
     * esta ruta) y devuelve el usuario autenticado. La web y las apps Kotlin la usan
     * para comprobar al arrancar si el token guardado sigue siendo bueno.
     * Sin token o con token expirado responde 401.
     */
    @GetMapping("/sesion")
    public ResponseEntity<UsuarioResponse> sesion() {
        Usuario usuario = usuarioActual.obtener()
                .orElseThrow(() -> new AccesoNoAutorizadoException(
                        "La sesión ya no es válida. Inicia sesión de nuevo."));

        return ResponseEntity.ok(usuarioMapper.toResponse(usuario));
    }

    @PostMapping("/registro")
    public ResponseEntity<UsuarioResponse> registrar(
            @Valid @RequestBody RegistroRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(usuarioService.registrar(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(usuarioService.login(request));
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> google(
            @Valid @RequestBody GoogleLoginRequest request) {
        return ResponseEntity.ok(usuarioService.autenticarConGoogle(request.idToken()));
    }

    @PostMapping("/google/registro")
    public ResponseEntity<AuthResponse> googleRegistro(
            @Valid @RequestBody GoogleLoginRequest request) {
        return ResponseEntity.ok(usuarioService.registrarConGoogle(request.idToken()));
    }

    @PostMapping("/google/login")
    public ResponseEntity<AuthResponse> googleLogin(
            @Valid @RequestBody GoogleLoginRequest request) {
        return ResponseEntity.ok(usuarioService.loginConGoogle(request.idToken()));
    }
    @GetMapping("/verificar")
    public ResponseEntity<MensajeResponse> verificarCuenta(
            @RequestParam("token") String token) {
        usuarioService.confirmarToken(token);
        return ResponseEntity.ok(
                new MensajeResponse("Cuenta verificada exitosamente. Ya puedes iniciar sesión."));
    }

    @PostMapping("/reenviar-verificacion")
    public ResponseEntity<MensajeResponse> reenviarVerificacion(@RequestBody Map<String, String> request) {
        String correo = request.get("correo");
        usuarioService.generarNuevoTokenVerificacion(correo);
        return ResponseEntity.ok(new MensajeResponse("Se ha enviado un nuevo enlace a tu correo."));
    }

    @PostMapping("/restablecer-clave/solicitar")
    public ResponseEntity<MensajeResponse> solicitarRecuperacion(
            @RequestBody Map<String, String> request) {
        usuarioService.solicitarRecuperacionClave(request.get("correo"));
        return ResponseEntity.ok(
                new MensajeResponse("Si el correo existe, se enviará un enlace de recuperación."));
    }

    @PostMapping("/restablecer-clave/confirmar")
    public ResponseEntity<MensajeResponse> confirmarRestablecer(
            @RequestBody Map<String, String> request) {
        usuarioService.cambiarClaveConToken(
                request.get("token"),
                request.get("nuevaClave"));
        return ResponseEntity.ok(
                new MensajeResponse("Contraseña restablecida de manera exitosa."));
    }
}
