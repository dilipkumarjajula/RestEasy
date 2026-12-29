(() => {
    const today = new Date().toISOString().slice(0, 10);

    function setDateLimits(checkin, checkout) {
        if (!checkin || !checkout) return;
        checkin.min = today;
        checkout.min = checkin.value || today;
        checkin.addEventListener("change", () => {
            checkout.min = checkin.value || today;
            if (checkout.value && checkout.value <= checkin.value) checkout.value = "";
        });
    }

    const homeCheckin = document.querySelector("#search-checkin");
    const homeCheckout = document.querySelector("#search-checkout");
    setDateLimits(homeCheckin, homeCheckout);

    document.querySelector("#home-search")?.addEventListener("click", () => {
        if (homeCheckin.value && homeCheckout.value && homeCheckout.value <= homeCheckin.value) {
            homeCheckout.setCustomValidity("Check-out must be after check-in.");
            homeCheckout.reportValidity();
            return;
        }
        homeCheckout?.setCustomValidity("");
        const params = new URLSearchParams();
        const location = document.querySelector("#search-location")?.value.trim();
        if (location) params.set("location", location);
        if (homeCheckin?.value) params.set("checkin", homeCheckin.value);
        if (homeCheckout?.value) params.set("checkout", homeCheckout.value);
        window.location.href = `explore.html${params.size ? `?${params}` : ""}`;
    });

    const cards = [...document.querySelectorAll(".property-card[data-type]")];
    const filterButtons = [...document.querySelectorAll(".filter-chip")];
    if (cards.length && filterButtons.length) {
        const count = document.querySelector(".results-count");
        const grid = document.querySelector(".property-grid");
        const noResults = document.createElement("p");
        noResults.className = "no-results";
        noResults.textContent = "No stays match your search. Try another destination or filter.";
        noResults.hidden = true;
        grid?.after(noResults);

        const query = new URLSearchParams(window.location.search);
        const locationQuery = (query.get("location") || "").toLocaleLowerCase();
        const arrival = query.get("checkin");
        const departure = query.get("checkout");
        if (arrival) document.querySelector("#search-checkin")?.setAttribute("value", arrival);

        function applyFilter(filter) {
            let visible = 0;
            cards.forEach(card => {
                const typeMatch = filter === "all" || (filter === "budget" ? Number(card.dataset.price) < 2000 : card.dataset.type === filter);
                const locationMatch = !locationQuery || card.textContent.toLocaleLowerCase().includes(locationQuery);
                card.hidden = !(typeMatch && locationMatch);
                if (!card.hidden) visible++;
            });
            if (count) count.textContent = `${visible} ${visible === 1 ? "Property" : "Properties"}`;
            noResults.hidden = visible > 0;
        }

        filterButtons.forEach(button => button.addEventListener("click", () => {
            filterButtons.forEach(item => {
                const active = item === button;
                item.classList.toggle("active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            applyFilter(button.dataset.filter);
        }));
        applyFilter("all");
        if (departure && departure <= (arrival || "")) {
            const message = document.createElement("p");
            message.className = "no-results";
            message.textContent = "Please choose a check-out date after check-in.";
            grid?.before(message);
        }
    }

    const bookingForm = document.querySelector("#booking-form");
    if (bookingForm) {
        const checkin = bookingForm.querySelector("#checkin");
        const checkout = bookingForm.querySelector("#checkout");
        setDateLimits(checkin, checkout);
        const message = document.createElement("p");
        message.className = "form-message";
        message.setAttribute("role", "status");
        bookingForm.after(message);
        bookingForm.addEventListener("submit", event => {
            event.preventDefault();
            if (checkout.value <= checkin.value) {
                checkout.setCustomValidity("Check-out must be after check-in.");
                checkout.reportValidity();
                return;
            }
            checkout.setCustomValidity("");
            const name = bookingForm.querySelector("#guest-name").value.trim();
            message.textContent = `Thanks, ${name}! Your booking request has been recorded for this demo.`;
            bookingForm.reset();
            checkin.min = today;
            checkout.min = today;
        });
    }
})();
