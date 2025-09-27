import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { Server } from 'socket.io';
import { z } from 'zod';
import {
  BOARD_ROOM,
  BoardMessage,
  ClientToServerEvents,
  InterServerEvents,
  ServerToClientEvents,
  SocketData
} from '@onlineboard/shared';

const PORT = Number(process.env.PORT ?? 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

const httpServer = createServer();

const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(
  httpServer,
  {
    cors: {
      origin: CORS_ORIGIN,
      methods: ['GET', 'POST']
    }
  }
);

const messages: BoardMessage[] = [];

const messageInputSchema = z.object({
  author: z
    .string()
    .trim()
    .min(1, { message: 'Author is required' })
    .max(50, { message: 'Author is too long' })
    .catch('anonymous'),
  text: z
    .string()
    .trim()
    .min(1, { message: 'Message cannot be empty' })
    .max(500, { message: 'Message is too long' })
});

io.on('connection', (socket) => {
  socket.join(BOARD_ROOM);
  socket.emit('board:initial_state', messages);

  socket.on('board:message', (payload) => {
    const parsed = messageInputSchema.safeParse(payload);
    if (!parsed.success) {
      return;
    }

    const message: BoardMessage = {
      id: randomUUID(),
      author: parsed.data.author,
      text: parsed.data.text,
      timestamp: Date.now()
    };

    messages.push(message);
    io.to(BOARD_ROOM).emit('board:message', message);
  });

  socket.on('board:clear', () => {
    messages.splice(0, messages.length);
    io.to(BOARD_ROOM).emit('board:cleared');
  });
});

httpServer.listen(PORT, () => {
  console.log(`Socket.IO server listening on port ${PORT}`);
});
