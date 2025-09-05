import { Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatEvent {
  pseudo: string;
  message: string;
  status: number; // 0 message, 1 joined, 2 left
}

@Injectable({ providedIn: 'root' })
export class ChatService implements OnDestroy {
  private socket?: Socket;

  private users$ = new BehaviorSubject<string[]>([]);
  private messages$ = new BehaviorSubject<ChatEvent[]>([]);
  private connected$ = new BehaviorSubject<boolean>(false);

  connect(): void {
    if (this.socket) return; // already connected


    this.socket = io(environment.socketUrl, {
      transports: ['websocket'], // prefer websocket
      withCredentials: true,
      autoConnect: true
    });


    this.socket.on('connect', () => {
      this.connected$.next(true);
    });


    this.socket.on('disconnect', () => {
      this.connected$.next(false);
    });


    // Server broadcasts
    this.socket.on('allUsers', (users: string[]) => {
      this.users$.next(users || []);
    });


    this.socket.on('newUser', (evt: ChatEvent) => {
      this.addEvent(evt);
    });


    this.socket.on('message', (evt: ChatEvent) => {
      this.addEvent(evt);
    });


    this.socket.on('logout', (evt: ChatEvent) => {
      this.addEvent(evt);
    });


    this.socket.on('resUser', (_ok: boolean) => {
      // server acknowledges join; nothing required here for now
    });
  }


  private addEvent(evt: ChatEvent) {
    const arr = [...this.messages$.value, evt];
    this.messages$.next(arr);
  }


  // Emits
  join(pseudo: string) {
    this.socket?.emit('newUser', pseudo);
  }


  sendMessage(message: string) {
    this.socket?.emit('message', message);
  }


  logout() {
    this.socket?.emit('logout');
  }


  // Observables
  getUsers(): Observable<string[]> { return this.users$.asObservable(); }
  getMessages(): Observable<ChatEvent[]> { return this.messages$.asObservable(); }
  isConnected(): Observable<boolean> { return this.connected$.asObservable(); }


  ngOnDestroy(): void {
    this.socket?.disconnect();
    this.socket = undefined;
  }
}