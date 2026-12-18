const workoutForm = document.querySelector("#workout-form");

if (workoutForm) {
  const message = document.querySelector("#app-message");
  const workoutList = document.querySelector("#workout-list");
  const exerciseList = document.querySelector("#exercise-list");
  const dateInput = workoutForm.querySelector('[name="date"]');
  let workouts = [];
  let chart;
  let calendar;

  dateInput.value = new Date().toISOString().slice(0, 10);

  function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = type;
  }

  function renderWorkouts() {
    if (workouts.length === 0) {
      workoutList.innerHTML =
        '<p class="empty-state">No workouts in your inventory yet.</p>';
      return;
    }

    workoutList.innerHTML = workouts
      .map(
        (workout) => `
          <article class="workout-item">
            <strong>${escapeHtml(workout.exercise)} · ${escapeHtml(workout.category)}</strong>
            <span>${workout.duration} min · ${workout.calories} calories · ${workout.date}</span>
            ${workout.notes ? `<p>${escapeHtml(workout.notes)}</p>` : ""}
          </article>
        `,
      )
      .join("");
  }

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
  }

  function renderChart() {
    const totals = {};
    workouts.forEach((workout) => {
      totals[workout.category] =
        (totals[workout.category] || 0) + Number(workout.duration);
    });

    const labels = Object.keys(totals);
    const values = Object.values(totals);

    if (chart) chart.destroy();
    chart = new Chart(document.querySelector("#workout-chart"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Minutes",
            data: values,
            backgroundColor: "#58a63b",
            borderColor: "#263126",
            borderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
        },
      },
    });
  }

  function renderCalendar() {
    const events = workouts.map((workout) => ({
      title: `${workout.exercise} (${workout.duration}m)`,
      start: workout.date,
    }));

    if (calendar) calendar.destroy();
    calendar = new FullCalendar.Calendar(
      document.querySelector("#workout-calendar"),
      {
        initialView: "dayGridMonth",
        height: "auto",
        events,
      },
    );
    calendar.render();
  }

  async function fetchJson(url, options) {
    const response = await fetch(url, options);
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.error || "Request failed.");
    }
    return body;
  }

  async function loadWorkouts() {
    try {
      workouts = await fetchJson("/api/workouts");
      renderWorkouts();
      renderChart();
      renderCalendar();
    } catch (error) {
      showMessage(error.message, "error");
      workoutList.innerHTML =
        '<p class="empty-state">Configure Supabase to load workouts.</p>';
    }
  }

  async function loadExercises() {
    try {
      const exercises = await fetchJson("/api/exercises");
      exerciseList.innerHTML = exercises
        .map(
          (exercise) => `
            <article class="exercise-item">
              <strong>${escapeHtml(exercise.name)}</strong>
              <span>${escapeHtml(exercise.category)}</span>
            </article>
          `,
        )
        .join("");
    } catch (error) {
      exerciseList.innerHTML =
        `<p class="empty-state">${escapeHtml(error.message)}</p>`;
    }
  }

  workoutForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(workoutForm);
    const workout = Object.fromEntries(formData.entries());

    try {
      const savedWorkout = await fetchJson("/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workout),
      });
      workouts.unshift(savedWorkout);
      renderWorkouts();
      renderChart();
      renderCalendar();
      workoutForm.reset();
      dateInput.value = new Date().toISOString().slice(0, 10);
      showMessage("Workout saved to your inventory! ✅");
    } catch (error) {
      showMessage(error.message, "error");
    }
  });

  loadWorkouts();
  loadExercises();
}
