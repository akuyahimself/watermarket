import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["cart"]

  toggle() {
    const isOpen = !this.cartTarget.classList.contains("translate-x-full")
    this.cartTarget.classList.toggle("translate-x-full")
    document.body.classList.toggle("pointer-events-none", !isOpen)
    this.cartTarget.classList.toggle("pointer-events-auto", !isOpen)
  }

  closeOutside(event) {
    if (!this.cartTarget.contains(event.target) && !event.target.closest("[data-action='click->cart#toggle']")) {
      this.cartTarget.classList.add("translate-x-full")
      document.body.classList.remove("pointer-events-none")
      this.cartTarget.classList.remove("pointer-events-auto")
    }
  }

  connect() {
    document.addEventListener("click", this.closeOutside.bind(this))
  }

  disconnect() {
    document.removeEventListener("click", this.closeOutside.bind(this))
  }
}