// app/javascript/controllers/chat_messages_controller.js
import { Controller } from "@hotwired/stimulus"
import { subscribeToConversation, unsubscribeFromConversation } from "channels/support_conversation_channel"

export default class extends Controller {
  static targets = ["container"]
  static values = { chatId: Number }

  connect() {
    this.scrollToBottom()
    
    if (this.chatIdValue) {
      this.subscription = subscribeToConversation(this.chatIdValue)
    }
  }

  disconnect() {
    if (this.chatIdValue) {
      unsubscribeFromConversation(this.chatIdValue)
    }
  }

  containerTargetConnected() {
    this.scrollToBottom()
  }

  scrollToBottom() {
    if (this.hasContainerTarget) {
      this.containerTarget.scrollTop = this.containerTarget.scrollHeight
    }
  }

  messageAdded() {
    setTimeout(() => this.scrollToBottom(), 100)
  }
}