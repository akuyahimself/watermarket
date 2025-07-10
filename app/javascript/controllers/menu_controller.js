import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["menu"]

  toggle() {
    const isOpen = !this.menuTarget.classList.contains("-translate-x-full")
    this.menuTarget.classList.toggle("-translate-x-full")
    document.body.classList.toggle("pointer-events-none", !isOpen)
    this.menuTarget.classList.toggle("pointer-events-auto", !isOpen)
  }

  closeOutside(event) {
    if (!this.menuTarget.contains(event.target) && !event.target.closest(".menu-button")) {
      this.menuTarget.classList.add("-translate-x-full")
      document.body.classList.remove("pointer-events-none")
      this.menuTarget.classList.remove("pointer-events-auto")
    }
  }

  connect() {
    document.addEventListener("click", this.closeOutside.bind(this))
  }

  disconnect() {
    document.removeEventListener("click", this.closeOutside.bind(this))
  }
}