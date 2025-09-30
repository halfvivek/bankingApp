define(['knockout', 'ojs/ojarraydataprovider', 'ojs/ojlistview', 'ojs/ojbinddom', 'ojs/ojformlayout', 'ojs/ojinputtext', 'ojs/ojbutton', 'ojs/ojdialog'],
  function (ko, ArrayDataProvider) {
    'use strict';

function CustomerDetailsViewModel(context) {
  var self = this;
  self.router = context.parentRouter;
  console.log('CustomerDetailsViewModel initialized');
  console.log('Router state parameters:', context.routerState ? context.routerState.parameters : undefined);
  console.log('Context keys:', Object.keys(context || {}));
  console.log('RouterState object:', context.routerState);
  var unwrap = (ko.utils && ko.utils.unwrapObservable) ? ko.utils.unwrapObservable : function(v){ return typeof v === 'function' ? v() : v; };
  function resolveCustomerId() {
    try {
      if (context && context.routerState && context.routerState.params) {
        return context.routerState.params.customerId || context.routerState.params['customerId'];
      }
      if (context && context.params) {
        var p = context.params;
        var cid = p.customerId ? unwrap(p.customerId) : null;
        if (cid) return cid;
        cid = p.parameters ? unwrap(p.parameters.customerId) : null;
        if (cid) return cid;
      }
    } catch (e) {
      console.warn('resolveCustomerId error from context:', e);
    }
    try {
      var query = new URLSearchParams(window.location.search);
      var ojr = query.get('ojr');
      if (ojr) {
        var parts = ojr.split(';');
        for (var i = 1; i < parts.length; i++) {
          var kv = parts[i].split('=');
          if (kv[0] === 'customerId') return decodeURIComponent(kv[1] || '');
        }
      }
    } catch (e2) {
      console.warn('resolveCustomerId URL fallback error:', e2);
    }
    return null;
  }
      
      // --- Preexisting Observables ---
      self.customerDetails = ko.observable({});
      self.customerAccounts = ko.observableArray([]);
      self.accountsDataProvider = new ArrayDataProvider(self.customerAccounts, {
        keyAttributes: 'accountNo'
      });

      // --- NEW: Observables for the "Add Account" form ---
      self.newAccountBalance = ko.observable();
      self.newAccountType = ko.observable();
      // --- NEW: Observable to hold the account to be deleted ---
      self.accountToDelete = ko.observable({});
      // NEW: Observable for editing an account
      self.accountToEdit = ko.observable({});

      // --- Preexisting Data Fetching ---
      self.fetchData = function () {
        var customerId = resolveCustomerId();
        console.log('Resolved customerId for details:', customerId);
        if (!customerId) {
          console.error('customerId missing from route params or URL; cannot fetch details');
          return;
        }

        fetch("http://localhost:8080/api/customers/" + customerId)
          .then(response => response.json())
          .then(data => self.customerDetails(data));

        fetch("http://localhost:8080/api/customers/" + customerId + "/accounts")
          .then(response => response.json())
          .then(data => self.customerAccounts(data));
      };
      
      // --- NEW: Function to add a new account ---
      self.addAccount = function () {
        var customerId = resolveCustomerId();
        if (!customerId) {
          alert('No customer selected. Cannot add account.');
          return;
        }
        var accountData = {
          "accountHolderName": self.customerDetails().name,
          "accountBalance": self.newAccountBalance(),
          "accountType": self.newAccountType()
        };

        fetch("http://localhost:8080/api/customers/" + customerId + "/accounts", {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(accountData)
        })
        .then(response => {
          if (response.ok) {
            alert("Account added successfully!");
            self.newAccountBalance(null); // Clear form
            self.newAccountType("");   // Clear form
            self.fetchData(); // Refresh the data
          } else {
            alert("Error adding account.");
          }
        });
      };
      
      // --- NEW: Functions for deleting an account ---
      self.openDeleteConfirmDialog = function(event, context) {
        // In an oj-list-view item template, the second arg is the item context
        self.accountToDelete(Object.assign({}, context.data));
        document.getElementById('deleteConfirmDialog').open();
      };
      
      self.deleteAccount = function() {
        var accountNo = self.accountToDelete().accountNo;
        fetch("http://localhost:8080/api/accounts/" + accountNo, {
          method: 'DELETE'
        })
        .then(response => {
          if (response.ok) {
            alert("Account " + accountNo + " deleted successfully!");
            document.getElementById('deleteConfirmDialog').close();
            self.fetchData(); // Refresh the data
          } else {
             alert("Error deleting account.");
          }
        });
      };

      // NEW: Open edit account dialog
      self.openEditAccountDialog = function(event, context) {
        // The item context contains the row data
        self.accountToEdit(Object.assign({}, context.data));
        document.getElementById('editAccountDialog').open();
      };

      // NEW: Update account details
      self.updateAccount = function() {
        var acct = self.accountToEdit();
        var accountNo = acct.accountNo;
        var payload = {
          accountType: acct.accountType,
          accountBalance: acct.accountBalance
        };
        fetch("http://localhost:8080/api/accounts/" + accountNo, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        .then(response => {
          if (response.ok) {
            alert("Account " + accountNo + " updated successfully!");
            document.getElementById('editAccountDialog').close();
            self.fetchData();
          } else {
            alert("Error updating account (status " + response.status + ").");
          }
        });
      };

      // OJET lifecycle hook
      self.connected = function () {
        // Gate access: require login
        try {
          if (!(window.localStorage && localStorage.getItem('loggedIn') === 'true')) {
            self.router && self.router.go({ path: 'login' });
            return;
          }
        } catch (e) {
          self.router && self.router.go({ path: 'login' });
          return;
        }
        self.fetchData();
      };
    }

    return CustomerDetailsViewModel;
  }
);
