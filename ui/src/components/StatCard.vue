<template>
  <div class="card shadow-sm h-100">
    <div class="card-body">
      <h6 class="card-subtitle mb-2 text-muted">{{ label }}</h6>
      <h3 class="card-title mb-0">
        {{ value }}
        <small v-if="unit" class="text-muted fs-6">{{ unit }}</small>
      </h3>
      <p v-if="description" class="card-text mt-2 text-muted">
        {{ description }}
      </p>
    </div>
  </div>
</template>

<script>
export default {
  name: "StatCard",
  props: {
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    unit: { type: String, default: "" },
    description: { type: String, default: "" }
  }
};
</script>
