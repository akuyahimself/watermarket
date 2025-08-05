// app/javascript/controllers/chat_form_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["form", "input", "submit"]

  connect() {
    this.autoResize()
  }

  submit(event) {
    const content = this.inputTarget.value.trim()
    if (!content) {
      event.preventDefault()
      return
    }
    
    this.submitTarget.disabled = true
  }

  handleKeydown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      this.formTarget.requestSubmit()
    }
  }

  autoResize() {
    const textarea = this.inputTarget
    textarea.style.height = 'auto'
    const newHeight = Math.min(textarea.scrollHeight, 120) // max height of ~3 lines
    textarea.style.height = newHeight + 'px'
  }

  resetForm() {
    this.formTarget.reset()
    this.submitTarget.disabled = false
    this.autoResize()
  }
}