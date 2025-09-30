package com.example.banking_system.controller;

import com.example.banking_system.model.Account;
import com.example.banking_system.model.Customer;
import com.example.banking_system.repository.AccountRepository;
import com.example.banking_system.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BankingController {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private AccountRepository accountRepository;

    // --- Customer Endpoints ---

    @PostMapping("/customers")
    public ResponseEntity<Customer> addCustomer(@RequestBody Customer customer) {
        Customer savedCustomer = customerRepository.save(customer);
        return new ResponseEntity<>(savedCustomer, HttpStatus.CREATED);
    }

    @GetMapping("/customers")
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable Long id) {
        return customerRepository.findById(id)
                .map(customer -> new ResponseEntity<>(customer, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<Customer> updateCustomer(@PathVariable Long id, @RequestBody Customer customerDetails) {
        return customerRepository.findById(id).map(existingCustomer -> {
            existingCustomer.setName(customerDetails.getName());
            existingCustomer.setEmailAddress(customerDetails.getEmailAddress());
            existingCustomer.setMobileNumber(customerDetails.getMobileNumber());
            existingCustomer.setAddress(customerDetails.getAddress());
            Customer updatedCustomer = customerRepository.save(existingCustomer);
            return new ResponseEntity<>(updatedCustomer, HttpStatus.OK);
        }).orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // NEW: Delete customer (and their accounts)
    @DeleteMapping("/customers/{id}")
    public ResponseEntity<HttpStatus> deleteCustomer(@PathVariable Long id) {
        if (!customerRepository.existsById(id)) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        // Remove accounts first to avoid FK constraint issues
        List<Account> accounts = accountRepository.findByCustomerCustomerId(id);
        accountRepository.deleteAll(accounts);
        customerRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    // --- Account Endpoints ---

    @PostMapping("/customers/{customerId}/accounts")
    public ResponseEntity<Account> addAccount(@PathVariable Long customerId, @RequestBody Account account) {
        return customerRepository.findById(customerId).map(customer -> {
            account.setCustomer(customer);
            Account savedAccount = accountRepository.save(account);
            return new ResponseEntity<>(savedAccount, HttpStatus.CREATED);
        }).orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/customers/{customerId}/accounts")
    public ResponseEntity<List<Account>> getAccountsForCustomer(@PathVariable Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        List<Account> accounts = accountRepository.findByCustomerCustomerId(customerId);
        return new ResponseEntity<>(accounts, HttpStatus.OK);
    }

    @GetMapping("/accounts/{accountNo}")
    public ResponseEntity<Account> getAccountByNo(@PathVariable Long accountNo) {
        return accountRepository.findById(accountNo)
                .map(account -> new ResponseEntity<>(account, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @DeleteMapping("/accounts/{accountNo}")
    public ResponseEntity<HttpStatus> deleteAccount(@PathVariable Long accountNo) {
        try {
            accountRepository.deleteById(accountNo);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // NEW: Update account
    @PutMapping("/accounts/{accountNo}")
    public ResponseEntity<Account> updateAccount(@PathVariable Long accountNo, @RequestBody Account details) {
        return accountRepository.findById(accountNo).map(existing -> {
            existing.setAccountType(details.getAccountType());
            existing.setAccountBalance(details.getAccountBalance());
            Account updated = accountRepository.save(existing);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        }).orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
}
