export interface User {
    id: string;
    username: string;
    socketId: string;
}
export interface Room {
    id: string;
    users: User[];
    messages: string[];
}
//# sourceMappingURL=index.d.ts.map