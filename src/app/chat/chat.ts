import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ChatService, ChatEvent } from '../services/chat-service';
import { NgClass, CommonModule } from '@angular/common';
@Component({
  selector: 'app-chat',
  templateUrl: './chat.html',
  imports: [ReactiveFormsModule, NgClass, CommonModule, FormsModule],
  styleUrls: ['./chat.scss']
})
export class ChatComponent implements OnInit, OnDestroy {
  @ViewChild('bottom') bottom?: ElementRef<HTMLDivElement>;

  darkTheme: boolean = false;

  joined = false;
  users: string[] = [];
  feed: ChatEvent[] = [];


  private subs: Subscription[] = [];

  joinForm: any;
  msgForm: any;


  constructor(private fb: FormBuilder, private socket: ChatService) {

    this.joinForm = this.fb.group({
      pseudo: ['', [Validators.required, Validators.minLength(2)]]
    });


    this.msgForm = this.fb.group({
      message: ['', [Validators.required]]
    });

  }


  ngOnInit(): void {
    this.socket.connect();


    this.subs.push(
      this.socket.getUsers().subscribe(u => this.users = u),
      this.socket.getMessages().subscribe(m => { this.feed = m; setTimeout(() => this.scrollToBottom(), 0); }),
      this.socket.isConnected().subscribe(isOn => {
        if (!isOn) this.joined = false; // reset joined flag if connection drops
      })
    );
  }


  join() {
    const pseudo = this.joinForm.value.pseudo?.trim();
    if (!pseudo) return;
    this.socket.join(pseudo);
    this.joined = true;
  }


  send() {
    const message = this.msgForm.value.message?.trim();
    if (!message) return;
    this.socket.sendMessage(message);
    this.msgForm.reset();
  }


  doLogout() {
    this.socket.logout();
    this.joined = false;
  }


  private scrollToBottom() {
    this.bottom?.nativeElement.scrollIntoView({ behavior: 'smooth' });
  }


  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
}