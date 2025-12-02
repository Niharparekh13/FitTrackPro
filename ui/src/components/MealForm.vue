<template>
  <form @submit.prevent="onSubmit" novalidate>
    <!-- Name -->
    <div class="mb-3">
      <label for="name" class="form-label">Meal Name</label>
      <input
        id="name"
        type="text"
        class="form-control"
        v-model="localMeal.name"
        :class="{ 'is-invalid': errors.name }"
        placeholder="e.g. Breakfast, Lunch, Snack"
      />
      <div class="invalid-feedback" v-if="errors.name">
        {{ errors.name }}
      </div>
    </div>

    <!-- Calories -->
    <div class="mb-3">
      <label for="calories" class="form-label">Calories</label>
      <input
        id="calories"
        type="number"
        class="form-control"
        v-model.number="localMeal.calories"
        :class="{ 'is-invalid': errors.calories }"
        min="1"
      />
      <div class="invalid-feedback" v-if="errors.calories">
        {{ errors.calories }}
      </div>
    </div>

    <!-- Protein -->
    <div class="mb-3">
      <label for="protein" class="form-label">Protein (g)</label>
      <input
        id="protein"
        type="number"
        class="form-control"
        v-model.number="localMeal.protein"
        :class="{ 'is-invalid': errors.protein }"
        min="0"
      />
      <div class="invalid-feedback" v-if="errors.protein">
        {{ errors.protein }}
      </div>
    </div>

    <!-- Carbs -->
    <div class="mb-3">
      <label for="carbs" class="form-label">Carbs (g)</label>
      <input
        id="carbs"
        type="number"
        class="form-control"
        v-model.number="localMeal.carbs"
        :class="{ 'is-invalid': errors.carbs }"
        min="0"
      />
      <div class="invalid-feedback" v-if="errors.carbs">
        {{ errors.carbs }}
      </div>
    </div>

    <!-- Fats -->
    <div class="mb-3">
      <label for="fats" class="form-label">Fats (g)</label>
      <input
        id="fats"
        type="number"
        class="form-control"
        v-model.number="localMeal.fats"
        :class="{ 'is-invalid': errors.fats }"
        min="0"
      />
      <div class="invalid-feedback" v-if="errors.fats">
        {{ errors.fats }}
      </div>
    </div>

    <!-- Date -->
    <div class="mb-3">
      <label for="date" class="form-label">Date</label>
      <input
        id="date"
        type="date"
        class="form-control"
        v-model="localMeal.date"
        :class="{ 'is-invalid': errors.date }"
      />
      <div class="invalid-feedback" v-if="errors.date">
        {{ errors.date }}
      </div>
    </div>

    <div class="d-flex gap-2">
      <button
        type="submit"
        class="btn btn-primary"
        :disabled="submitting"
      >
        <span v-if="submitting">Saving...</span>
        <span v-else>{{ submitLabel }}</span>
      </button>

      <button
        type="button"
        class="btn btn-secondary"
        @click="$emit('cancel')"
        :disabled="submitting"
      >
        Cancel
      </button>
    </div>
  </form>
</template>

<script setup>
import { reactive, watch } from "vue";

const props = defineProps({
  meal: {
    type: Object,
    default: () => ({
      name: "",
      calories: null,
      protein: 0,
      carbs: 0,
      fats: 0,
      date: new Date().toISOString().slice(0, 10)
    })
  },
  submitLabel: {
    type: String,
    default: "Save Meal"
  },
  submitting: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["save", "cancel"]);

const localMeal = reactive({
  name: props.meal.name,
  calories: props.meal.calories,
  protein: props.meal.protein,
  carbs: props.meal.carbs,
  fats: props.meal.fats,
  date: props.meal.date
});

const errors = reactive({
  name: "",
  calories: "",
  protein: "",
  carbs: "",
  fats: "",
  date: ""
});

watch(
  () => props.meal,
  (newVal) => {
    localMeal.name = newVal.name;
    localMeal.calories = newVal.calories;
    localMeal.protein = newVal.protein;
    localMeal.carbs = newVal.carbs;
    localMeal.fats = newVal.fats;
    localMeal.date = newVal.date;
  },
  { deep: true }
);

function validate() {
  let valid = true;
  errors.name = "";
  errors.calories = "";
  errors.protein = "";
  errors.carbs = "";
  errors.fats = "";
  errors.date = "";

  if (!localMeal.name) {
    errors.name = "Meal name is required.";
    valid = false;
  }

  if (!localMeal.calories || localMeal.calories <= 0) {
    errors.calories = "Calories must be greater than zero.";
    valid = false;
  }

  if (!localMeal.date) {
    errors.date = "Date is required.";
    valid = false;
  }

  if (localMeal.protein < 0) {
    errors.protein = "Protein cannot be negative.";
    valid = false;
  }
  if (localMeal.carbs < 0) {
    errors.carbs = "Carbs cannot be negative.";
    valid = false;
  }
  if (localMeal.fats < 0) {
    errors.fats = "Fats cannot be negative.";
    valid = false;
  }

  return valid;
}

function onSubmit() {
  if (!validate()) return;

  emit("save", {
    name: localMeal.name,
    calories: localMeal.calories,
    protein: localMeal.protein,
    carbs: localMeal.carbs,
    fats: localMeal.fats,
    date: localMeal.date
  });
}
</script>
