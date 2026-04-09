document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const date = urlParams.get("date");
  const time = urlParams.get("time");
  const guests = urlParams.get("guests");

  if (date) document.getElementById("date").value = date;
  if (time) document.getElementById("time").value = time;
  if (guests) document.getElementById("guests").value = guests;

  
  if (date && time && guests) {
    setTimeout(checkAvailability, 800); 
  }
});


    function quickCheckAndRedirect() {
      const date = document.getElementById('quick-date').value;
      const time = document.getElementById('quick-time').value;
      const guests = document.getElementById('quick-guests').value;

      if (!date || !time || !guests || parseInt(guests) < 1) {
        alert('Please fill in date, time, and number of guests.');
        return;
      }

     const url = `reservation.html?date=${date}&time=${time}&guests=${guests}`;
      window.location.href = url;
    }

const tables = [
  { id: 1, capacity: 2,  location: "Indoor", reserved: [] },
  { id: 2, capacity: 4,  location: "Indoor", reserved: [] },
  { id: 3, capacity: 6,  location: "Indoor", reserved: [] },
  { id: 4, capacity: 2,  location: "Outdoor", reserved: [] },
  { id: 5, capacity: 4,  location: "Outdoor", reserved: [] },
  { id: 6, capacity: 8,  location: "Outdoor", reserved: [] },
];

let selectedTable = null;


function showError(el, show = true) {
  const error = el.nextElementSibling?.classList.contains("error-message") 
    ? el.nextElementSibling 
    : el.parentElement?.querySelector(".error-message");
  if (error) error.classList.toggle("hidden", !show);
}

function validateForm() {
  let valid = true;
  const form = document.getElementById("reservationForm");
  
  
  form.querySelectorAll("input, select").forEach(field => {
    const isValid = field.checkValidity();
    showError(field, !isValid);
    if (!isValid) valid = false;
  });

  
  const dateInput = document.getElementById("date");
  if (dateInput.value) {
    const selected = new Date(dateInput.value);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (selected < today) {
      showError(dateInput, true);
      valid = false;
    }
  }

  return valid;
}

function checkAvailability() {
  if (!validateForm()) return;

  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const guests = parseInt(document.getElementById("guests").value);
  const seating = document.getElementById("seating").value;

  const targetDateTime = `${date}T${time}`;

  const available = tables.filter(table => 
    table.capacity >= guests &&
    table.location === seating &&
    !table.reserved.includes(targetDateTime)
  );

  const container = document.getElementById("tablesContainer");
  container.innerHTML = "";

  if (available.length === 0) {
    container.innerHTML = `
      <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center text-red-700">
        No tables available for the selected date, time, and seating preference.
      </div>
    `;
  } else {
    available.forEach(table => {
      const card = document.createElement("div");
      card.className = "border rounded-lg p-5 hover:border-indigo-400 transition cursor-pointer flex justify-between items-center";
      card.innerHTML = `
        <div>
          <p class="font-medium">Table ${table.id}</p>
          <p class="text-sm text-gray-600">${table.capacity} seats • ${table.location}</p>
        </div>
        <input type="radio" name="table" value="${table.id}" 
               class="h-5 w-5 text-indigo-600 focus:ring-indigo-500">
      `;
      card.addEventListener("click", () => {
        document.querySelectorAll('input[name="table"]').forEach(r => r.checked = false);
        card.querySelector('input').checked = true;
        selectedTable = table;
        document.getElementById("reserveBtn").disabled = false;
      });
      container.appendChild(card);
    });
  }

  document.getElementById("availabilitySection").classList.remove("hidden");
  document.getElementById("summarySection").classList.add("hidden");
  document.getElementById("reserveBtn").disabled = true;
  selectedTable = null;
}

function makeReservation() {
  if (!selectedTable) {
    alert("Please select a table first.");
    return;
  }

  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const datetime = `${date}T${time}`;

  
  selectedTable.reserved.push(datetime);

  
  const summary = `
    <p><strong>Name:</strong> ${document.getElementById("name").value}</p>
    <p><strong>Phone:</strong> ${document.getElementById("phone").value}</p>
    <p><strong>Email:</strong> ${document.getElementById("email").value}</p>
    <p><strong>Date & Time:</strong> ${date} at ${time}</p>
    <p><strong>Guests:</strong> ${document.getElementById("guests").value}</p>
    <p><strong>Seating:</strong> ${document.getElementById("seating").value}</p>
    <p class="mt-4 font-medium text-green-700">Table ${selectedTable.id} reserved successfully!</p>
  `;

  document.getElementById("summaryContent").innerHTML = summary;
  document.getElementById("summarySection").classList.remove("hidden");
  document.getElementById("availabilitySection").classList.add("hidden");

  
  document.getElementById("reservationForm").reset();
  selectedTable = null;
  document.getElementById("reserveBtn").disabled = true;
};