<template>
  <form @submit.prevent="onSubmit" novalidate>
    <div class="mb-3">
      <label class="form-label">Goal Title</label>
      <input
        type="text"
        class="form-control"
        v-model="localGoal.title"
        :class="{ 'is-invalid': errors.title }"
        placeholder="e.g. Lose 3 kg, Run 5km"
      />
      <div class="invalid-feedback" v-if="errors.title">
        {{ errors.title }}
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label">Target Value</label>
      <input
        type="number"
        class="form-control"
        v-model.number="localGoal.target"
        :class="{ 'is-invalid': errors.target }"
        min="1"
      />
      <div class="invalid-feedback" v-if="errors.target">
        {{ errors.target }}
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label">Current Progress</label>
      <input
        type="number"
        class="form-control"
        v-model.number="localGoal.current"
        :class="{ 'is-invalid': errors.current }"
        min="0"
      />
      <div class="invalid-feedback" v-if="errors.current">
        {{ errors.current }}
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label">Due Date</label>
      <input
        type="date"
        class="form-control"
        v-model="localGoal.dueDate"
        :class="{ 'is-invalid': errors.dueDate }"
      />
      <div class="invalid-feedback" v-if="errors.dueDate">
        {{ errors.dueDate }}
      </div>
    </div>

    <div class="d-flex gap-2">
      <button class="btn btn-primary" type="submit" :disabled="submitting">
        <span v-if="submitting">Saving...</span>
        <span v-else>{{ submitLabel }}</span>
      </button>
      <button
        class="btn btn-secondary"
        type="button"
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
  goal: {
    type: Object,
    default: () => ({
      title: "",
      target: null,
      current: 0,
      dueDate: new Date().toISOString().slice(0, 10)
    })
  },
  submitLabel: { type: String, default: "Save Goal" },
  submitting: { type: Boolean, default: false }
});

const emit = defineEmits(["save", "cancel"]);

const localGoal = reactive({
  title: props.goal.title,
  target: props.goal.target,
  current: props.goal.current,
  dueDate: props.goal.dueDate
});

const errors = reactive({
  title: "",
  target: "",
  current: "",
  dueDate: ""
});

watch(
  () => props.goal,
  (g) => {
    localGoal.title = g.title;
    localGoal.target = g.target;
    localGoal.current = g.current;
    localGoal.dueDate = g.dueDate;
  },
  { deep: true }
);

function validate() {
  let valid = true;
  errors.title = "";
  errors.target = "";
  errors.current = "";
  errors.dueDate = "";

  if (!localGoal.title) {
    errors.title = "Title is required.";
    valid = false;
  }
  if (!localGoal.target || localGoal.target <= 0) {
    errors.target = "Target must be > 0.";
    valid = false;
  }
  if (localGoal.current < 0) {
    errors.current = "Current cannot be negative.";
    valid = false;
  }
  if (!localGoal.dueDate) {
    errors.dueDate = "Due date is required.";
    valid = false;
  }

  return valid;
}

function onSubmit() {
  if (!validate()) return;

  emit("save", {
    title: localGoal.title,
    target: localGoal.target,
    current: localGoal.current,
    dueDate: localGoal.dueDate
  });
}
</script>
