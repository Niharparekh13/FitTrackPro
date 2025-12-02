<!-- ui/src/components/AppNavbar.vue -->
<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <div class="container">
      <!-- Brand -->
      <router-link class="navbar-brand" to="/">
        FitTrack Pro
      </router-link>

      <!-- Toggler -->
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#mainNavbar"
        aria-controls="mainNavbar"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="mainNavbar">
        <!-- Left side: main nav when logged in -->
        <ul class="navbar-nav me-auto mb-2 mb-lg-0" v-if="isAuthenticated">
          <li class="nav-item">
            <router-link class="nav-link" to="/dashboard">
              Dashboard
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/workouts">
              Workouts
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/meals">
              Meals
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/goals">
              Goals
            </router-link>
          </li>
          <li class="nav-item">
            <router-link class="nav-link" to="/profile">
              Profile
            </router-link>
          </li>
        </ul>

        <!-- Right side: auth area -->
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
          <!-- Logged IN state -->
          <li v-if="isAuthenticated" class="nav-item d-flex align-items-center">
            <span class="navbar-text me-3">
              Hi, {{ displayName }}
            </span>
            <button class="btn btn-outline-light btn-sm" @click="handleLogout">
              Logout
            </button>
          </li>

          <!-- Logged OUT state -->
          <template v-else>
            <li class="nav-item">
              <router-link class="nav-link" to="/login">
                Login
              </router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/register">
                Register
              </router-link>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// simple auth state based on localStorage token
const isAuthenticated = computed(() => !!localStorage.getItem("token"));

const displayName = computed(() => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return "User";
    const obj = JSON.parse(raw);
    return obj.name || "User";
  } catch {
    return "User";
  }
});

function handleLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
}
</script>

<style scoped>
.navbar-brand {
  font-weight: 600;
}
</style>
