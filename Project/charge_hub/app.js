// ========================================
// CHARGEHUB MAIN JAVASCRIPT
// ========================================


// ---------- LOCAL STORAGE HELPERS ----------

function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


// ---------- STATION SEARCH ----------

function searchStation() {

    const search = document.getElementById("homeSearch").value;

    localStorage.setItem("stationSearch", search);

    window.location.href = "stations.html";
}


// ---------- DISPLAY STATIONS ----------

function displayStations() {

    const stationList = document.getElementById("stationList");

    if (!stationList) return;

    const searchInput = document.getElementById("searchInput");
    const filterInput = document.getElementById("availabilityFilter");
    const sortInput = document.getElementById("sortPrice");

    const search = searchInput.value.toLowerCase();
    const filter = filterInput.value;
    const sort = sortInput.value;

    let filteredStations = stations.filter(station => {

        const matchesSearch =
            station.name.toLowerCase().includes(search) ||
            station.location.toLowerCase().includes(search);

        const matchesFilter =
            filter === "all" || station.status === filter;

        return matchesSearch && matchesFilter;
    });

    // Sort stations by price

    if (sort === "low") {
        filteredStations.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        filteredStations.sort((a, b) => b.price - a.price);
    }

    stationList.innerHTML = "";

    if (filteredStations.length === 0) {
        stationList.innerHTML = "<p>No stations found.</p>";
        return;
    }

    filteredStations.forEach(station => {

        stationList.innerHTML += `
            <div class="station-card">

                <h3>${station.name}</h3>

                <p>📍 ${station.location}</p>
                <p>📏 ${station.distance} km away</p>
                <p>💰 ₹${station.price}/kWh</p>
                <p>⭐ ${station.rating}</p>
                <p>🔌 ${station.chargers} Chargers</p>
                <p>⚡ ${station.power}</p>

                <p class="${station.status.toLowerCase()}">
                    ${station.status}
                </p>

                <a href="station-details.html?id=${station.id}"
                   class="btn">
                   View Details
                </a>

            </div>
        `;
    });
}


// ---------- STATION DETAILS ----------

function displayStationDetails() {

    const details = document.getElementById("stationDetails");

    if (!details) return;

    const params = new URLSearchParams(window.location.search);

    const id = Number(params.get("id"));

    const station = stations.find(s => s.id === id);

    if (!station) {
        details.innerHTML = "<h2>Station not found</h2>";
        return;
    }

    details.innerHTML = `
        <h2>${station.name}</h2>

        <p>📍 Location: ${station.location}</p>
        <p>📏 Distance: ${station.distance} km</p>
        <p>💰 Price: ₹${station.price}/kWh</p>
        <p>⭐ Rating: ${station.rating}</p>
        <p>🔌 Chargers: ${station.chargers}</p>
        <p>⚡ Power: ${station.power}</p>
        <p>Connector: ${station.connector}</p>
        <p>Status: ${station.status}</p>

        <button class="btn" onclick="addFavourite(${station.id})">
            ❤️ Add Favourite
        </button>

        <button class="btn" onclick="openBooking(${station.id})">
            Book Slot
        </button>
    `;
}


// ---------- BOOKING PAGE ----------

function openBooking(id) {

    localStorage.setItem("selectedStation", id);

    window.location.href = "booking.html";
}


// ---------- BOOK SLOT ----------

function bookSlot(event) {

    event.preventDefault();

    const date = document.getElementById("bookingDate").value;
    const time = document.getElementById("bookingTime").value;

    const stationId = Number(localStorage.getItem("selectedStation"));

    const station = stations.find(s => s.id === stationId);

    if (!station) {
        alert("Station not found!");
        return;
    }

    if (station.status !== "Available") {
        alert("This station is currently unavailable.");
        return;
    }

    const bookings = getData("bookings");

    const newBooking = {
        bookingId: Date.now(),
        stationId: station.id,
        stationName: station.name,
        location: station.location,
        date: date,
        time: time,
        status: "Confirmed"
    };

    bookings.push(newBooking);

    saveData("bookings", bookings);

    alert("Booking Confirmed!");

    window.location.href = "history.html";
}


// ---------- BOOKING PAGE STATION NAME ----------

function displayBookingStation() {

    const name = document.getElementById("bookingStationName");

    if (!name) return;

    const stationId = Number(localStorage.getItem("selectedStation"));

    const station = stations.find(s => s.id === stationId);

    if (station) {
        name.innerText = station.name;
    }
}


// ---------- FAVOURITES ----------

function addFavourite(id) {

    let favourites = getData("favourites");

    if (favourites.includes(id)) {
        alert("Station already in favourites!");
        return;
    }

    favourites.push(id);

    saveData("favourites", favourites);

    alert("Station added to favourites!");
}


function displayFavourites() {

    const list = document.getElementById("favouriteList");

    if (!list) return;

    const favourites = getData("favourites");

    list.innerHTML = "";

    const favouriteStations = stations.filter(s =>
        favourites.includes(s.id)
    );

    if (favouriteStations.length === 0) {
        list.innerHTML = "<p>No favourite stations added.</p>";
        return;
    }

    favouriteStations.forEach(station => {

        list.innerHTML += `
            <div class="station-card">

                <h3>${station.name}</h3>
                <p>📍 ${station.location}</p>
                <p>💰 ₹${station.price}/kWh</p>

                <a href="station-details.html?id=${station.id}"
                   class="btn">
                   View Station
                </a>

                <button class="btn logout"
                    onclick="removeFavourite(${station.id})">
                    Remove
                </button>

            </div>
        `;
    });
}


function removeFavourite(id) {

    let favourites = getData("favourites");

    favourites = favourites.filter(fav => fav !== id);

    saveData("favourites", favourites);

    displayFavourites();
}


// ---------- BOOKING HISTORY ----------

function displayHistory() {

    const history = document.getElementById("bookingHistory");

    if (!history) return;

    const bookings = getData("bookings");

    history.innerHTML = "";

    if (bookings.length === 0) {
        history.innerHTML = "<p>No bookings found.</p>";
        return;
    }

    bookings.slice().reverse().forEach(booking => {

        history.innerHTML += `
            <div class="station-card">

                <h3>${booking.stationName}</h3>

                <p>📍 ${booking.location}</p>
                <p>📅 ${booking.date}</p>
                <p>🕒 ${booking.time}</p>
                <p>Status: ${booking.status}</p>

                ${
                    booking.status === "Confirmed"
                    ? `<button class="btn logout"
                        onclick="cancelBooking(${booking.bookingId})">
                        Cancel Booking
                       </button>`
                    : ""
                }

            </div>
        `;
    });
}


function cancelBooking(id) {

    let bookings = getData("bookings");

    bookings = bookings.map(booking => {

        if (booking.bookingId === id) {
            booking.status = "Cancelled";
        }

        return booking;
    });

    saveData("bookings", bookings);

    alert("Booking Cancelled!");

    displayHistory();
}


// ---------- PRICE COMPARISON ----------

function displayComparison() {

    const list = document.getElementById("comparisonList");

    if (!list) return;

    const sortedStations = [...stations].sort((a, b) =>
        a.price - b.price
    );

    list.innerHTML = "<h2>Stations Sorted by Price</h2>";

    sortedStations.forEach(station => {

        list.innerHTML += `
            <div class="station-card">

                <h3>${station.name}</h3>

                <p>📍 ${station.location}</p>
                <p>📏 ${station.distance} km</p>
                <p>💰 ₹${station.price}/kWh</p>
                <p>⭐ ${station.rating}</p>
                <p>Status: ${station.status}</p>

            </div>
        `;
    });
}


// ---------- COST CALCULATOR ----------

function calculateCost() {

    const capacity = Number(document.getElementById("batteryCapacity").value);
    const current = Number(document.getElementById("currentBattery").value);
    const target = Number(document.getElementById("targetBattery").value);
    const price = Number(document.getElementById("unitPrice").value);

    if (
        capacity <= 0 ||
        current < 0 ||
        target > 100 ||
        current > 100 ||
        target <= current ||
        price < 0
    ) {
        alert("Please enter valid values.");
        return;
    }

    const energy = capacity * (target - current) / 100;

    const cost = energy * price;

    document.getElementById("costResult").innerHTML = `
        Energy Required: ${energy.toFixed(2)} kWh <br>
        Estimated Charging Cost: ₹${cost.toFixed(2)}
    `;
}


// ---------- TRIP PLANNER ----------

function planTrip() {

    const origin = document.getElementById("origin").value;
    const destination = document.getElementById("destination").value;
    const battery = Number(document.getElementById("battery").value);
    const range = Number(document.getElementById("range").value);

    if (!origin || !destination || range <= 0 || battery < 0 || battery > 100) {
        alert("Please enter valid trip details.");
        return;
    }

    const availableRange = range * battery / 100;

    const tripResult = document.getElementById("tripResult");

    tripResult.innerHTML = `
        <h3>Trip Summary</h3>
        <p>From: ${origin}</p>
        <p>To: ${destination}</p>
        <p>Battery: ${battery}%</p>
        <p>Estimated Available Range: ${availableRange.toFixed(1)} km</p>
        <p>Full Vehicle Range: ${range} km</p>
        <p>Note: Actual distance and charging stops require map integration.</p>
    `;
}


// ---------- PROFILE ----------

function saveProfile() {

    const profile = {
        name: document.getElementById("userName").value,
        vehicle: document.getElementById("vehicleName").value,
        battery: document.getElementById("vehicleBattery").value,
        connector: document.getElementById("connector").value
    };

    localStorage.setItem("profile", JSON.stringify(profile));

    alert("Profile saved successfully!");
}


function loadProfile() {

    const profile = JSON.parse(localStorage.getItem("profile"));

    if (!profile) return;

    if (document.getElementById("userName"))
        document.getElementById("userName").value = profile.name || "";

    if (document.getElementById("vehicleName"))
        document.getElementById("vehicleName").value = profile.vehicle || "";

    if (document.getElementById("vehicleBattery"))
        document.getElementById("vehicleBattery").value = profile.battery || "";

    if (document.getElementById("connector"))
        document.getElementById("connector").value = profile.connector || "";
}


// ---------- PAGE INITIALIZATION ----------

document.addEventListener("DOMContentLoaded", function () {

    // Restore home search on stations page
    const savedSearch = localStorage.getItem("stationSearch");

    const searchInput = document.getElementById("searchInput");

    if (searchInput && savedSearch) {
        searchInput.value = savedSearch;
        localStorage.removeItem("stationSearch");
    }

    displayStations();
    displayStationDetails();
    displayBookingStation();
    displayFavourites();
    displayHistory();
    displayComparison();
    loadProfile();

});