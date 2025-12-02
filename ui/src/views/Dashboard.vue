<template>
  <div class="container mt-4">
    <h2>Dashboard</h2>

    <!-- Summary cards -->
    <div class="row mb-4">
      <div class="col-md-3 mb-3">
        <div class="card shadow-sm">
          <div class="card-body">
            <h6 class="card-subtitle mb-1 text-muted">Calories Eaten Today</h6>
            <h3 class="card-title">{{ caloriesEatenToday }} <small>kcal</small></h3>
            <p class="card-text text-muted">Total from logged meals</p>
          </div>
        </div>
      </div>

      <div class="col-md-3 mb-3">
        <div class="card shadow-sm">
          <div class="card-body">
            <h6 class="card-subtitle mb-1 text-muted">Calories Burned Today</h6>
            <h3 class="card-title">{{ caloriesBurnedToday }} <small>kcal</small></h3>
            <p class="card-text text-muted">Total from logged workouts</p>
          </div>
        </div>
      </div>

      <div class="col-md-3 mb-3">
        <div class="card shadow-sm">
          <div class="card-body">
            <h6 class="card-subtitle mb-1 text-muted">Workouts This Week</h6>
            <h3 class="card-title">{{ workoutsThisWeek }}</h3>
            <p class="card-text text-muted">Completed sessions</p>
          </div>
        </div>
      </div>

      <div class="col-md-3 mb-3">
        <div class="card shadow-sm">
          <div class="card-body">
            <h6 class="card-subtitle mb-1 text-muted">Active Goals</h6>
            <h3 class="card-title">{{ activeGoals }}</h3>
            <p class="card-text text-muted">Goals you are tracking</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Chart -->
    <div class="card shadow-sm">
      <div class="card-body">
        <h5 class="card-title mb-3">Calories Consumed vs Burned (Last 7 Days)</h5>
        <canvas ref="chartCanvas" height="120"></canvas>
      </div>
    </div>

    <p v-if="error" class="text-danger mt-3">{{ error }}</p>
  </div>
</template>

<script>
import api from "../services/api";
import Chart from "chart.js/auto";

export default {
  data() {
    return {
      caloriesEatenToday: 0,
      caloriesBurnedToday: 0,
      workoutsThisWeek: 0,
      activeGoals: 0,
      labels7Days: [],
      eaten7Days: [],
      burned7Days: [],
      chartInstance: null,
      error: ""
    };
  },

  mounted() {
    this.loadDashboard();
  },

  methods: {
    async loadDashboard() {
      try {
        this.error = "";

        const [mealsRes, workoutsRes, goalsRes] = await Promise.all([
          api.get("/meals"),
          api.get("/workouts"),
          api.get("/goals")
        ]);

        const meals = mealsRes.data || [];
        const workouts = workoutsRes.data || [];
        const goals = goalsRes.data || [];

        this.activeGoals = goals.length;

        const today = this.startOfDay(new Date());
        const todayStr = today.toISOString().slice(0, 10);

        // calories eaten today
        this.caloriesEatenToday = meals
          .filter(m => this.dateOnly(m.date) === todayStr)
          .reduce((sum, m) => sum + (Number(m.calories) || 0), 0);

        // calories burned today
        this.caloriesBurnedToday = workouts
          .filter(w => this.dateOnly(w.date) === todayStr)
          .reduce((sum, w) => sum + (Number(w.calories) || 0), 0);

        // workouts this week (Mon–Sun)
        const startOfWeek = this.getStartOfWeek(today);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 7);

        this.workoutsThisWeek = workouts.filter(w => {
          const d = this.startOfDay(new Date(w.date));
          return d >= startOfWeek && d < endOfWeek;
        }).length;

        // last 7 days arrays (oldest -> today)
        const labels = [];
        const eaten = [];
        const burned = [];

        for (let i = 6; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const dStr = d.toISOString().slice(0, 10);

          labels.push(d.toLocaleDateString(undefined, { month: "short", day: "numeric" }));

          const dayMeals = meals.filter(m => this.dateOnly(m.date) === dStr);
          const dayWorkouts = workouts.filter(w => this.dateOnly(w.date) === dStr);

          eaten.push(
            dayMeals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0)
          );
          burned.push(
            dayWorkouts.reduce((sum, w) => sum + (Number(w.calories) || 0), 0)
          );
        }

        this.labels7Days = labels;
        this.eaten7Days = eaten;
        this.burned7Days = burned;

        this.renderChart();
      } catch (err) {
        console.error(err);
        this.error = "Failed to load dashboard data.";
      }
    },

    renderChart() {
      const ctx = this.$refs.chartCanvas.getContext("2d");

      if (this.chartInstance) {
        this.chartInstance.destroy();
      }

      this.chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
          labels: this.labels7Days,
          datasets: [
            {
              label: "Calories Eaten",
              data: this.eaten7Days,
              backgroundColor: "rgba(54, 162, 235, 0.7)" // blue
            },
            {
              label: "Calories Burned",
              data: this.burned7Days,
              backgroundColor: "rgba(255, 99, 132, 0.7)" // red
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: "Calories"
              }
            }
          }
        }
      });
    },

    // helpers
    startOfDay(date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d;
    },

    dateOnly(dateStr) {
      if (!dateStr) return "";
      return new Date(dateStr).toISOString().slice(0, 10);
    },

    getStartOfWeek(date) {
      // Monday as first day of week
      const d = new Date(date);
      const day = d.getDay(); // 0..6, 0 = Sunday
      const diff = (day === 0 ? -6 : 1) - day;
      d.setDate(d.getDate() + diff);
      return this.startOfDay(d);
    }
  },

  beforeUnmount() {
    if (this.chartInstance) {
      this.chartInstance.destroy();
    }
  }
};
</script>

<style scoped>
.card-title small {
  font-size: 0.6em;
}
</style>
