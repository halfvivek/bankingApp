define(['knockout', 'ojs/ojinputtext', 'ojs/ojbutton', 'ojs/ojformlayout'],
  function (ko) {
    'use strict';

    function LoginViewModel(context) {
      var self = this;
      self.router = context.parentRouter;

      // Hardcoded credentials (as requested)
      var VALID_USER = 'admin@example.com';
      var VALID_PASS = 'Secret@123';

      // Form observables
      self.userId = ko.observable('');
      self.password = ko.observable('');
      self.errorMsg = ko.observable('');
      self.loading = ko.observable(false);

      // If already logged in, go straight to customers
      try {
        if (window.localStorage && localStorage.getItem('loggedIn') === 'true') {
          self.router.go({ path: 'customers' });
        }
      } catch (e) {
        // ignore storage errors
      }

      self.login = function () {
        self.errorMsg('');
        var uid = (self.userId() || '').trim();
        var pwd = self.password() || '';

        if (!uid || !pwd) {
          self.errorMsg('Please enter both User ID and Password.');
          return;
        }

        if (uid === VALID_USER && pwd === VALID_PASS) {
          self.loading(true);
          // mark auth in storage
          try {
            localStorage.setItem('loggedIn', 'true');
            localStorage.setItem('userEmail', uid);
          } catch (e) {
            // ignore
          }
          // record login event to backend (in-memory)
          fetch('http://localhost:8080/api/login-events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: uid,
              timestamp: new Date().toISOString(),
              success: true
            })
          }).catch(function(){ /* non-blocking */ })
            .finally(function () {
              self.loading(false);
              self.router.go({ path: 'customers' });
            });
        } else {
          self.errorMsg('Invalid credentials.');
        }
      };

      self.logout = function () {
        try {
          localStorage.removeItem('loggedIn');
          localStorage.removeItem('userEmail');
        } catch (e) { /* ignore */ }
      };
    }

    return LoginViewModel;
  }
);
