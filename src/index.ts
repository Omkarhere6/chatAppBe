import { WebSocketServer, WebSocket } from 'ws';

const ws = new WebSocketServer({ port: 8080 });

interface Room {
    roomId: string;
    users: WebSocket[];
}

const rooms: Room[] = [];

ws.on('connection', (socket) => {
    console.log('New client connected');

    socket.on('message', (message) => {
        const parsedMessage = JSON.parse(message.toString());
        if (!parsedMessage.type) {
            console.error('Invalid message format');
            return;
        }

        if (parsedMessage.type === 'create') {
            const { roomId } = parsedMessage;
            if (rooms.find(r => r.roomId === roomId)) {
                socket.send(JSON.stringify({ type: 'error', message: 'Room already exists' }));
            } else {
                rooms.push({ roomId, users: [socket] });
                socket.send(JSON.stringify({ type: 'created', roomId }));
                console.log(`Room created: ${roomId}`);
            }
        } else if (parsedMessage.type === 'join') {
            const { roomId } = parsedMessage;
            const room = rooms.find(r => r.roomId === roomId);
            if (room) {
                room.users.push(socket);
                socket.send(JSON.stringify({ type: 'joined', roomId }));
                console.log(`User joined room: ${roomId}`);
            } else {
                socket.send(JSON.stringify({ type: 'error', message: 'Room does not exist' }));
            }
        } else if (parsedMessage.type === 'message') {
            const { roomId, content } = parsedMessage;
            const room = rooms.find(r => r.roomId === roomId);
            if (room) {
                room.users.forEach(user => {
                    if (user !== socket && user.readyState === WebSocket.OPEN) {
                        user.send(JSON.stringify({ type: 'message', content }));
                    }
                });
            }
        }
    });

    socket.on('close', () => {
        rooms.forEach(room => {
            room.users = room.users.filter(user => user !== socket);
        });
        console.log('Client disconnected');
    });
});