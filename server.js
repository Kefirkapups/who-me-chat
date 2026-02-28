const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

let waitingUser = null;

io.on('connection', (socket) => {
    console.log('Подключен: ' + socket.id);

    socket.on('search', () => {
        // Если уже есть кто-то в очереди и это не я сам
        if (waitingUser && waitingUser.id !== socket.id) {
            const roomName = `room_${waitingUser.id}_${socket.id}`;
            
            socket.join(roomName);
            waitingUser.join(roomName);

            socket.room = roomName;
            waitingUser.room = roomName;

            io.to(roomName).emit('chat_start');
            waitingUser = null;
        } else {
            waitingUser = socket;
        }
    });

    socket.on('send_msg', (text) => {
        if (socket.room) {
            socket.to(socket.room).emit('receive_msg', text);
        }
    });

    socket.on('leave', () => {
        if (socket.room) {
            socket.to(socket.room).emit('opponent_left');
            socket.leave(socket.room);
            socket.room = null;
        }
    });

    socket.on('disconnect', () => {
        if (waitingUser && waitingUser.id === socket.id) waitingUser = null;
        if (socket.room) {
            socket.to(socket.room).emit('opponent_left');
        }
    });
});

http.listen(3000, () => {
    console.log('Сервер летит на http://localhost:3000');
});