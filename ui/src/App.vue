<!-- ui/src/App.vue -->
<template>
  <div>
    <AppNavbar />

    <main class="py-4">
      <div class="container">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import AppNavbar from "./components/AppNavbar.vue";
</script>
