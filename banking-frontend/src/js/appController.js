define(
  ['knockout', 'ojs/ojcontext', 'ojs/ojresponsiveutils', 'ojs/ojresponsiveknockoututils', 'ojs/ojcorerouter', 'ojs/ojmodulerouter-adapter', 'ojs/ojknockoutrouteradapter', 'ojs/ojurlparamadapter', 'ojs/ojarraydataprovider', 'ojs/ojknockouttemplateutils', 'ojs/ojmodule-element', 'ojs/ojdrawerpopup'],
  function (ko, Context, ResponsiveUtils, ResponsiveKnockoutUtils, CoreRouter, ModuleRouterAdapter, KnockoutRouterAdapter, UrlParamAdapter, ArrayDataProvider, KnockoutTemplateUtils, ojelement, ojdrawerpopup) {
    'use strict';

    function ControllerViewModel() {
      var self = this;
      this.KnockoutTemplateUtils = KnockoutTemplateUtils;
      this.manner = ko.observable('polite');
      this.message = ko.observable();
      const announcementHandler = (event) => {
        this.message(event.detail.message);
        this.manner(event.detail.manner);
      };
      document.getElementById('globalBody').addEventListener('announce', announcementHandler, false);
      const smQuery = ResponsiveUtils.getFrameworkQuery(ResponsiveUtils.FRAMEWORK_QUERY_KEY.SM_ONLY);
      this.smScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(smQuery);
      const mdQuery = ResponsiveUtils.getFrameworkQuery(ResponsiveUtils.FRAMEWORK_QUERY_KEY.MD_UP);
      this.mdScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(mdQuery);

      let allRoutes = [
        { path: '', redirect: 'login' },
        { path: 'login', viewModel: 'login', detail: { label: 'Login' } },
        { path: 'dashboard', viewModel: 'dashboard', detail: { label: 'Dashboard', iconClass: 'oj-ux-ico-bar-chart' } },
        { path: 'incidents', viewModel: 'incidents', detail: { label: 'Incidents', iconClass: 'oj-ux-ico-fire' } },
        { path: 'customers', viewModel: 'customers', detail: { label: 'Customers', iconClass: 'oj-ux-ico-contact-group' } },
        { path: 'customer-details/{customerId}', viewModel: 'customer-details', detail: { label: 'Customer Details' } },
        { path: 'about', viewModel: 'about', detail: { label: 'About', iconClass: 'oj-ux-ico-information-s' } }
      ];
let router = new CoreRouter(allRoutes, { urlAdapter: new UrlParamAdapter() });
console.log('Router initialized with routes:', allRoutes);
router.sync();
      this.moduleAdapter = new ModuleRouterAdapter(router);
      this.selection = new KnockoutRouterAdapter(router);
      let navMenuData = allRoutes.filter(route => route.path !== '' && route.path !== 'login' && route.path.indexOf('{') === -1);
      this.navDataProvider = new ArrayDataProvider(navMenuData, {keyAttributes: "path"});

      this.sideDrawerOn = ko.observable(false);
      this.mdScreen.subscribe(() => { self.sideDrawerOn(false) });
      this.toggleDrawer = () => { self.sideDrawerOn(!self.sideDrawerOn()); };
      this.appName = ko.observable("Banking App");
      this.userLogin = ko.observable("admin@example.com");
      this.footerLinks = [
        {name: 'About Oracle', linkId: 'aboutOracle', linkTarget:'http://www.oracle.com/us/corporate/index.html#menu-about'},
        { name: "Contact Us", id: "contactUs", linkTarget: "http://www.oracle.com/us/corporate/contact/index.html" },
      ];
    }
    
    Context.getPageContext().getBusyContext().applicationBootstrapComplete();
    return new ControllerViewModel();
  }
);
