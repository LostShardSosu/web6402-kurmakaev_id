class JokeSubmission {
    constructor(author, category, text, isAgreed) {
        this.author = author;
        this.category = category;
        this.text = text;
        this.isAgreed = isAgreed;
    }

    printToConsole() {
        console.log('=== Новый предложенный анекдот ===');
        console.log(`Автор: ${this.author}`);
        console.log(`Тематика: ${this.category}`);
        console.log(`Текст: ${this.text}`);
        console.log(`Согласие на публикацию: ${this.isAgreed ? 'Да' : 'Нет'}`);
        console.log('==================================');
    }
}

const form = document.getElementById('jokeForm');
const authorInput = document.getElementById('AuthorName');
const categorySelect = document.getElementById('category');
const jokeInput = document.getElementById('Joke');
const agreeCheckbox = document.getElementById('agree');

const authorHint = document.getElementById('authorHint');
const jokeHint = document.getElementById('jokeHint');
const agreeHint = document.getElementById('agreeHint');
const formStatus = document.getElementById('formStatus');


function setFieldState(input, hintElement, isValid, message) {
    hintElement.textContent = message;
    hintElement.classList.toggle('joke-form__hint--success', isValid);
    hintElement.classList.toggle('joke-form__hint--error', !isValid);

    if (input && input.type !== 'checkbox') {
        input.classList.toggle('joke-form__input--valid', isValid);
        input.classList.toggle('joke-form__input--error', !isValid);
    }
}


function validateAuthor() {
    const value = authorInput.value.trim();
    const namePattern = /^[a-zA-Zа-яА-ЯёЁ\s-]+$/;

    if (value.length === 0) {
        setFieldState(authorInput, authorHint, false, 'Введите ваше имя.');
        return false;
    }
    if (value.length < 2) {
        setFieldState(authorInput, authorHint, false, 'Имя должно быть не короче 2 символов.');
        return false;
    }
    if (!namePattern.test(value)) {
        setFieldState(authorInput, authorHint, false, 'Имя может содержать только буквы, пробелы и дефис.');
        return false;
    }

    setFieldState(authorInput, authorHint, true, 'Отличное имя!');
    return true;
}


function validateJoke() {
    const value = jokeInput.value.trim();

    if (value.length < 10) {
        setFieldState(
            jokeInput,
            jokeHint,
            false,
            `Слишком коротко: нужно минимум 10 символов (сейчас ${value.length}).`
        );
        return false;
    }
    if (value.length > 500) {
        setFieldState(
            jokeInput,
            jokeHint,
            false,
            `Слишком длинно: максимум 500 символов (сейчас ${value.length}).`
        );
        return false;
    }

    setFieldState(jokeInput, jokeHint, true, `Звучит смешно! (${value.length}/500)`);
    return true;
}


function validateAgree() {
    if (!agreeCheckbox.checked) {
        setFieldState(agreeCheckbox, agreeHint, false, 'Нужно подтвердить согласие на смех.');
        return false;
    }

    setFieldState(agreeCheckbox, agreeHint, true, 'Принято!');
    return true;
}


authorInput.addEventListener('input', validateAuthor);
jokeInput.addEventListener('input', validateJoke);
agreeCheckbox.addEventListener('change', validateAgree);


form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const isAuthorValid = validateAuthor();
    const isJokeValid = validateJoke();
    const isAgreeValid = validateAgree();

    if (!isAuthorValid || !isJokeValid || !isAgreeValid) {
        formStatus.textContent = 'Исправьте ошибки в форме перед отправкой.';
        formStatus.className = 'status-message status-message--error';
        return;
    }

    const newJoke = new JokeSubmission(
        authorInput.value.trim(),
        categorySelect.value,
        jokeInput.value.trim(),
        agreeCheckbox.checked
    );
    newJoke.printToConsole();

    formStatus.textContent = 'Отправка на сервер...';
    formStatus.className = 'status-message';

    try {
        const response = await fetch('http://localhost:3000/jokes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newJoke)
        });

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        formStatus.textContent = 'Анекдот успешно отправлен на сервер!';
        formStatus.className = 'status-message status-message--success';
        form.reset();


        [authorHint, jokeHint, agreeHint].forEach(el => {
            el.textContent = '';
            el.className = 'joke-form__hint';
        });
        [authorInput, jokeInput].forEach(el => {
            el.classList.remove('joke-form__input--valid', 'joke-form__input--error');
        });
    } catch (error) {
        console.error('Ошибка при отправке POST-запроса:', error);
        formStatus.textContent = 'Не удалось отправить данные. Проверьте, запущен ли сервер.';
        formStatus.className = 'status-message status-message--error';
    }
});