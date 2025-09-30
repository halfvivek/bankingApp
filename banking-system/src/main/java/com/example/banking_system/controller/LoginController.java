package com.example.banking_system.controller;

import com.example.banking_system.model.LoginEvent;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
@RequestMapping("/api")
public class LoginController {

    // In-memory store for login events; survives while app is running
    private final List<LoginEvent> events = new CopyOnWriteArrayList<>();

    @PostMapping("/login-events")
    public ResponseEntity<LoginEvent> addLoginEvent(@RequestBody LoginEvent event) {
        events.add(event);
        return new ResponseEntity<>(event, HttpStatus.CREATED);
    }

    @GetMapping("/login-events")
    public List<LoginEvent> listLoginEvents() {
        return events;
    }

    @DeleteMapping("/login-events")
    public ResponseEntity<Void> clear() {
        events.clear();
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}
