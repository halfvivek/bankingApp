package com.example.banking_system.repository;

import com.example.banking_system.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    // The method name must match the property path: customer -> customerId
    List<Account> findByCustomerCustomerId(Long customerId);

}