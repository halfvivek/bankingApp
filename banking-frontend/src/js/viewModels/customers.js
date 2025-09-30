define(
  // These are the modules we need
  ['knockout', 'ojs/ojcorerouter', 'ojs/ojarraydataprovider', 'ojs/ojinputtext', 'ojs/ojbutton', 'ojs/ojformlayout', 'ojs/ojlistview', 'ojs/ojdialog'],
  // These are the matching variables for the modules we use in the code
  function (ko, CoreRouter, ArrayDataProvider) {
    'use strict';

    function CustomersViewModel(context) {
      var self = this;
      self.router = context.parentRouter;

self.goToCustomerDetails = (event) => {
  console.log('Navigating to customer details');
  if (event.detail.value.length > 0) {
    let customerId = event.detail.value[0];
    console.log('Customer ID:', customerId);
    // Use CoreRouter's params-based navigation for parameterized routes
    self.router.go({ path: 'customer-details', params: { customerId: customerId } });
  } else {
    console.log('No customer selected');
  }
};
      
      self.name = ko.observable("");
      self.emailAddress = ko.observable("");
      self.mobileNumber = ko.observable("");
      self.address = ko.observable("");
      self.customersArray = ko.observableArray([]);
      self.dataProvider = new ArrayDataProvider(self.customersArray, {
        keyAttributes: 'customerId'
      });
      self.customerToEdit = ko.observable({});
      self.customerToDelete = ko.observable({});

      self.openEditDialog = function(event, context) {
        var customerData = context.data;
        self.customerToEdit(Object.assign({}, customerData));
        document.getElementById('editDialog').open();
      };

      self.openDeleteCustomerDialog = function(event, context) {
        var customerData = context.data;
        self.customerToDelete(Object.assign({}, customerData));
        document.getElementById('deleteCustomerDialog').open();
      };

      self.deleteCustomer = function() {
        var id = self.customerToDelete().customerId;
        fetch("http://localhost:8080/api/customers/" + id, {
          method: 'DELETE'
        })
        .then(function(response) {
          if (response.ok) {
            alert("Customer '" + self.customerToDelete().name + "' was deleted successfully!");
            document.getElementById('deleteCustomerDialog').close();
            self.fetchCustomers();
          } else {
            alert("Failed to delete customer (status " + response.status + ")");
          }
        });
      };

      self.updateCustomer = function() {
        var updatedCustomerData = self.customerToEdit();
        var customerId = updatedCustomerData.customerId;
        fetch("http://localhost:8080/api/customers/" + customerId, {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(updatedCustomerData)
        }).then(response => response.json())
          .then(updatedCustomer => {
            alert("Customer '" + updatedCustomer.name + "' was updated successfully!");
            document.getElementById('editDialog').close();
            self.fetchCustomers();
          });
      };
      self.connected = function() {
        // Gate access: require login
        try {
          if (!(window.localStorage && localStorage.getItem('loggedIn') === 'true')) {
            self.router.go({ path: 'login' });
            return;
          }
        } catch (e) {
          // If storage not available, force login
          self.router.go({ path: 'login' });
          return;
        }
        self.fetchCustomers();
      };
      self.fetchCustomers = function() {
        fetch("http://localhost:8080/api/customers")
          .then(response => response.json())
          .then(data => { self.customersArray(data); });
      };
      self.addCustomer = function() {
        var customerData = {
          "name": self.name(), "emailAddress": self.emailAddress(),
          "mobileNumber": self.mobileNumber(), "address": self.address()
        };
        fetch("http://localhost:8080/api/customers", {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(customerData)
        }).then(response => response.json())
          .then(newCustomer => {
            alert("Customer '" + newCustomer.name + "' was added successfully!");
            self.name(""); self.emailAddress(""); self.mobileNumber(""); self.address("");
            self.fetchCustomers();
          });
      };
    }
    return CustomersViewModel;
  }
);
