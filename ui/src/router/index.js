// ui/src/router/index.js
import { createRouter, createWebHistory } from "vue-router";

import Dashboard from "../views/Dashboard.vue";
import Workouts from "../views/Workouts.vue";
import Meals from "../views/Meals.vue";
import Goals from "../views/Goals.vue";
import Profile from "../views/Profile.vue";
import Login from "../views/Login.vue";
import Register from "../views/Register.vue";

const routes = [
  { path: "/login", name: "Login", component: Login },
  { path: "/register", name: "Register", component: Register },
  { path: "/", redirect: "/dashboard" },
  { path: "/dashboard", name: "Dashboard", component: Dashboard },
  { path: "/workouts", name: "Workouts", component: Workouts },
  { path: "/meals", name: "Meals", component: Meals },
  { path: "/goals", name: "Goals", component: Goals },
  { path: "/profile", name: "Profile", component: Profile },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 🔐 Simple auth guard – secures UI routes
router.beforeEach((to, from, next) => {
  const publicPaths = ["/login", "/register"];
  const authRequired = !publicPaths.includes(to.path);
  const token = localStorage.getItem("token");

  // Block access to secured pages if not logged in
  if (authRequired && !token) {
    return next("/login");
  }

  // If already logged in, don't allow going back to login/register
  if ((to.path === "/login" || to.path === "/register") && token) {
    return next("/dashboard");
  }

  next();
});

export default router;
