package com.TuraTrip.backend.exceptions;

/**
 * Error al verificar o procesar la autenticación con Google.
 */
public class GoogleAuthException extends RuntimeException {
    public GoogleAuthException(String message) {
        super(message);
    }

    public GoogleAuthException(String message, Throwable cause) {
        super(message, cause);
    }
}