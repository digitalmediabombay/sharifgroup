/**
 * Sharif Group - Shared Country Code Picker & Service Sub-Program Selector
 * Eliminates inline duplication across HTML pages.
 */
(function () {
    const SERVICE_OPTIONS_MAP = {
        citizenship: [
            "Dominica | Passport",
            "St. Kitts & Nevis | Passport",
            "Antigua & Barbuda | Passport",
            "Saint Lucia | Passport",
            "Grenada | Passport",
            "Vanuatu | Passport",
            "São Tomé and Príncipe | Passport",
            "Republic of Nauru | Passport"
        ],
        residency: [
            "Portugal | Golden Visa",
            "Greece | Golden Visa",
            "Panama | Golden Visa",
            "United Arab Emirates | Golden Visa"
        ],
        "real-estate": [
            "New & Off-Plan Launches",
            "Ready Homes & Villas",
            "Commercial & Rental Assets",
            "UAE 10-Year Golden Visa (AED 2M+)"
        ],
        education: [
            "UK Boarding Schools (Prep & Senior)",
            "Swiss Elite Boarding Academies",
            "UK Undergraduate & Postgraduate Degrees",
            "European English-Taught Programs"
        ]
    };

    const COUNTRY_CODES = [
        { code: "+93", flag: "🇦🇫", name: "Afghanistan" },
        { code: "+355", flag: "🇦🇱", name: "Albania" },
        { code: "+213", flag: "🇩🇿", name: "Algeria" },
        { code: "+376", flag: "🇦🇩", name: "Andorra" },
        { code: "+244", flag: "🇦🇴", name: "Angola" },
        { code: "+1-268", flag: "🇦🇬", name: "Antigua and Barbuda" },
        { code: "+54", flag: "🇦🇷", name: "Argentina" },
        { code: "+374", flag: "🇦🇲", name: "Armenia" },
        { code: "+61", flag: "🇦🇺", name: "Australia" },
        { code: "+43", flag: "🇦🇹", name: "Austria" },
        { code: "+994", flag: "🇦🇿", name: "Azerbaijan" },
        { code: "+1-242", flag: "🇧🇸", name: "Bahamas" },
        { code: "+973", flag: "🇧🇭", name: "Bahrain" },
        { code: "+880", flag: "🇧🇩", name: "Bangladesh" },
        { code: "+1-246", flag: "🇧🇧", name: "Barbados" },
        { code: "+375", flag: "🇧🇾", name: "Belarus" },
        { code: "+32", flag: "🇧🇪", name: "Belgium" },
        { code: "+501", flag: "🇧🇿", name: "Belize" },
        { code: "+229", flag: "🇧🇯", name: "Benin" },
        { code: "+975", flag: "🇧🇹", name: "Bhutan" },
        { code: "+591", flag: "🇧🇴", name: "Bolivia" },
        { code: "+387", flag: "🇧🇦", name: "Bosnia and Herzegovina" },
        { code: "+267", flag: "🇧🇼", name: "Botswana" },
        { code: "+55", flag: "🇧🇷", name: "Brazil" },
        { code: "+673", flag: "🇧🇳", name: "Brunei" },
        { code: "+359", flag: "🇧🇬", name: "Bulgaria" },
        { code: "+226", flag: "🇧🇫", name: "Burkina Faso" },
        { code: "+257", flag: "🇧🇮", name: "Burundi" },
        { code: "+238", flag: "🇨🇻", name: "Cabo Verde" },
        { code: "+855", flag: "🇰🇭", name: "Cambodia" },
        { code: "+237", flag: "🇨🇲", name: "Cameroon" },
        { code: "+1", flag: "🇨🇦", name: "Canada" },
        { code: "+236", flag: "🇨🇫", name: "Central African Republic" },
        { code: "+235", flag: "🇹🇩", name: "Chad" },
        { code: "+56", flag: "🇨🇱", name: "Chile" },
        { code: "+86", flag: "🇨🇳", name: "China" },
        { code: "+57", flag: "🇨🇴", name: "Colombia" },
        { code: "+269", flag: "🇰🇲", name: "Comoros" },
        { code: "+242", flag: "🇨🇬", name: "Congo (Congo-Brazzaville)" },
        { code: "+506", flag: "🇨🇷", name: "Costa Rica" },
        { code: "+385", flag: "🇭🇷", name: "Croatia" },
        { code: "+53", flag: "🇨🇺", name: "Cuba" },
        { code: "+357", flag: "🇨🇾", name: "Cyprus" },
        { code: "+420", flag: "🇨🇿", name: "Czechia (Czech Republic)" },
        { code: "+243", flag: "🇨🇩", name: "Democratic Republic of the Congo" },
        { code: "+45", flag: "🇩🇰", name: "Denmark" },
        { code: "+253", flag: "🇩🇯", name: "Djibouti" },
        { code: "+1-767", flag: "🇩🇲", name: "Dominica" },
        { code: "+1-809", flag: "🇩🇴", name: "Dominican Republic" },
        { code: "+593", flag: "🇪🇨", name: "Ecuador" },
        { code: "+20", flag: "🇪🇬", name: "Egypt" },
        { code: "+503", flag: "🇸🇻", name: "El Salvador" },
        { code: "+240", flag: "🇬🇶", name: "Equatorial Guinea" },
        { code: "+291", flag: "🇪🇷", name: "Eritrea" },
        { code: "+372", flag: "🇪🇪", name: "Estonia" },
        { code: "+268", flag: "🇸🇿", name: "Eswatini" },
        { code: "+251", flag: "🇪🇹", name: "Ethiopia" },
        { code: "+679", flag: "🇫🇯", name: "Fiji" },
        { code: "+358", flag: "🇫🇮", name: "Finland" },
        { code: "+33", flag: "🇫🇷", name: "France" },
        { code: "+995", flag: "🇬🇪", name: "Georgia" },
        { code: "+49", flag: "🇩🇪", name: "Germany" },
        { code: "+233", flag: "🇬🇭", name: "Ghana" },
        { code: "+30", flag: "🇬🇷", name: "Greece" },
        { code: "+1-473", flag: "🇬🇩", name: "Grenada" },
        { code: "+502", flag: "🇬🇹", name: "Guatemala" },
        { code: "+592", flag: "🇬🇾", name: "Guyana" },
        { code: "+852", flag: "🇭🇰", name: "Hong Kong" },
        { code: "+36", flag: "🇭🇺", name: "Hungary" },
        { code: "+354", flag: "🇮🇸", name: "Iceland" },
        { code: "+91", flag: "🇮🇳", name: "India" },
        { code: "+62", flag: "🇮🇩", name: "Indonesia" },
        { code: "+98", flag: "🇮🇷", name: "Iran" },
        { code: "+964", flag: "🇮🇶", name: "Iraq" },
        { code: "+353", flag: "🇮🇪", name: "Ireland" },
        { code: "+39", flag: "🇮🇹", name: "Italy" },
        { code: "+1-876", flag: "🇯🇲", name: "Jamaica" },
        { code: "+81", flag: "🇯🇵", name: "Japan" },
        { code: "+962", flag: "🇯🇴", name: "Jordan" },
        { code: "+7", flag: "🇰🇿", name: "Kazakhstan" },
        { code: "+254", flag: "🇰🇪", name: "Kenya" },
        { code: "+965", flag: "🇰🇼", name: "Kuwait" },
        { code: "+996", flag: "🇰🇬", name: "Kyrgyzstan" },
        { code: "+371", flag: "🇱🇻", name: "Latvia" },
        { code: "+961", flag: "🇱🇧", name: "Lebanon" },
        { code: "+218", flag: "🇱🇾", name: "Libya" },
        { code: "+370", flag: "🇱🇹", name: "Lithuania" },
        { code: "+352", flag: "🇱🇺", name: "Luxembourg" },
        { code: "+853", flag: "🇲🇴", name: "Macau" },
        { code: "+60", flag: "🇲🇾", name: "Malaysia" },
        { code: "+960", flag: "🇲🇻", name: "Maldives" },
        { code: "+356", flag: "🇲🇹", name: "Malta" },
        { code: "+230", flag: "🇲🇺", name: "Mauritius" },
        { code: "+52", flag: "🇲🇽", name: "Mexico" },
        { code: "+373", flag: "🇲🇩", name: "Moldova" },
        { code: "+377", flag: "🇲🇨", name: "Monaco" },
        { code: "+976", flag: "🇲🇳", name: "Mongolia" },
        { code: "+382", flag: "🇲🇪", name: "Montenegro" },
        { code: "+212", flag: "🇲🇦", name: "Morocco" },
        { code: "+95", flag: "🇲🇲", name: "Myanmar" },
        { code: "+674", flag: "🇳🇷", name: "Nauru" },
        { code: "+977", flag: "🇳🇵", name: "Nepal" },
        { code: "+31", flag: "🇳🇱", name: "Netherlands" },
        { code: "+64", flag: "🇳🇿", name: "New Zealand" },
        { code: "+234", flag: "🇳🇬", name: "Nigeria" },
        { code: "+47", flag: "🇳🇴", name: "Norway" },
        { code: "+968", flag: "🇴🇲", name: "Oman" },
        { code: "+92", flag: "🇵🇰", name: "Pakistan" },
        { code: "+507", flag: "🇵🇦", name: "Panama" },
        { code: "+51", flag: "🇵🇪", name: "Peru" },
        { code: "+63", flag: "🇵🇭", name: "Philippines" },
        { code: "+48", flag: "🇵🇱", name: "Poland" },
        { code: "+351", flag: "🇵🇹", name: "Portugal" },
        { code: "+974", flag: "🇶🇦", name: "Qatar" },
        { code: "+40", flag: "🇷🇴", name: "Romania" },
        { code: "+7", flag: "🇷🇺", name: "Russia" },
        { code: "+1-869", flag: "🇰🇳", name: "Saint Kitts and Nevis" },
        { code: "+1-758", flag: "🇱🇨", name: "Saint Lucia" },
        { code: "+239", flag: "🇸🇹", name: "São Tomé and Príncipe" },
        { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
        { code: "+381", flag: "🇷🇸", name: "Serbia" },
        { code: "+65", flag: "🇸🇬", name: "Singapore" },
        { code: "+421", flag: "🇸🇰", name: "Slovakia" },
        { code: "+386", flag: "🇸🇮", name: "Slovenia" },
        { code: "+27", flag: "🇿🇦", name: "South Africa" },
        { code: "+82", flag: "🇰🇷", name: "South Korea" },
        { code: "+34", flag: "🇪🇸", name: "Spain" },
        { code: "+94", flag: "🇱🇰", name: "Sri Lanka" },
        { code: "+46", flag: "🇸🇪", name: "Sweden" },
        { code: "+41", flag: "🇨🇭", name: "Switzerland" },
        { code: "+886", flag: "🇹🇼", name: "Taiwan" },
        { code: "+992", flag: "🇹🇯", name: "Tajikistan" },
        { code: "+66", flag: "🇹🇭", name: "Thailand" },
        { code: "+90", flag: "🇹🇷", name: "Turkey" },
        { code: "+993", flag: "🇹🇲", name: "Turkmenistan" },
        { code: "+256", flag: "🇺🇬", name: "Uganda" },
        { code: "+380", flag: "🇺🇦", name: "Ukraine" },
        { code: "+971", flag: "🇦🇪", name: "United Arab Emirates" },
        { code: "+44", flag: "🇬🇧", name: "United Kingdom" },
        { code: "+1", flag: "🇺🇸", name: "United States of America" },
        { code: "+598", flag: "🇺🇾", name: "Uruguay" },
        { code: "+998", flag: "🇺🇿", name: "Uzbekistan" },
        { code: "+678", flag: "🇻🇺", name: "Vanuatu" },
        { code: "+379", flag: "🇻🇦", name: "Vatican City" },
        { code: "+58", flag: "🇻🇪", name: "Venezuela" },
        { code: "+84", flag: "🇻🇳", name: "Vietnam" },
        { code: "+967", flag: "🇾🇪", name: "Yemen" },
        { code: "+260", flag: "🇿🇲", name: "Zambia" },
        { code: "+263", flag: "🇿🇼", name: "Zimbabwe" }
    ];

    window.handleServiceSelectionChange = function (selectElem) {
        if (!selectElem) return;
        const form = selectElem.closest('form');
        const subSelect = form
            ? form.querySelector('select[name="subProgram"]')
            : document.getElementById('sub-service-choice');
        if (!subSelect) return;

        subSelect.innerHTML = '<option value="" data-i18n="contact.selectSubProgram">Select Sub-Program</option>';
        const list = SERVICE_OPTIONS_MAP[selectElem.value];
        if (list) {
            list.forEach(function (optText) {
                const opt = document.createElement('option');
                opt.value = optText.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                opt.textContent = optText;
                subSelect.appendChild(opt);
            });
        }
    };

    window.toggleCountryDropdown = function (btn) {
        const dropdown = btn.nextElementSibling;
        if (dropdown) dropdown.classList.toggle('active');
    };

    window.selectCountryCode = function (item, code, flag) {
        const dropdown = item.closest('.custom-select-dropdown');
        const btn = dropdown.previousElementSibling;
        btn.querySelector('.selected-country-span').innerText = flag + ' ' + code;
        item.closest('.custom-select-wrapper').nextElementSibling.value = code;
        dropdown.classList.remove('active');
    };

    window.filterCountryCode = function (input) {
        const filter = input.value.toLowerCase();
        const container = input.nextElementSibling;
        container.querySelectorAll('.country-item').forEach(function (item) {
            item.style.display = item.innerText.toLowerCase().includes(filter) ? 'flex' : 'none';
        });
    };

    window.initCountryPickers = function () {
        document.querySelectorAll('.country-list-container').forEach(function (container) {
            container.innerHTML = COUNTRY_CODES.map(function (c) {
                return '<div class="country-item flex items-center space-x-2 p-2 hover:bg-neutral-100 cursor-pointer text-xs whitespace-nowrap" onclick="selectCountryCode(this, \'' + c.code + '\', \'' + c.flag + '\')">' +
                    '<span>' + c.flag + '</span>' +
                    '<span class="text-neutral-500 font-semibold">' + c.code + '</span>' +
                    '<span class="text-neutral-900 truncate">' + c.name + '</span>' +
                    '</div>';
            }).join('');
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        window.initCountryPickers();
    });
})();
