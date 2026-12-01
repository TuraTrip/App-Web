package com.TuraTrip.backend.dtos.request;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ValoracionExperienciaRequestTest {

    private ValidatorFactory validatorFactory;
    private Validator validator;

    @BeforeEach
    void setUp() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterEach
    void tearDown() {
        validatorFactory.close();
    }

    @Test
    void aceptaCalificacionesEntreUnaYCinco() {
        assertTrue(validator.validate(new ValoracionExperienciaRequest(1)).isEmpty());
        assertTrue(validator.validate(new ValoracionExperienciaRequest(5)).isEmpty());
    }

    @Test
    void rechazaCalificacionesFueraDelRango() {
        assertFalse(validator.validate(new ValoracionExperienciaRequest(0)).isEmpty());
        assertFalse(validator.validate(new ValoracionExperienciaRequest(6)).isEmpty());
        assertFalse(validator.validate(new ValoracionExperienciaRequest(null)).isEmpty());
    }
}
