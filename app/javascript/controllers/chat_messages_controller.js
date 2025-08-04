// app/javascript/controllers/chat_messages_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["container"]
  static values = { chatId: Number }

  connect() {
    this.scrollToBottom()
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