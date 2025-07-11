import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["button", "label"]
  static values = { id: String, count: Number }

  connect() {
    if (this.idValue) {
      this.buttonTarget.classList.remove("hidden")
      this.labelTarget.textContent = `Cart (${this.countValue})`
    }
  }
}