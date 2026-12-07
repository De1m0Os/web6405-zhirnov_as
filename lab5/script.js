// Адрес mock-сервера
const API_URL = "http://localhost:8000";

class UserAuth {
    constructor(login, password, isAgreed) {
        this.login = login;
        this.password = password;
        this.isAgreed = isAgreed;
    }

    toJSON() {
        return {
            login: this.login,
            password: this.password,
            isAgreed: this.isAgreed
        };
    }
}

const form = document.getElementById("authForm");

if (form) {
    const loginInput = document.getElementById("login");
    const passwordInput = document.getElementById("password");
    const consentInput = document.getElementById("consent");

    const loginHint = document.getElementById("loginHint");
    const passwordHint = document.getElementById("passwordHint");
    const consentHint = document.getElementById("consentHint");

    const formMessage = document.getElementById("formMessage");

    const submitButton = form.querySelector('button[type="submit"]');

    function validateLogin() {
        const value = loginInput.value.trim();

        let error = "";

        if (value.length === 0) {
            error = "Введите логин.";
        }
        else if (value.length < 3) {
            error = "Логин должен содержать не менее 3 символов.";
        }
        else if (!/^[a-zA-Zа-яА-ЯёЁ0-9_]+$/.test(value)) {
            error = "Используйте только буквы, цифры и символ _.";
        }

        if (error) {
            loginHint.textContent = error;
            loginHint.className =
                "auth-form__hint auth-form__hint_error";

            loginInput.classList.add("auth-form__input_invalid");
            loginInput.classList.remove("auth-form__input_valid");

            loginInput.setAttribute("aria-invalid", "true");

            return false;
        }

        loginHint.textContent = "Логин подходит.";
        loginHint.className = "auth-form__hint auth-form__hint_success";

        loginInput.classList.remove("auth-form__input_invalid");
        loginInput.classList.add("auth-form__input_valid");

        loginInput.setAttribute("aria-invalid", "false");

        return true;
    }

    function validatePassword() {
        const value = passwordInput.value;

        let error = "";

        if (value.length === 0) {
            error = "Введите пароль.";
        }
        else if (value.length < 6) {
            error = "Пароль должен содержать не менее 6 символов.";
        }

        if (error) {
            passwordHint.textContent = error;
            passwordHint.className = "auth-form__hint auth-form__hint_error";

            passwordInput.classList.add("auth-form__input_invalid");
            passwordInput.classList.remove("auth-form__input_valid");

            passwordInput.setAttribute("aria-invalid", "true");

            return false;
        }

        passwordHint.textContent = "Пароль подходит.";
        passwordHint.className = "auth-form__hint auth-form__hint_success";

        passwordInput.classList.remove("auth-form__input_invalid");
        passwordInput.classList.add("auth-form__input_valid");

        passwordInput.setAttribute("aria-invalid", "false");

        return true;
    }

    function validateConsent() {

        if (!consentInput.checked) {

            consentHint.textContent = "Необходимо подтвердить согласие.";

            consentHint.className = "auth-form__hint auth-form__hint_error";

            return false;
        }

        consentHint.textContent = "Согласие подтверждено.";

        consentHint.className = "auth-form__hint auth-form__hint_success";

        return true;
    }

    loginInput.addEventListener("input", validateLogin);
    loginInput.addEventListener("blur", validateLogin);

    passwordInput.addEventListener("input", validatePassword);
    passwordInput.addEventListener("blur", validatePassword);

    consentInput.addEventListener("change", validateConsent);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const loginValid = validateLogin();
        const passwordValid = validatePassword();
        const consentValid = validateConsent();

        if (!loginValid || !passwordValid || !consentValid) {

            formMessage.textContent = "Исправьте ошибки перед отправкой формы.";

            formMessage.className = "auth-form__message auth-form__message_error";

            return;
        }

        const userObject = new UserAuth(
            loginInput.value.trim(),
            passwordInput.value,
            consentInput.checked
        );

        formMessage.textContent = "Отправка данных...";

        formMessage.className = "auth-form__message";

        submitButton.disabled = true;

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(userObject)
            });

            if (!response.ok) {
                throw new Error(`Ошибка сервера: ${response.status}`);
            }

            const result = await response.json();

            formMessage.textContent = result.data?.message || "Данные успешно отправлены.";

            formMessage.className = "auth-form__message auth-form__message_success";

            form.reset();

            loginInput.classList.remove(
                "auth-form__input_valid",
                "auth-form__input_invalid"
            );

            passwordInput.classList.remove(
                "auth-form__input_valid",
                "auth-form__input_invalid"
            );

            loginInput.removeAttribute("aria-invalid");
            passwordInput.removeAttribute("aria-invalid");

            loginHint.textContent = "От 3 до 20 символов.";
            passwordHint.textContent = "Не менее 6 символов.";
            consentHint.textContent = "Необходимо подтвердить согласие.";

            loginHint.className = "auth-form__hint";
            passwordHint.className = "auth-form__hint";
            consentHint.className = "auth-form__hint";
        }
        catch (error) {
            console.error("Ошибка POST-запроса:", error);

            formMessage.textContent =
                "Не удалось отправить данные. Проверьте работу mock-сервера.";

            formMessage.className = "auth-form__message auth-form__message_error";
        }
        finally {
            submitButton.disabled = false;
        }
    });
}

const gamesTableBody = document.getElementById("gamesTableBody");

if (gamesTableBody) {
    const gamesStatus = document.getElementById("gamesStatus");

    let hasLoadedGames = false;

    function showTableMessage(message) {
        gamesTableBody.replaceChildren();

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.textContent = message;

        row.appendChild(cell);

        gamesTableBody.appendChild(row);

    }

    function renderGames(games) {
        gamesTableBody.replaceChildren();

        if (games.length === 0) {
            showTableMessage("Список игр пуст.");

            return;
        }


        games.forEach((game) => {
            const row = document.createElement("tr");

            const iconCell = document.createElement("td");

            iconCell.className = "icon";

            const image = document.createElement("img");

            image.src = game.icon;
            image.alt = game.name;

            iconCell.appendChild(image);

            const nameCell = document.createElement("td");

            nameCell.className = "left";
            nameCell.textContent = game.name;

            const yearCell = document.createElement("td");

            yearCell.className = "center";
            yearCell.textContent = game.year;

            const developerCell = document.createElement("td");

            developerCell.className = "right";
            developerCell.textContent = game.developer;

            row.appendChild(iconCell);
            row.appendChild(nameCell);
            row.appendChild(yearCell);
            row.appendChild(developerCell);

            gamesTableBody.appendChild(row);
        });
    }

    async function loadGames() {
        try {
            gamesStatus.textContent = "Обновление списка игр...";

            const response = await fetch(`${API_URL}/games`);

            if (!response.ok) {
                throw new Error(`Ошибка сервера: ${response.status}`);
            }

            const result = await response.json();

            if (!result || !Array.isArray(result.data)) {
                throw new Error("Некорректный формат данных.");
            }

            renderGames(result.data);

            hasLoadedGames = true;

            gamesStatus.textContent = "Список игр загружен. Автообновление каждые 5 минут.";
        }
        catch (error) {
            console.error("Ошибка GET-запроса:", error);

            gamesStatus.textContent = "Ошибка загрузки данных. Проверьте подключение к серверу.";

            if (!hasLoadedGames) {
                showTableMessage("Не удалось загрузить список игр.");
            }
        }
    }

    loadGames();

    setInterval(loadGames, 5 * 60 * 1000);
}