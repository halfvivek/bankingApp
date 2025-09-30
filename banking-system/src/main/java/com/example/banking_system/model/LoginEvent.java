package com.example.banking_system.model;

public class LoginEvent {
    private String userId;
    private String timestamp;
    private boolean success;

    public LoginEvent() {}

    public LoginEvent(String userId, String timestamp, boolean success) {
        this.userId = userId;
        this.timestamp = timestamp;
        this.success = success;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }
}
