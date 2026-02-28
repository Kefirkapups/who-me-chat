// Ждем, пока всё прогрузится
window.onload = () => {
    const socket = io();

    const viewMenu = document.getElementById('view-menu');
    const viewChat = document.getElementById('view-chat');
    const btnStart = document.getElementById('btn-start');
    const loader = document.getElementById('loader');
    const msgContainer = document.getElementById('messages');
    const input = document.getElementById('input-msg');
    const btnSend = document.getElementById('btn-send');
    const btnStop = document.getElementById('btn-stop');
    const btnBack = document.getElementById('btn-back');

    // Нажать "Начать"
    btnStart.onclick = () => {
        console.log("Кнопка нажата, ищем...");
        btnStart.classList.add('hidden');
        loader.classList.remove('hidden');
        socket.emit('search');
    };

    socket.on('chat_start', () => {
        viewMenu.classList.add('hidden');
        viewChat.classList.remove('hidden');
        msgContainer.innerHTML = '';
        addMsg('Система', 'Вы соединены!', 'sys');
        
        btnStop.classList.remove('hidden');
        btnBack.classList.add('hidden');
        input.disabled = false;
    });

    // Отправка
    function sendMessage() {
        const text = input.value.trim();
        if (text) {
            addMsg('Вы', text, 'my');
            socket.emit('send_msg', text);
            input.value = '';
        }
    }

    btnSend.onclick = sendMessage;
    input.onkeydown = (e) => { if(e.key === 'Enter') sendMessage(); };

    socket.on('receive_msg', (text) => {
        addMsg('Собеседник', text, 'their');
    });

    // Завершение
    btnStop.onclick = () => {
        socket.emit('leave');
        finish('Вы вышли из чата');
    };

    socket.on('opponent_left', () => {
        finish('Собеседник отключился');
    });

    function finish(text) {
        addMsg('Система', text, 'sys');
        input.disabled = true;
        btnStop.classList.add('hidden');
        btnBack.classList.remove('hidden');
    }

    btnBack.onclick = () => {
        viewChat.classList.add('hidden');
        viewMenu.classList.remove('hidden');
        btnStart.classList.remove('hidden');
        loader.classList.add('hidden');
    };

    function addMsg(user, text, type) {
        const d = document.createElement('div');
        d.className = `msg ${type}`;
        d.textContent = text;
        msgContainer.appendChild(d);
        msgContainer.scrollTop = msgContainer.scrollHeight;
    }
};