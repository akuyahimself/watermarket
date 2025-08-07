import { Controller } from "@hotwired/stimulus"
import { subscribeToConversation, unsubscribeFromConversation } from "channels/support_conversation_channel"

export default class extends Controller {
  static targets = ["container"]
  static values = { chatId: Number }

  connect() {
    console.log("Chat messages controller connected")
    this.scrollToBottom()

    if (this.chatIdValue) {
      this.subscription = subscribeToConversation(this.chatIdValue)
    }

    this.observer = new MutationObserver(() => {
      console.log("New message detected, scrolling to bottom")
      this.scrollToBottom()
    })
    this.observer.observe(this.containerTarget, { childList: true })
  }

  disconnect() {
    if (this.chatIdValue) {
      unsubscribeFromConversation(this.chatIdValue)
    }
    if (this.observer) {
      this.observer.disconnect()
    }
  }

  scrollToBottom() {
    if (this.hasContainerTarget) {
      // scroll the pdrent scrollable div (overflow-y-auto)
      const scrollableParent = this.containerTarget.parentElement
      if (scrollableParent) {
        scrollableParent.scrollTop = scrollableParent.scrollHeight
        console.log("Scrolled to bottom of conversation area")
      }
    }
  }
}