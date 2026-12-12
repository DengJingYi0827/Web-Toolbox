
import { createApp } from "vue";
import App from "./App.vue";
import router from "./routes";
import { i18n } from "./i18n";

// const swaggerUi = require('swagger-ui-express');


// import "./style.css";
// import "virtual:svg-icons-register";
const app = createApp(App);
app.use(router);
app.use(i18n);
app.mount("#app");

// app.component('Menubar',Menubar)
// app.component('ripple',Ripple)
