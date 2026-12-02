// LOCAL STORAGE
function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// SEARCH STATION
function searchStation() {
    let search = document.getElementById("homeSearch").value;
    localStorage.setItem("stationSearch", search);
    window.location.href = "stations.html";
}

// DISPLAY STATIONS
function displayStations() {
    let list = document.getElementById("stationList");
    if (!list) return;

    let search = document.getElementById("searchInput").value.toLowerCase();
    let filter = document.getElementById("availabilityFilter").value;
    let sort = document.getElementById("sortPrice").value;

    let result = stations.filter(s =>
        (s.name.toLowerCase().includes(search) ||
        s.location.toLowerCase().includes(search)) &&
        (filter === "all" || s.status === filter)
    );

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);

    list.innerHTML = result.length ? "" : "No stations found.";

    result.forEach(s => {
        list.innerHTML += `
            <div class="station-card">
                <h3>${s.name}</h3>
                <p>📍 ${s.location}</p>
                <p>📏 ${s.distance} km</p>
                <p>💰 ₹${s.price}/kWh</p>
                <p>⭐ ${s.rating}</p>
                <p>🔌 ${s.chargers} Chargers</p>
                <p>⚡ ${s.power}</p>
                <p>${s.status}</p>
                <a class="btn" href="station-details.html?id=${s.id}">
                    View Details
                </a>
            </div>`;
    });
}

// STATION DETAILS
function displayStationDetails() {
    let box = document.getElementById("stationDetails");
    if (!box) return;

    let id = Number(new URLSearchParams(location.search).get("id"));
    let s = stations.find(x => x.id === id);

    if (!s) {
        box.innerHTML = "Station not found";
        return;
    }

    box.innerHTML = `
        <h2>${s.name}</h2>
        <p>Location: ${s.location}</p>
        <p>Distance: ${s.distance} km</p>
        <p>Price: ₹${s.price}/kWh</p>
        <p>Rating: ${s.rating}</p>
        <p>Chargers: ${s.chargers}</p>
        <p>Power: ${s.power}</p>
        <p>Connector: ${s.connector}</p>
        <p>Status: ${s.status}</p>
        <button onclick="addFavourite(${s.id})">Add Favourite</button>
        <button onclick="openBooking(${s.id})">Book Slot</button>`;
}

// BOOKING
function openBooking(id) {
    localStorage.setItem("selectedStation", id);
    location.href = "booking.html";
}

function displayBookingStation() {
    let name = document.getElementById("bookingStationName");
    if (!name) return;

    let id = Number(localStorage.getItem("selectedStation"));
    let s = stations.find(x => x.id === id);
    if (s) name.innerText = s.name;
}

function bookSlot(event) {
    event.preventDefault();

    let id = Number(localStorage.getItem("selectedStation"));
    let s = stations.find(x => x.id === id);

    if (!s || s.status !== "Available") {
        alert("Station is unavailable!");
        return;
    }

    let bookings = getData("bookings");

    bookings.push({
        bookingId: Date.now(),
        stationId: id,
        stationName: s.name,
        location: s.location,
        date: document.getElementById("bookingDate").value,
        time: document.getElementById("bookingTime").value,
        status: "Confirmed"
    });

    saveData("bookings", bookings);
    alert("Booking Confirmed!");
    location.href = "history.html";
}

// FAVOURITES
function addFavourite(id) {
    let fav = getData("favourites");

    if (fav.includes(id)) {
        alert("Already added!");
        return;
    }

    fav.push(id);
    saveData("favourites", fav);
    alert("Added to favourites!");
}

function displayFavourites() {
    let list = document.getElementById("favouriteList");
    if (!list) return;

    let fav = getData("favourites");
    let result = stations.filter(s => fav.includes(s.id));

    list.innerHTML = "";

    if (!result.length) {
        list.innerHTML = "No favourite stations.";
        return;
    }

    result.forEach(s => {
        list.innerHTML += `
            <div class="station-card">
                <h3>${s.name}</h3>
                <p>${s.location}</p>
                <p>₹${s.price}/kWh</p>
                <a href="station-details.html?id=${s.id}">View Station</a>
                <button onclick="removeFavourite(${s.id})">Remove</button>
            </div>`;
    });
}

function removeFavourite(id) {
    let fav = getData("favourites").filter(x => x !== id);
    saveData("favourites", fav);
    displayFavourites();
}

// BOOKING HISTORY
function displayHistory() {
    let box = document.getElementById("bookingHistory");
    if (!box) return;

    let bookings = getData("bookings").reverse();
    box.innerHTML = "";

    if (!bookings.length) {
        box.innerHTML = "No bookings found.";
        return;
    }

    bookings.forEach(b => {
        box.innerHTML += `
            <div class="station-card">
                <h3>${b.stationName}</h3>
                <p>${b.location}</p>
                <p>Date: ${b.date}</p>
                <p>Time: ${b.time}</p>
                <p>Status: ${b.status}</p>
                ${b.status === "Confirmed" ?
                `<button onclick="cancelBooking(${b.bookingId})">Cancel</button>` : ""}
            </div>`;
    });
}

function cancelBooking(id) {
    let bookings = getData("bookings");

    bookings.forEach(b => {
        if (b.bookingId === id) b.status = "Cancelled";
    });

    saveData("bookings", bookings);
    displayHistory();
}

// PRICE COMPARISON
function displayComparison() {
    let box = document.getElementById("comparisonList");
    if (!box) return;

    let result = [...stations].sort((a, b) => a.price - b.price);
    box.innerHTML = "<h2>Stations by Price</h2>";

    result.forEach(s => {
        box.innerHTML += `
            <div class="station-card">
                <h3>${s.name}</h3>
                <p>${s.location}</p>
                <p>₹${s.price}/kWh</p>
                <p>Rating: ${s.rating}</p>
                <p>Status: ${s.status}</p>
            </div>`;
    });
}

// COST CALCULATOR
function calculateCost() {
    let capacity = Number(document.getElementById("batteryCapacity").value);
    let current = Number(document.getElementById("currentBattery").value);
    let target = Number(document.getElementById("targetBattery").value);
    let price = Number(document.getElementById("unitPrice").value);

    if (capacity <= 0 || current < 0 || current > 100 ||
        target > 100 || target <= current || price < 0) {
        alert("Enter valid values!");
        return;
    }

    let energy = capacity * (target - current) / 100;
    let cost = energy * price;

    document.getElementById("costResult").innerHTML =
        `Energy: ${energy.toFixed(2)} kWh<br>
         Estimated Cost: ₹${cost.toFixed(2)}`;
}

// TRIP PLANNER
function planTrip() {
    let from = document.getElementById("origin").value;
    let to = document.getElementById("destination").value;
    let battery = Number(document.getElementById("battery").value);
    let range = Number(document.getElementById("range").value);

    if (!from || !to || battery < 0 || battery > 100 || range <= 0) {
        alert("Enter valid details!");
        return;
    }

    let available = range * battery / 100;

    document.getElementById("tripResult").innerHTML = `
        <h3>Trip Summary</h3>
        <p>From: ${from}</p>
        <p>To: ${to}</p>
        <p>Battery: ${battery}%</p>
        <p>Available Range: ${available.toFixed(1)} km</p>`;
}

// PROFILE
function saveProfile() {
    let profile = {
        name: document.getElementById("userName").value,
        vehicle: document.getElementById("vehicleName").value,
        battery: document.getElementById("vehicleBattery").value,
        connector: document.getElementById("connector").value
    };

    localStorage.setItem("profile", JSON.stringify(profile));
    alert("Profile Saved!");
}

function loadProfile() {
    let p = JSON.parse(localStorage.getItem("profile"));
    if (!p) return;

    document.getElementById("userName").value = p.name || "";
    document.getElementById("vehicleName").value = p.vehicle || "";
    document.getElementById("vehicleBattery").value = p.battery || "";
    document.getElementById("connector").value = p.connector || "";
}

// PAGE LOAD
document.addEventListener("DOMContentLoaded", function() {
    let saved = localStorage.getItem("stationSearch");
    let input = document.getElementById("searchInput");

    if (input && saved) {
        input.value = saved;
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